(() => {
  const $ = selector => document.querySelector(selector);
  const canvas = $('#nc'), box = $('#nw');
  if (!canvas || !box) return;
  if (window.__zawareNetworkCleanup) window.__zawareNetworkCleanup();
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Preserve the original Zaware network's navy / teal / orange palette and radial style.
  const NAVY = '#102033', NAVY2 = '#16304A', TEAL = '#10B7A5', ORANGE = '#F26A3D';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const normalize = value => String(value || '').toLowerCase().replace(/&amp;/g, '&').replace(/[^a-z0-9]+/g, ' ').trim();
  const aliases = new Map([
    ['software', 'software development'], ['technology', 'software development'], ['tech', 'software development'],
    ['education', 'education training'], ['healthcare education', 'education training'], ['healthcare', 'education training'],
    ['ecommerce', 'e commerce retail'], ['e commerce', 'e commerce retail'], ['retail', 'e commerce retail'], ['fashion', 'e commerce retail'], ['apparel', 'e commerce retail'],
    ['ai', 'ai automation'], ['automation', 'ai automation'], ['artificial intelligence', 'ai automation']
  ]);
  const categoryKey = value => aliases.get(normalize(value)) || normalize(value);

  const divisions = [
    { id: 'software', n: 'Software', key: 'software development', a: 135, c: TEAL, u: 'services.html#software' },
    { id: 'education', n: 'Education', key: 'education training', a: -135, c: TEAL, u: 'services.html#education' },
    { id: 'ecommerce', n: 'E-commerce', key: 'e commerce retail', a: 45, c: TEAL, u: 'services.html#ecommerce' },
    { id: 'ai', n: 'AI & Automation', key: 'ai automation', a: -45, c: TEAL, u: 'services.html#ai' }
  ].map(item => ({ ...item, type: 'division', clients: [] }));
  const divisionByKey = new Map(divisions.map(item => [item.key, item]));
  const clients = (Array.isArray(window.zawareNetworkClients) ? window.zawareNetworkClients : []).map((item, index) => {
    const category = String(item.category || String(item.subtitle || '').split('·')[0] || 'Other').trim() || 'Other';
    return {
      id: item.id ?? `client-${index}`, n: String(item.title || `Client ${index + 1}`),
      p: null, u: String(item.url || ''), c: ORANGE, type: 'client',
      category, subtitle: String(item.subtitle || ''), description: String(item.description || '')
    };
  });

  // The original four divisions remain the core. New client categories create a teal
  // division-style branch; new clients always retain the original orange client colour.
  const customBranches = new Map();
  clients.forEach(client => {
    const match = divisionByKey.get(categoryKey(client.category));
    if (match) client.branch = match;
    else {
      const key = categoryKey(client.category) || 'other';
      if (!customBranches.has(key)) {
        const freeAngles = [-90, 0, 90, 180];
        const slot = customBranches.size;
        const angle = freeAngles[slot % freeAngles.length] + Math.floor(slot / freeAngles.length) * 14;
        customBranches.set(key, {
          id: `custom-${key}`, n: client.category || 'Other', key, a: angle,
          c: TEAL, u: 'clients.html', type: 'category', clients: []
        });
      }
      client.branch = customBranches.get(key);
    }
    client.branch.clients.push(client);
  });
  const branches = [...divisions, ...customBranches.values()];
  clients.forEach((client, index) => { client.index = index; });
  const cta = { n: 'Your project →', p: 0, u: '#contact', c: ORANGE, type: 'cta', cta: true };
  const stars = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + .3, s: Math.random() * .4 + .1 }));
  const rad = degrees => degrees * Math.PI / 180;
  const core = {};
  const logoDark = new Path2D('M166 178 510 178 202 522 118 522 364 232 122 232Z');
  const logoTeal = new Path2D('M520 192 538 192 538 282 478 352 578 352 550 410 420 410 384 458 540 458 540 522 244 522Z');
  let W = 0, H = 0, dpr = 1, mx = -1000, my = -1000, hovered = null, visible = true, running = true, raf = 0;
  let resizeObserver = null;

  function updateCounters() {
    const countries = new Set(clients.map(client => client.subtitle.split('·').pop().trim()).filter(Boolean));
    document.querySelectorAll('.nums > div').forEach(item => {
      const label = item.querySelector('small')?.textContent.trim().toLowerCase();
      const number = item.querySelector('b');
      if (!number) return;
      const value = label === 'clients' ? clients.length : label === 'divisions' ? branches.length : label === 'countries' ? countries.size : null;
      if (value !== null) { number.dataset.n = String(value); number.textContent = String(value); }
    });
    canvas.setAttribute('aria-label', `Network diagram: Zaware connected to ${branches.length} divisions and ${clients.length} clients`);
  }

  function layout() {
    const rect = box.getBoundingClientRect();
    W = Math.max(280, rect.width || 280);
    const mobile = W < 700;
    const extra = Math.max(0, clients.length - 6);
    const branchCounts = new Map();
    clients.forEach(client => branchCounts.set(client.branch.id, (branchCounts.get(client.branch.id) || 0) + 1));
    const maxRing = Math.max(1, ...[...branchCounts.values()].map(count => Math.ceil(count / (mobile ? 4 : 6))));
    H = mobile ? Math.max(740, 740 + extra * 48 + (maxRing - 1) * 116 + customBranches.size * 64)
      : Math.max(720, 720 + Math.ceil(extra / 5) * 86 + (maxRing - 1) * 124 + customBranches.size * 72);
    const cx = W / 2, cy = H * (mobile ? .49 : .50);
    const branchRx = mobile ? W * .30 : W * .19;
    const branchRy = mobile ? H * .19 : H * .24;
    const clientRx = mobile ? Math.min(108, W * .30) : W * .37;
    const clientRy = mobile ? H * .34 : H * .38;

    branches.forEach((branch, index) => {
      const angle = branch.a;
      // Custom categories sit on a second, outer orbit so their labels never
      // collide with the four original division labels around the Zaware core.
      const outer = branch.type === 'category';
      const rx = outer ? (mobile ? W * .32 : W * .28) : branchRx;
      const ry = outer ? (mobile ? H * .31 : H * .30) : branchRy;
      branch.x = cx + Math.cos(rad(angle)) * rx;
      branch.y = cy + Math.sin(rad(angle)) * ry;
      branch.r = mobile ? (outer ? 23 : 26) : (outer ? 30 : 34);
      branch.angle = angle;
    });

    // Place every client on an outward branch-specific fan. This preserves the
    // original radial composition while preventing new records from stacking on
    // top of existing client nodes or division labels.
    const groups = new Map();
    clients.forEach(client => {
      if (!groups.has(client.branch.id)) groups.set(client.branch.id, []);
      groups.get(client.branch.id).push(client);
    });
    groups.forEach(group => {
      const branch = group[0].branch;
      const direction = mobile ? Math.atan2(branch.y - cy, branch.x - cx) : rad(branch.angle);
      const maxPerRing = mobile ? 3 : 5;
      const angleStep = mobile ? 52 : 32;
      const outward = mobile ? Math.min(124, H * .15) : Math.min(176, W * .17);
      group.forEach((client, index) => {
        const ring = Math.floor(index / maxPerRing);
        const slot = index % maxPerRing;
        const ringCount = Math.min(maxPerRing, group.length - ring * maxPerRing);
        const fanAngle = direction + rad((slot - (ringCount - 1) / 2) * angleStep);
        const distance = outward + ring * (mobile ? 112 : 124);
        const radius = mobile ? 20 : 25;
        client.x = branch.x + Math.cos(fanAngle) * distance;
        client.y = branch.y + Math.sin(fanAngle) * distance;
        // Keep complete circles and labels inside the canvas at narrow widths.
        client.x = Math.max(radius + 30, Math.min(W - radius - 30, client.x));
        const bottomReserve = mobile ? 112 : 78;
        client.y = Math.max(radius + 42, Math.min(H - radius - bottomReserve, client.y));
        client.r = radius;
        client.px = branch.x;
        client.py = branch.y;
      });
    });

    // Resolve the narrow-screen edge compression after the initial radial fan.
    // Clamping a point to the canvas edge can otherwise pull it back onto its
    // own division or another client. Keep a visible gap between every node.
    const clampClient = client => {
      client.x = Math.max(client.r + 30, Math.min(W - client.r - 30, client.x));
      client.y = Math.max(client.r + 42, Math.min(H - client.r - (mobile ? 112 : 78), client.y));
    };
    clients.forEach((client, index) => {
      const ownBranch = client.branch;
      const minBranchGap = ownBranch.r + client.r + 12;
      let dx = client.x - ownBranch.x, dy = client.y - ownBranch.y;
      let distance = Math.hypot(dx, dy);
      if (distance < minBranchGap) {
        const requiredY = Math.sqrt(Math.max(0, minBranchGap * minBranchGap - dx * dx));
        const sign = ownBranch.y >= cy ? 1 : -1;
        client.y = ownBranch.y + sign * requiredY;
        clampClient(client);
      }
      for (let pass = 0; pass < 3; pass++) {
        clients.slice(0, index).forEach(other => {
          const minGap = client.r + other.r + 12;
          dx = client.x - other.x; dy = client.y - other.y;
          distance = Math.hypot(dx, dy);
          if (distance < minGap) {
            const sign = dy === 0 ? (client.branch.y >= cy ? 1 : -1) : Math.sign(dy);
            const requiredY = Math.sqrt(Math.max(0, minGap * minGap - dx * dx));
            client.y = other.y + sign * requiredY;
            clampClient(client);
          }
        });
      }
    });

    cta.x = mobile ? W * .24 : cx - W * .30;
    cta.y = H - (mobile ? 54 : 64);
    cta.r = mobile ? 20 : 25;
    cta.px = divisions[0].x; cta.py = divisions[0].y;
    core.x = cx; core.y = cy; core.r = mobile ? 42 : 56;

    box.style.height = `${H}px`;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function line(x1, y1, x2, y2, color, time, alpha, weight) {
    ctx.strokeStyle = color; ctx.lineWidth = weight; ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.globalAlpha = 1;
    if (!reducedMotion) {
      for (let i = 0; i < 2; i++) {
        const u = ((time * .18 + i / 2 + x1 * .0013) % 1 + 1) % 1;
        const x = x1 + (x2 - x1) * u, y = y1 + (y2 - y1) * u;
        ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      }
    }
  }

  function node(item, label, font) {
    const isHovered = item === hovered, radius = item.r * (isHovered ? 1.15 : 1);
    ctx.shadowColor = item.c; ctx.shadowBlur = isHovered ? 34 : 18;
    ctx.fillStyle = NAVY2; ctx.strokeStyle = item.c; ctx.lineWidth = isHovered ? 3 : 2;
    if (item.cta) ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(item.x, item.y, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]); ctx.shadowBlur = 0;
    ctx.fillStyle = item.c; ctx.beginPath(); ctx.arc(item.x, item.y, radius * .34, 0, Math.PI * 2); ctx.fill();
    const mobile = W < 700;
    const maxChars = mobile ? 12 : 16;
    const words = String(label).split(/\s+/).filter(Boolean);
    const lines = [''];
    words.forEach(word => {
      const last = lines.length - 1;
      const candidate = lines[last] ? `${lines[last]} ${word}` : word;
      if (candidate.length <= maxChars) lines[last] = candidate;
      else if (lines.length < (mobile ? 3 : 2)) lines.push(word.length > maxChars ? `${word.slice(0, maxChars - 1)}…` : word);
      else if (!lines[last].endsWith('…')) lines[last] = `${lines[last].slice(0, Math.max(1, maxChars - 1))}…`;
    });
    ctx.font = `${font || '600 14px'} Urbanist, Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    const maxWidth = Math.max(...lines.map(text => ctx.measureText(text).width), 0);
    const textWidth = maxWidth / 2 + 6;
    const labelX = Math.max(textWidth, Math.min(W - textWidth, item.x));
    const firstY = Math.max(14, Math.min(H - 16 - (lines.length - 1) * 13, item.y + radius + (mobile ? 15 : 19)));
    lines.forEach((text, index) => ctx.fillText(text, labelX, firstY + index * 13));
    if (isHovered && item.type === 'client') {
      const detail = item.subtitle || item.category || '';
      if (detail) {
        ctx.font = `${mobile ? 10 : 11}px Urbanist, Arial, sans-serif`;
        ctx.fillStyle = '#DCE7EF';
        const short = detail.length > 30 ? `${detail.slice(0, 29)}…` : detail;
        ctx.fillText(short, item.x, item.y - radius - 9);
      }
    }
  }

  function draw(timestamp) {
    if (!running) return;
    raf = requestAnimationFrame(draw);
    if (!visible || !W || !H) return;
    const time = reducedMotion ? 0 : timestamp / 1000;
    ctx.clearRect(0, 0, W, H);
    stars.forEach(star => {
      ctx.fillStyle = `rgba(255,255,255,${.25 + .25 * Math.sin(time * star.s * 4 + star.x * 9)})`;
      ctx.beginPath(); ctx.arc(star.x * W, star.y * H, star.r, 0, Math.PI * 2); ctx.fill();
    });
    branches.forEach(branch => line(core.x, core.y, branch.x, branch.y, branch.c, time, .55, 2));
    clients.forEach(client => line(client.px, client.py, client.x, client.y, client.c, time + 1.3, client === hovered ? 1 : .45, client === hovered ? 2.5 : 1.5));
    line(cta.px, cta.py, cta.x, cta.y, cta.c, time + 1.3, .45, 1.5);

    const pulse = core.r + 10 + Math.sin(time * 2) * 5;
    ctx.strokeStyle = TEAL; ctx.globalAlpha = .35; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(core.x, core.y, pulse + 16, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = .6; ctx.strokeStyle = ORANGE;
    ctx.beginPath(); ctx.arc(core.x, core.y, pulse + 36 + Math.sin(time * 1.4) * 4, 0, Math.PI * 2);
    ctx.setLineDash([2, 10]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    ctx.shadowColor = TEAL; ctx.shadowBlur = 50; ctx.fillStyle = '#fff';
    const size = core.r * 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(core.x - core.r, core.y - core.r, size, size, size * .2);
    else ctx.rect(core.x - core.r, core.y - core.r, size, size);
    ctx.fill(); ctx.shadowBlur = 0;
    ctx.save(); ctx.translate(core.x - core.r * .78, core.y - core.r * .78);
    const scale = core.r * 1.56 / 700; ctx.scale(scale, scale);
    ctx.fillStyle = NAVY; ctx.fill(logoDark); ctx.fillStyle = TEAL; ctx.fill(logoTeal); ctx.restore();

    branches.forEach(branch => node(branch, branch.n, '700 15px'));
    clients.forEach(client => node(client, client.n, W < 700 ? '600 10px' : '600 12px'));
    node(cta, cta.n, '600 14px');
  }

  function hitTest() {
    hovered = null;
    [...clients, cta, ...branches].forEach(item => {
      if (Math.hypot(mx - item.x, my - item.y) < item.r + 8) hovered = item;
    });
    canvas.style.cursor = hovered && hovered.u ? 'pointer' : 'default';
  }
  const onMove = event => {
    const rect = canvas.getBoundingClientRect();
    mx = event.clientX - rect.left; my = event.clientY - rect.top; hitTest();
  };
  const onLeave = () => { mx = my = -1000; hovered = null; canvas.style.cursor = 'default'; };
  const onClick = () => {
    if (!hovered || !hovered.u) return;
    if (hovered.u[0] === '#') {
      if (document.getElementById(hovered.u.slice(1))) location.hash = hovered.u;
      else location.href = `${hovered.u.slice(1)}.html`;
    } else if (hovered.type === 'client') window.open(hovered.u, '_blank', 'noopener');
    else location.href = hovered.u;
  };
  const onVisibility = entries => { visible = !!entries[0]?.isIntersecting; };
  const observer = new IntersectionObserver(onVisibility);
  observer.observe(box);
  const onResize = () => layout();
  window.addEventListener('resize', onResize);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('click', onClick);
  if (matchMedia('(hover:none)').matches) {
    const hint = $('.hint'); if (hint) hint.textContent = 'Tap a client to open its website';
  }
  layout(); updateCounters();
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(onResize); resizeObserver.observe(box);
  }
  raf = requestAnimationFrame(draw);

  // Counters animate once when they enter the viewport, as in the original site.
  const counterObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    counterObserver.unobserve(entry.target);
    const target = entry.target, value = Number(target.dataset.n), started = performance.now();
    const animate = now => {
      const progress = Math.min((now - started) / 1400, 1);
      target.textContent = String(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) requestAnimationFrame(animate);
    };
    if (reducedMotion) target.textContent = String(value); else requestAnimationFrame(animate);
  }), { threshold: .6 });
  document.querySelectorAll('[data-n]').forEach(element => counterObserver.observe(element));

  window.__zawareNetworkCleanup = () => {
    running = false; cancelAnimationFrame(raf); observer.disconnect(); counterObserver.disconnect();
    resizeObserver?.disconnect(); window.removeEventListener('resize', onResize);
    canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerleave', onLeave);
    canvas.removeEventListener('click', onClick);
  };
})();
