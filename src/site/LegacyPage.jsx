import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

const routes = {
  "/": "home", "/index.html": "home", "/about.html": "about",
  "/services.html": "services", "/clients.html": "clients",
  "/insights.html": "insights", "/partner.html": "partner", "/contact.html": "contact"
};
const slugFromPath = path => routes[path] || "home";
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));
const summaryOf = item => String(item.description || item.subtitle || item.category || "").split("\n")[0].trim();
const featuresOf = item => String(item.description || "").split("\n").slice(1).join("\n")
  .split(/[|\n]/).map(value => value.trim()).filter(Boolean).slice(0, 12);
const serviceKey = (item, index) => ["software", "education", "ecommerce", "ai"][index] || `service-${item.id}`;

function setTextPreservingMarkup(element, value) {
  if (!element) return;
  const textNodes = [...element.childNodes].filter(node => node.nodeType === Node.TEXT_NODE);
  if (textNodes.length) {
    textNodes[0].nodeValue = ` ${value}`;
    textNodes.slice(1).forEach(node => node.remove());
  } else {
    element.appendChild(document.createTextNode(` ${value}`));
  }
}

function updateFeatureList(list, features, { preserveWhenEmpty = true } = {}) {
  if (!list || (!features.length && preserveWhenEmpty)) return;
  const oldItems = [...list.children].filter(node => node.tagName === "LI");
  const template = oldItems[0]?.cloneNode(true);
  list.innerHTML = "";
  features.forEach((feature, index) => {
    const li = (oldItems[index] || template)?.cloneNode(true);
    if (!li) return;
    const span = li.querySelector("span");
    if (span) span.textContent = feature;
    else {
      const svg = li.querySelector("svg");
      li.textContent = "";
      if (svg) li.appendChild(svg);
      li.appendChild(document.createTextNode(feature));
    }
    list.appendChild(li);
  });
  list.hidden = features.length === 0;
}

function renderClients(root, clients) {
  const cards = clients.map(item => {
    const features = featuresOf(item);
    return `<article class="ven"><div class="vh"><span class="mono">${esc((item.title || "Z").slice(0, 2).toUpperCase())}</span><div><h3>${esc(item.title)}</h3><small>${esc(item.subtitle || item.category || "Client")}</small></div></div><p>${esc(summaryOf(item))}</p>${features.length ? `<ul>${features.map(value => `<li>${esc(value)}</li>`).join("")}</ul>` : ""}${item.url ? `<a class="vl" href="${esc(item.url)}" target="_blank" rel="noopener">${esc(item.url.replace(/^https?:\/\//, ""))}</a>` : ""}</article>`;
  }).join("");
  root.querySelectorAll(".vens").forEach(grid => {
    grid.innerHTML = cards || '<p class="empty">Client information will be published here soon.</p>';
  });
  const menu = clients.map(item => `<a href="${item.url ? esc(item.url) : "clients.html"}" ${item.url ? 'target="_blank" rel="noopener"' : ""}><b>${esc(item.title)}</b><small>${esc(item.subtitle || item.category || "Client")}</small></a>`).join("");
  root.querySelectorAll(".dd .menu").forEach(element => {
    element.innerHTML = menu || '<a href="clients.html">View our clients</a>';
  });
  root.querySelectorAll("footer .fg > div").forEach(column => {
    const heading = column.querySelector("h4"), list = column.querySelector("ul");
    if (heading?.textContent.trim().toLowerCase() === "clients" && list) {
      list.innerHTML = clients.map(item => `<li><a href="${item.url ? esc(item.url) : "clients.html"}" ${item.url ? 'target="_blank" rel="noopener"' : ""}>${esc(item.title)}</a></li>`).join("");
    }
  });
  root.querySelectorAll(".nums > div").forEach(box => {
    if (box.querySelector("small")?.textContent.trim().toLowerCase() === "clients") {
      const count = box.querySelector("b");
      if (count) { count.dataset.n = String(clients.length); count.textContent = String(clients.length); }
    }
  });
}

function renderHomeTicker(root, services, clients) {
  root.querySelectorAll(".mqt").forEach(ticker => {
    const countries = [...new Set(clients.map(item => String(item.subtitle || "").split("·").pop().trim()).filter(Boolean))];
    const entries = [...services.map(item => item.title), ...countries];
    const source = entries.length ? entries : ["Zaware Business Consultancy & Technology Group"];
    ticker.innerHTML = Array.from({ length: 4 }, () => source.map(value => `<span>${esc(value)}</span>`).join("")).join("");
  });
}

function updateServiceCard(card, item) {
  card.href = `services.html#service-${item.id}`;
  const heading = card.querySelector("h3"); if (heading) heading.textContent = item.title;
  const description = card.querySelector("p"); if (description) description.textContent = summaryOf(item);
}

function renderHomeServices(root, services) {
  const board = root.querySelector(".board");
  if (board) {
    const tiles = [...board.querySelectorAll(":scope > .tile")];
    services.slice(0, 4).forEach((item, index) => {
      const tile = tiles[index];
      if (!tile) return;
      tile.href = `services.html#service-${item.id}`;
      const label = tile.querySelector("b"); if (label) label.textContent = item.title;
      tile.hidden = false;
    });
    tiles.slice(services.length).forEach(tile => { if (tiles.indexOf(tile) >= services.length) tile.hidden = true; });
  }
  root.querySelectorAll(".ecos").forEach(grid => {
    let cards = [...grid.querySelectorAll(":scope > .eco")];
    const template = cards[0]?.cloneNode(true);
    services.forEach((item, index) => {
      let card = cards[index];
      if (!card && template) { card = template.cloneNode(true); grid.appendChild(card); }
      if (card) updateServiceCard(card, item);
    });
    cards.slice(services.length).forEach(card => card.remove());
    if (!services.length) grid.innerHTML = '<p class="empty">Services will be published here soon.</p>';
  });

  const section = root.querySelector(".svc");
  if (section) {
    const tablist = section.querySelector(".tabs");
    let tabs = tablist ? [...tablist.querySelectorAll(".tb")] : [];
    let panels = [...section.querySelectorAll(".pn")];
    const tabTemplate = tabs[0]?.cloneNode(true), panelTemplate = panels[0]?.cloneNode(true);
    services.forEach((item, index) => {
      const key = serviceKey(item, index);
      let tab = tabs[index], panel = panels[index];
      if (!tab && tabTemplate) { tab = tabTemplate.cloneNode(true); tablist.appendChild(tab); tabs.push(tab); }
      if (!panel && panelTemplate) { panel = panelTemplate.cloneNode(true); section.appendChild(panel); panels.push(panel); }
      if (!tab || !panel) return;
      tab.id = `tab-${key}`;
      tab.setAttribute("aria-controls", `pn-${key}`);
      tab.setAttribute("aria-selected", index === 0 ? "true" : "false");
      setTextPreservingMarkup(tab, item.title);
      panel.id = `pn-${key}`;
      panel.setAttribute("aria-labelledby", tab.id);
      panel.hidden = index !== 0;
      const anchor = panel.querySelector(".anchor"); if (anchor) anchor.id = index < 4 ? key : `service-${item.id}`;
      const heading = panel.querySelector("h3"); if (heading) heading.textContent = item.title;
      const paragraph = panel.querySelector("div > p:not(.via)"); if (paragraph) paragraph.textContent = summaryOf(item);
      const via = panel.querySelector(".via");
      if (via) {
        const value = item.subtitle || item.category;
        via.hidden = !value;
        via.innerHTML = value ? `${item.subtitle ? "Delivered by: " : "Category: "}<b>${esc(value)}</b>` : "";
      }
      const link = panel.querySelector("a.btn");
      if (link) { link.href = `contact.html?topic=${encodeURIComponent(item.title)}`; link.dataset.topic = item.title; }
      updateFeatureList(panel.querySelector("ul"), featuresOf(item), { preserveWhenEmpty: false });
    });
    tabs.slice(services.length).forEach(tab => tab.remove());
    panels.slice(services.length).forEach(panel => panel.remove());
    const heading = section.querySelector(":scope > .w > h2");
    if (heading) heading.textContent = `Services across ${services.length} ${services.length === 1 ? "division" : "divisions"}`;
  }
  root.querySelectorAll(".nums > div").forEach(box => {
    if (box.querySelector("small")?.textContent.trim().toLowerCase() === "divisions") {
      const count = box.querySelector("b");
      if (count) { count.dataset.n = String(services.length); count.textContent = String(services.length); }
    }
  });
}

function renderServicePage(root, services) {
  const panels = [...root.querySelectorAll(".sv")];
  if (!panels.length) return;
  const parent = panels[0].parentElement;
  const template = panels[0].cloneNode(true);
  services.forEach((item, index) => {
    let panel = panels[index];
    if (!panel) { panel = template.cloneNode(true); parent.appendChild(panel); }
    panel.id = `service-${item.id}`;
    const legacyAnchorId = ["software", "education", "ecommerce", "ai"][index];
    if (legacyAnchorId) {
      let alias = panel.querySelector(".legacy-service-anchor");
      if (!alias) { alias = document.createElement("span"); alias.className = "anchor legacy-service-anchor"; panel.prepend(alias); }
      alias.id = legacyAnchorId;
    }
    panel.classList.toggle("rev", index % 2 === 1);
    const title = panel.querySelector(".svl h2"); if (title) title.textContent = item.title;
    const number = panel.querySelector(".svl .no"); if (number) number.textContent = String(index + 1).padStart(2, "0");
    const description = panel.querySelector(".svl p:not(.via)"); if (description) description.textContent = summaryOf(item);
    const via = panel.querySelector(".svl .via");
    if (via) {
      const value = item.subtitle || item.category;
      via.hidden = !value;
      via.innerHTML = value ? `${item.subtitle ? "Delivered by: " : "Category: "}<b>${esc(value)}</b>` : "";
    }
    const link = panel.querySelector(".svl a.btn");
    if (link) link.href = `contact.html?topic=${encodeURIComponent(item.title)}`;
    const detail = panel.querySelector(".svr");
    if (detail) {
      const oldRows = [...detail.querySelectorAll(".ft")], rowTemplate = oldRows[0]?.cloneNode(true);
      const points = featuresOf(item).length ? featuresOf(item) : [item.subtitle || item.category || "Contact us to learn more about this service."];
      detail.innerHTML = "";
      points.forEach((point, pointIndex) => {
        const row = rowTemplate?.cloneNode(true);
        if (!row) return;
        const number = row.querySelector("span"); if (number) number.textContent = String(pointIndex + 1);
        const text = row.querySelector("h3"); if (text) text.textContent = point;
        detail.appendChild(row);
      });
    }
  });
  panels.slice(services.length).forEach(panel => panel.remove());
  if (!services.length) {
    panels.forEach(panel => panel.remove());
    const empty = document.createElement("p"); empty.className = "service-empty"; empty.textContent = "Services will be published here soon.";
    parent.appendChild(empty);
  }
}

function renderOverviewSlides(root, services) {
  const modal = root.querySelector("#md");
  if (!modal || !services.length) return;
  const slides = [...modal.querySelectorAll(".slide")];
  const bar = modal.querySelector(".bar");
  if (!slides.length || !bar) return;
  const originals = slides.map(slide => slide.cloneNode(true));
  const genericTemplate = originals[0];
  const iconTemplateFor = item => {
    const key = `${item.title || ""} ${item.category || ""}`.toLowerCase();
    const index = /education|training|healthcare/.test(key) ? 1
      : /e.?commerce|retail|apparel|fashion|store/.test(key) ? 2
      : /ai|automation|artificial intelligence/.test(key) ? 3 : 0;
    return originals[index] || genericTemplate;
  };
  services.forEach((item, index) => {
    let slide = slides[index];
    const iconTemplate = iconTemplateFor(item);
    if (!slide) {
      slide = iconTemplate.cloneNode(true);
      bar.insertAdjacentElement("beforebegin", slide);
    }
    const icon = slide.querySelector(".si"), sourceIcon = iconTemplate.querySelector(".si");
    if (icon && sourceIcon) icon.innerHTML = sourceIcon.innerHTML;
    slide.classList.toggle("on", index === 0);
    slide.dataset.serviceId = String(item.id ?? index);
    const heading = slide.querySelector("h3"); if (heading) heading.textContent = item.title;
    const paragraphs = [...slide.querySelectorAll("p")];
    if (paragraphs[0]) paragraphs[0].textContent = summaryOf(item);
    if (paragraphs[1]) {
      const points = featuresOf(item);
      paragraphs[1].textContent = points.length ? points.join(" · ") : (item.subtitle || item.category || "Talk to our team to learn more.");
    }
  });
  slides.slice(services.length).forEach(slide => slide.remove());
  const bars = [...bar.querySelectorAll("i")];
  const barTemplate = bars[0]?.cloneNode(true);
  services.forEach((_, index) => {
    if (!bars[index] && barTemplate) bar.appendChild(barTemplate.cloneNode(true));
  });
  [...bar.querySelectorAll("i")].slice(services.length).forEach(item => item.remove());
  const play = root.querySelector("#pl");
  if (play) play.setAttribute("aria-label", `Watch overview of ${services.length} services`);
}


function insightIcon(category) {
  const value = String(category || "").toLowerCase();
  if (/wordpress|\bwp\b/.test(value)) return '<svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" stroke-width="3"/><path d="M13 22h8l8 23 6-17 6 17 10-23h-7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  if (/e.?commerce|retail|shop|store|product/.test(value)) return '<svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.4L22 8H6"/><circle cx="10" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></svg>';
  if (/ai|automation|artificial intelligence|technology/.test(value)) return '<svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/></svg>';
  if (/education|training|school|learning|academy/.test(value)) return '<svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c3.5 2.4 8.5 2.4 12 0v-5M22 9v6"/></svg>';
  return '<svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M4 6v14M8 7h8M8 11h8"/></svg>';
}

function renderInsights(root, insights) {
  const categories = [...new Set(insights.map(item => String(item.category || "General").trim()).filter(Boolean))];
  const chips = root.querySelector(".chips");
  if (chips) {
    chips.innerHTML = ["All", ...categories].map((category, index) => `<button class="chip" type="button" data-f="${esc(category)}" aria-pressed="${index === 0 ? "true" : "false"}">${esc(category)}</button>`).join("");
  }
  const cards = insights.map((item, index) => {
    const category = String(item.category || "General").trim() || "General";
    const imageUrl = /^https?:\/\//i.test(String(item.image || "")) ? String(item.image) : "";
    const visual = imageUrl ? `<img src="${esc(imageUrl)}" alt="" loading="lazy">` : insightIcon(category);
    const href = item.url && /^https?:\/\//i.test(String(item.url)) ? esc(item.url) : `contact.html?topic=${encodeURIComponent(item.title || "Insight")}`;
    const target = item.url && /^https?:\/\//i.test(String(item.url)) ? ' target="_blank" rel="noopener"' : "";
    return `<article class="in" data-cat="${esc(category)}"><div class="ib ${index % 2 ? "a" : "s"}">${visual}</div><small>${esc(category)}</small><h3>${esc(item.title)}</h3><p>${esc(item.description)}</p><a href="${href}"${target}>Ask us about this →</a></article>`;
  }).join("");
  root.querySelectorAll(".ins").forEach(grid => { grid.innerHTML = cards || '<p class="empty">Insights will be published here soon.</p>'; });
}

function renderFooterServices(root, services) {
  root.querySelectorAll("footer .fg > div").forEach(column => {
    const heading = column.querySelector("h4"), list = column.querySelector("ul");
    if (heading?.textContent.trim().toLowerCase() === "services" && list) {
      list.innerHTML = services.map((item, index) => `<li><a href="services.html#service-${item.id}">${esc(item.title)}</a></li>`).join("");
    }
  });
}

export default function LegacyPage() {
  const location = useLocation();
  const pageSlug = slugFromPath(location.pathname);
  const [page, setPage] = useState(null), [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setPage(null); setError("");
    fetch(`/api/public/pages/${pageSlug}`)
      .then(response => { if (!response.ok) throw new Error("Could not load page"); return response.json(); })
      .then(data => { if (active) setPage(data); })
      .catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [pageSlug]);

  useEffect(() => {
    if (!page) return;
    document.title = `${page.title} | Zaware`;
    const root = document.getElementById("legacy-root");
    if (!root) return;
    const scripts = [...root.querySelectorAll("script")];
    const inserted = [];
    // The original site shows its animated Zaware logo intro once per browser session.
    // The source page's head script is not part of the stored body HTML, so restore its
    // session check here before the original page scripts are reattached.
    if (pageSlug === "home") {
      let intro = root.querySelector("#pre");
      if (!intro) {
        intro = document.createElement("div");
        intro.className = "pre";
        intro.id = "pre";
        intro.setAttribute("aria-hidden", "true");
        intro.innerHTML = '<svg viewBox="100 160 500 380"><polygon class="p1" points="166,178 510,178 202,522 118,522 364,232 122,232"/><polygon class="p2" points="520,192 538,192 538,282 478,352 578,352 550,410 420,410 384,458 540,458 540,522 244,522"/></svg><b>Zawar<em>e</em></b><i></i>';
        root.prepend(intro);
      }
      
      try {
        sessionStorage.removeItem("zpre_v3");
        sessionStorage.removeItem("zpre");
      } catch {}

      document.documentElement.classList.remove("nopre");
      intro.classList.remove("out");
      intro.style.display = "grid";
      intro.style.visibility = "visible";
      intro.style.opacity = "1";

    }
    let cancelled = false;

    const loadItems = async type => {
      try {
        const response = await fetch(`/api/public/items/${type}`, { cache: "no-store" });
        return response.ok ? await response.json() : [];
      } catch { return []; }
    };
    const runScript = async original => {
      if (cancelled) return;
      const script = document.createElement("script");
      for (const attribute of original.attributes) script.setAttribute(attribute.name, attribute.value);
      if (original.src) {
        script.src = new URL(original.getAttribute("src"), `${window.location.origin}/`).href;
        script.async = false;
        await new Promise(resolve => {
          script.onload = resolve; script.onerror = resolve;
          document.body.appendChild(script); inserted.push(script);
        });
      } else {
        script.textContent = original.textContent;
        original.parentNode.replaceChild(script, original);
        inserted.push(script);
      }
    };

    (async () => {
      const [clients, services, insights] = await Promise.all([
        loadItems("clients"), loadItems("services"), loadItems("insights")
      ]);
      if (cancelled) return;
      window.zawareNetworkClients = clients.map(item => ({ id: item.id, title: item.title, category: item.category, subtitle: item.subtitle, description: item.description, url: item.url }));
      renderClients(root, clients);
      renderHomeServices(root, services);
      renderHomeTicker(root, services, clients);
      renderOverviewSlides(root, services);
      renderServicePage(root, services);
      renderFooterServices(root, services);
      renderInsights(root, insights);
      window.zSend = async form => {
        const data = Object.fromEntries(new FormData(form).entries());
        const response = await fetch("/api/public/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
        const result = await response.json().catch(() => ({}));
        return response.ok ? { ok: true } : { ok: false, error: result.error || "Unable to send your enquiry." };
      };
      // Run the original site scripts only after database content is in place, so tabs,
      // menus, animations and forms bind to the final DOM and original visual markup.
      for (const original of scripts) {
        // The old Home page carried a separate hard-coded network drawing. Replace it
        // with the same data-driven network script used by the About page.
        if (!original.src && /const\s+divs\s*=\s*\[\{\s*n:\s*['\"]Software['\"]/.test(original.textContent)
          && /const\s+ven\s*=/.test(original.textContent)) continue;
        await runScript(original);
      }
      if (root.querySelector("#nc") && !window.__zawareNetworkCleanup) {
        const networkScript = document.createElement("script");
        networkScript.src = new URL("assets/net.js", `${window.location.origin}/`).href;
        await new Promise(resolve => { networkScript.onload = resolve; networkScript.onerror = resolve; document.body.appendChild(networkScript); inserted.push(networkScript); });
      }
    })();

    return () => {
      cancelled = true;
      if (window.__zawareNetworkCleanup) {
        window.__zawareNetworkCleanup();
        delete window.__zawareNetworkCleanup;
      }
      inserted.forEach(script => script.remove());
      delete window.zSend;
      delete window.zawareNetworkClients;
    };
  }, [page, location.pathname, location.search]);

  if (error) return <div className="load-error"><h2>Website is starting</h2><p>{error}. Please make sure the backend server is running.</p></div>;
  if (!page) return <div className="loading">Loading Zaware…</div>;
  return <main id="legacy-root" data-page={pageSlug} dangerouslySetInnerHTML={{ __html: page.html }} />;
}
