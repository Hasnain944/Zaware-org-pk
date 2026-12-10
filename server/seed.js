import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import db from "./db.js";

const pages = [
  ["home","Home","index.html"],["about","About","about.html"],
  ["services","Services","services.html"],["clients","Our Clients","clients.html"],
  ["insights","Insights","insights.html"],["partner","Partner With Us","partner.html"],
  ["contact","Contact","contact.html"]
];
const upsert = db.prepare(`INSERT OR IGNORE INTO pages(slug,title,html) VALUES(?,?,?)`);
for (const [slug,title,file] of pages) {
  const full = path.resolve("legacy",file);
  if (!fs.existsSync(full)) continue;
  const source = fs.readFileSync(full,"utf8");
  const match = source.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  let html = match ? match[1] : source;
  html = html.replace(/<form([^>]*)action=["'][^"']*["']/gi,'<form$1');
  upsert.run(slug,title,html);
}
const adminCount = db.prepare("SELECT COUNT(*) n FROM admins").get().n;
if (!adminCount) {
  if (process.env.NODE_ENV === "production" && (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 12)) {
    throw new Error("Set ADMIN_USERNAME and an ADMIN_PASSWORD of at least 12 characters before first production startup.");
  }
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  db.prepare("INSERT INTO admins(username,password_hash) VALUES(?,?)")
    .run(username,bcrypt.hashSync(password,12));
  console.log(`Created first admin: ${username}`);
  if (!process.env.ADMIN_PASSWORD) console.log("Temporary password: ChangeMe123! (change it after first login)");
}

const read = file => fs.existsSync(path.resolve("legacy",file)) ? fs.readFileSync(path.resolve("legacy",file),"utf8") : "";
const strip = value => String(value||"").replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/&quot;/g,'"').trim();
const insert = db.prepare(`INSERT INTO items(type,title,subtitle,description,url,category,published)
 VALUES(?,?,?,?,?,?,1)`);
const hasType = db.prepare("SELECT COUNT(*) n FROM items WHERE type=?");
const addClientSeeds = () => {
 const html=read("clients.html");
 const cards=[...html.matchAll(/<article\b[^>]*class=["'][^"']*\bven\b[^"']*["'][^>]*>([\s\S]*?)<\/article>/gi)];
 for(const match of cards){
  const card=match[1],title=strip(card.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i)?.[1]);if(!title)continue;
  const subtitle=strip(card.match(/<small[^>]*>([\s\S]*?)<\/small>/i)?.[1]);
  const description=strip(card.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1]);
  const features=[...card.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)].map(m=>strip(m[1])).filter(Boolean);
  const url=card.match(/<a[^>]+href=["']([^"']+)["']/i)?.[1]||"";
  insert.run("clients",title,subtitle,[description,...(features.length?[features.join(" | ")]:[])].filter(Boolean).join("\n"),url,subtitle.split("·")[0].trim()||"Client");
 }
};
const addServiceSeeds = () => {
 const html=read("services.html");
 const blocks=[...html.matchAll(/<div\b[^>]*class=["']sv(?:\s+rev)?["'][^>]*>([\s\S]*?)(?=<div\b[^>]*class=["']sv(?:\s+rev)?["']|<\/section>)/gi)];
 for(const match of blocks){
  const card=match[1],title=strip(card.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)?.[1]);if(!title)continue;
  const description=strip(card.match(/<p(?=[\s>])(?![^>]*class=["']via)[^>]*>([\s\S]*?)<\/p>/i)?.[1]);
  const subtitle=strip(card.match(/<p[^>]*class=["']via["'][^>]*>([\s\S]*?)<\/p>/i)?.[1]).replace(/^Delivered by:\s*/i,"");
  const features=[...card.matchAll(/<div\b[^>]*class=["']ft["'][^>]*>[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>[\s\S]*?<\/div>/gi)].map(m=>strip(m[1])).filter(Boolean);
  insert.run("services",title,subtitle,[description,...(features.length?[features.join(" | ")]:[])].filter(Boolean).join("\n"),"",title);
 }
};
const addInsightSeeds = () => {
 const html=read("insights.html");
 const cards=[...html.matchAll(/<article\b[^>]*class=["'][^"']*\bin\b[^"']*["'][^>]*>([\s\S]*?)<\/article>/gi)];
 for(const match of cards){
  const card=match[1],title=strip(card.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i)?.[1]);if(!title)continue;
  const subtitle=strip(card.match(/<small[^>]*>([\s\S]*?)<\/small>/i)?.[1]);
  const description=strip(card.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1]);
  const url=card.match(/<a[^>]+href=["']([^"']+)["']/i)?.[1]||"";
  insert.run("insights",title,subtitle,description,url,subtitle||"General");
 }
};
// Seed each collection independently. This repairs older databases where one populated type
// prevented the other two types from receiving their original starter content.
if(!hasType.get("clients").n)addClientSeeds();
if(!hasType.get("services").n)addServiceSeeds();
if(!hasType.get("insights").n)addInsightSeeds();

// Older app builds imported only the short homepage service summaries. Backfill the original
// Services-page detail points only when the stored description is still that exact starter text;
// never overwrite a description that an admin has customized.
const serviceHtml = read("services.html");
const serviceBlocks = [...serviceHtml.matchAll(/<div\b[^>]*class=["']sv(?:\s+rev)?["'][^>]*>([\s\S]*?)(?=<div\b[^>]*class=["']sv(?:\s+rev)?["']|<\/section>)/gi)];
const findService = db.prepare("SELECT id,description,subtitle FROM items WHERE type='services' AND title=? COLLATE NOCASE ORDER BY id LIMIT 1");
const backfillService = db.prepare("UPDATE items SET description=?, subtitle=CASE WHEN TRIM(COALESCE(subtitle,''))='' THEN ? ELSE subtitle END, category=CASE WHEN TRIM(COALESCE(category,''))='' THEN ? ELSE category END WHERE id=?");
for (const match of serviceBlocks) {
  const block = match[1];
  const title = strip(block.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)?.[1]);
  const summary = strip(block.match(/<p(?=[\s>])(?![^>]*class=["']via)[^>]*>([\s\S]*?)<\/p>/i)?.[1]);
  const subtitle = strip(block.match(/<p[^>]*class=["']via["'][^>]*>([\s\S]*?)<\/p>/i)?.[1]).replace(/^Delivered by:\s*/i, "");
  const features = [...block.matchAll(/<div\b[^>]*class=["']ft["'][^>]*>[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>[\s\S]*?<\/div>/gi)].map(item => strip(item[1])).filter(Boolean);
  const existing = title ? findService.get(title) : null;
  if (existing && features.length && (!String(existing.description||"").includes("\n") && (!String(existing.description||"").trim() || String(existing.description).trim() === summary))) {
    backfillService.run([summary, features.join(" | ")].filter(Boolean).join("\n"), subtitle, title, existing.id);
  }
}

// Keep the category dropdowns as persistent per-type lists, including custom categories.
db.prepare(`INSERT OR IGNORE INTO categories(type,name)
 SELECT type, TRIM(category) FROM items WHERE TRIM(COALESCE(category,'')) <> ''`).run();
console.log("Database ready. Original HTML pages imported and missing starter collections checked.");
