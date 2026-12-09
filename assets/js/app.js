/* A Flor de Cake — tienda conectada a Google Sheets, pedidos por WhatsApp */
(() => {
  const CFG = window.AFDC_CONFIG;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const BAG_KEY = "afdc-bag-v1";

  /* ---------------- utilidades ---------------- */
  const waLink = (text) => `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(text)}`;

  const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: CFG.currency, maximumFractionDigits: 0 });
  const toNumber = (v) => {
    const n = Number(String(v ?? "").replace(/[^\d]/g, ""));
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  const fmt = (n) => (n ? money.format(n) : "");

  const yes = (v) => /^(si|sí|s|x|1|true|yes|y)$/i.test(String(v ?? "").trim());
  const no = (v) => /^(no|n|0|false|agotado|sin stock|no disponible)$/i.test(String(v ?? "").trim());
  const clean = (s) => { const t = String(s ?? "").replace(/\s+/g, " ").trim(); return t.charAt(0).toUpperCase() + t.slice(1); };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const keyOf = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "");

  /* Convierte links de Google Drive en una URL de imagen directa */
  function photoUrl(raw) {
    const url = String(raw ?? "").trim();
    if (!url) return "";
    const m = url.match(/\/d\/([a-zA-Z0-9_-]{20,})/) || url.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
    if (m && /google\.com|googleusercontent/.test(url)) return `https://lh3.googleusercontent.com/d/${m[1]}=w1200`;
    return url;
  }

  /* CSV robusto (comillas, saltos de línea dentro de celdas) */
  function parseCSV(text) {
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    const [head, ...body] = rows.filter((r) => r.some((c) => c.trim()));
    if (!head) return [];
    const keys = head.map(keyOf);
    return body.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? "").trim()])));
  }

  async function loadSheet(tab, asShown) {
    // asShown: exporta la pestaña tal como se ve (sin que Google adivine tipos ni encabezados)
    const url = asShown
      ? `https://docs.google.com/spreadsheets/d/${CFG.sheetId}/export?format=csv${CFG.sheetGid != null ? "&gid=" + CFG.sheetGid : ""}`
      : `https://docs.google.com/spreadsheets/d/${CFG.sheetId}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(tab)}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (text.trim().startsWith("<")) throw new Error("La planilla no es pública");
    return parseCSV(text);
  }

  /* Normaliza una fila de la planilla (acepta variantes de nombres de columna) */
  const pick = (o, ...names) => { for (const n of names) if (o[n] !== undefined && o[n] !== "") return o[n]; return ""; };
  const normProduct = (r, i) => ({
    id: keyOf(pick(r, "categoria", "categorias", "tipo")) + "-" + (keyOf(pick(r, "nombre", "producto", "titulo")) || "p" + i),
    nombre: renombrar(clean(pick(r, "nombre", "producto", "titulo"))),
    categoria: clean(pick(r, "categoria", "categorias", "tipo")) || "Otros",
    descripcion: pick(r, "descripcion", "detalle"),
    precio: toNumber(pick(r, "precio", "valor")),
    porciones: pick(r, "porciones", "tamano", "medida"),
    // sin foto en la planilla: usa la foto guardada en el sitio para ese producto (config.js → AFDC_FOTOS)
    // la planilla acepta varias fotos separadas por coma o espacio
    fotos: (() => {
      const deHoja = String(pick(r, "foto", "imagen", "fotos", "image")).split(/[s,|]+/).map(photoUrl).filter(Boolean);
      return deHoja.length ? deHoja : fotoLocal(pick(r, "nombre", "producto", "titulo"), pick(r, "categoria", "categorias", "tipo"));
    })(),
    destacado: yes(pick(r, "destacado", "nuevo")),
    disponible: !no(pick(r, "disponible", "stock")),
    orden: Number(pick(r, "orden")) || 999
  });

  // nombres que la web muestra distinto a la planilla (config.js → AFDC_NOMBRES)
  const nombresWeb = Object.fromEntries(Object.entries(window.AFDC_NOMBRES || {}).map(([k, v]) => [keyOf(k), v]));
  const renombrar = (n) => nombresWeb[keyOf(n)] || n;
  const fotosLocales = Object.fromEntries(Object.entries(window.AFDC_FOTOS || {}).map(([k, v]) => [keyOf(k), v]));
  // primero busca "Categoría: Nombre" (para productos que están en dos categorías), después sólo el nombre
  const fotoLocal = (nombre, categoria) => [].concat(fotosLocales[keyOf(categoria) + keyOf(nombre)] || fotosLocales[keyOf(nombre)] || []);
  // nombre para el pedido: si el mismo producto está en dos categorías, aclara cuál
  const bagName = (p) => products.some((x) => x !== p && keyOf(x.nombre) === keyOf(p.nombre)) ? `${p.nombre} (${p.categoria})` : p.nombre;

  /* ---------------- estado ---------------- */
  let products = [];
  let activeCat = "Todo";
  let bag = JSON.parse(localStorage.getItem(BAG_KEY) || "[]");

  /* ---------------- tienda ---------------- */
  const emblem = '<svg aria-hidden="true"><use href="#emblem"/></svg>';

  function renderFilters() {
    const order = (CFG.categorias || []).map(keyOf);
    const rank = (c) => { const i = order.indexOf(keyOf(c)); return i < 0 ? 99 : i; };
    const cats = ["Todo", ...[...new Set(products.map((p) => p.categoria))].sort((a, b) => rank(a) - rank(b))];
    $("[data-filters]").innerHTML = cats.map((c) =>
      `<button type="button" role="tab" aria-selected="${c === activeCat}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  }

  function cardHTML(p, i) {
    const tag = !p.disponible ? '<span class="card__tag card__tag--off">Sin stock</span>'
      : /navidad|fiestas/i.test(p.categoria) ? '<span class="card__tag card__tag--xmas">Navidad</span>'
      : p.destacado ? '<span class="card__tag">Favorito</span>' : "";
    const img = (src, n) => `<img src="${esc(src)}" alt="${esc(p.nombre)}${n ? ` (foto ${n})` : ""}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`;
    const media = p.fotos.length > 1
      ? `<div class="card__slides" data-slides>${p.fotos.map((f, n) => img(f, n + 1)).join("")}</div>
        <button type="button" class="card__nav card__nav--prev" data-slide="-1" aria-label="Foto anterior">‹</button>
        <button type="button" class="card__nav card__nav--next" data-slide="1" aria-label="Foto siguiente">›</button>
        <div class="card__dots" aria-hidden="true">${p.fotos.map((_, n) => `<i${n ? "" : ' class="on"'}></i>`).join("")}</div>`
      : p.fotos.length ? img(p.fotos[0]) : "";
    let actions;
    if (!p.disponible) {
      actions = `<a class="link" href="${waLink(`Hola! Me avisan cuando vuelva a estar disponible "${p.nombre}"?`)}" target="_blank" rel="noopener">Avisame cuando vuelva</a>`;
    } else if (!p.precio) {
      actions = `<a class="btn btn--line" href="${waLink(`Hola! Quiero cotizar "${p.nombre}".`)}" target="_blank" rel="noopener">Cotizar por WhatsApp</a>`;
    } else {
      actions = `<button type="button" class="btn btn--line" data-add="${esc(p.id)}">Agregar al pedido</button>
        <a class="link" href="${waLink(`Hola! Quiero encargar "${p.nombre}" (${fmt(p.precio)}).`)}" target="_blank" rel="noopener" aria-label="Pedir ${esc(p.nombre)} por WhatsApp">Pedir ya</a>`;
    }
    return `<article class="card${p.disponible ? "" : " is-off"}" style="animation-delay:${Math.min(i, 8) * 70}ms">
      <div class="card__media">${tag}${emblem}${media}</div>
      <div class="card__body">
        <span class="card__cat">${esc(p.categoria)}</span>
        <h3 class="card__title">${esc(p.nombre)}</h3>
        <p class="card__desc">${esc(p.descripcion)}</p>
        <div class="card__meta">
          <span class="card__price">${p.precio ? fmt(p.precio) : "A cotizar"}</span>
          <span class="card__portions">${esc(p.porciones)}</span>
        </div>
        <div class="card__actions">${actions}</div>
      </div>
    </article>`;
  }

  /* Buscador: cada palabra escrita tiene que ser el comienzo de alguna palabra del producto
     ("mac" → macarons, "tor cum" → torta de cumpleaños). Sin tildes ni mayúsculas. */
  let query = "";
  const words = (s) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9ñ]+/).filter(Boolean);
  const matches = (p) => {
    const terms = words(query); if (!terms.length) return true;
    const pool = words(`${p.nombre} ${p.categoria} ${p.descripcion}`);
    return terms.every((t) => pool.some((w) => w.startsWith(t)));
  };

  function renderGrid() {
    // buscando, se busca en toda la tienda (sin importar la categoría elegida)
    const list = products.filter((p) => (query ? true : activeCat === "Todo" || p.categoria === activeCat) && matches(p));
    const empty = query
      ? `<p class="shop__status">No encontramos “${esc(query)}”. <a href="${waLink(`Hola! Tienen ${query}?`)}" target="_blank" rel="noopener">Consultanos por WhatsApp</a>.</p>`
      : '<p class="shop__status">No hay productos en esta categoría por ahora.</p>';
    $("[data-grid]").innerHTML = list.map(cardHTML).join("") || empty;
  }

  const searchEl = $("[data-search]"), clearEl = $("[data-search-clear]");
  if (searchEl) {
    const run = () => {
      query = searchEl.value.trim();
      clearEl.hidden = !query;
      $("[data-filters]").classList.toggle("is-searching", !!query);
      renderGrid();
    };
    searchEl.addEventListener("input", run);
    clearEl.addEventListener("click", () => { searchEl.value = ""; run(); searchEl.focus(); });
  }

  $("[data-filters]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    activeCat = b.dataset.cat;
    if (searchEl?.value) { searchEl.value = ""; query = ""; clearEl.hidden = true; $("[data-filters]").classList.remove("is-searching"); }
    renderFilters(); renderGrid();
  });
  // galería de fotos deslizable: flechas y puntitos
  $("[data-grid]").addEventListener("click", (e) => {
    const nav = e.target.closest("[data-slide]"); if (!nav) return;
    const track = nav.parentElement.querySelector("[data-slides]");
    const n = Math.round(track.scrollLeft / track.clientWidth) + Number(nav.dataset.slide);
    const last = track.children.length - 1, to = n < 0 ? last : n > last ? 0 : n;
    track.scrollTo({ left: to * track.clientWidth, behavior: "smooth" });
    markDot(track, to);
  });
  const markDot = (track, n) => [...track.parentElement.querySelectorAll(".card__dots i")].forEach((d, i) => d.classList.toggle("on", i === n));
  $("[data-grid]").addEventListener("scroll", (e) => {
    const track = e.target; if (!track.matches?.("[data-slides]")) return;
    markDot(track, Math.round(track.scrollLeft / track.clientWidth));
  }, true);

  $("[data-grid]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]"); if (!b) return;
    addToBag(b.dataset.add);
  });

  /* ---------------- pedido ---------------- */
  const saveBag = () => { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); renderBag(); };

  function addToBag(id) {
    const p = products.find((x) => x.id === id); if (!p) return;
    const line = bag.find((l) => l.id === id);
    line ? line.qty++ : bag.push({ id, nombre: bagName(p), precio: p.precio, qty: 1 });
    saveBag();
    const c = $("[data-bag-count]"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
    toast(`Sumaste "${p.nombre}"`);
  }

  function renderBag() {
    const count = bag.reduce((a, l) => a + l.qty, 0);
    const total = bag.reduce((a, l) => a + l.qty * l.precio, 0);
    $("[data-bag-count]").textContent = count;
    $("[data-bag-items]").innerHTML = bag.map((l) => `<li class="bag__item">
      <strong>${esc(l.nombre)}</strong>
      <span class="qty"><button type="button" data-dec="${esc(l.id)}" aria-label="Quitar uno">−</button><span>${l.qty}</span><button type="button" data-inc="${esc(l.id)}" aria-label="Sumar uno">+</button></span>
      <small>${fmt(l.precio * l.qty)}</small>
    </li>`).join("");
    $("[data-bag-empty]").hidden = bag.length > 0;
    $("[data-bag-form]").hidden = bag.length === 0;
    $("[data-bag-total]").textContent = fmt(total) || "—";
  }

  $("[data-bag-items]").addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
    const id = (inc || dec)?.dataset[inc ? "inc" : "dec"]; if (!id) return;
    const line = bag.find((l) => l.id === id); if (!line) return;
    line.qty += inc ? 1 : -1;
    if (line.qty <= 0) bag = bag.filter((l) => l !== line);
    saveBag();
  });

  const bagEl = $("[data-bag]");
  let lastFocus;
  const openBag = () => { lastFocus = document.activeElement; bagEl.hidden = false; document.body.style.overflow = "hidden"; $(".bag__close").focus(); };
  const closeBag = () => { bagEl.hidden = true; document.body.style.overflow = ""; lastFocus?.focus(); };
  $$("[data-open-bag]").forEach((b) => b.addEventListener("click", openBag));
  $$("[data-close-bag]").forEach((b) => b.addEventListener("click", closeBag));
  $$("[data-go-shop]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    bagEl.hidden = true; document.body.style.overflow = "";
    const shop = $("#carta");
    setTimeout(() => {
      const from = scrollY;
      shop.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      history.replaceState(null, "", "#carta");
      // respaldo: si el navegador no animó el desplazamiento, saltar directo
      setTimeout(() => { if (Math.abs(scrollY - from) < 2) shop.scrollIntoView({ behavior: "instant" }); }, 450);
    }, 30);
  }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !bagEl.hidden) closeBag(); });

  $("[data-bag-form]").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const fecha = f.get("fecha") ? new Date(f.get("fecha") + "T12:00").toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" }) : "";
    const total = bag.reduce((a, l) => a + l.qty * l.precio, 0);
    const lines = [
      `Hola! Soy ${f.get("nombre")}. Quiero hacer este pedido:`,
      "",
      ...bag.map((l) => `• ${l.qty} × ${l.nombre} — ${fmt(l.precio * l.qty)}`),
      "",
      `Total estimado: ${fmt(total)}`,
      `Para el: ${fecha}`,
      `Entrega: ${f.get("entrega")}`,
      f.get("notas") ? `Notas: ${f.get("notas")}` : ""
    ].filter((l, i, a) => l !== "" || a[i - 1] !== "");
    window.open(waLink(lines.join("\n")), "_blank", "noopener");
  });

  /* ---------------- UI general ---------------- */
  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
    t.textContent = msg; t.classList.add("is-on");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("is-on"), 2200);
  }

  $$("[data-wa]").forEach((a) => { a.href = waLink(a.dataset.wa); a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-ig]").forEach((a) => { a.href = `https://instagram.com/${CFG.instagram}`; a.target = "_blank"; a.rel = "noopener"; });
  $("[data-year]").textContent = new Date().getFullYear();

  const minDate = new Date(Date.now() + CFG.leadDays * 864e5);
  $("[data-min-date]").min = minDate.toISOString().slice(0, 10);

  $("[data-address]").textContent = CFG.direccion;
  if (CFG.horarios) $("[data-hours]").textContent = CFG.horarios;
  else $("[data-hours]").parentElement.remove();
  $$("[data-maps]").forEach((a) => { a.href = CFG.mapsUrl; });
  const mapQuery = encodeURIComponent("a Flor de Cake, " + CFG.direccion.replace(/\s*\([^)]*\)/, ""));
  $$("[data-map-embed]").forEach((f) => { f.src = `https://maps.google.com/maps?q=${mapQuery}&z=16&hl=es&output=embed`; });

  const nav = $(".nav");
  addEventListener("scroll", () => nav.classList.toggle("is-scrolled", scrollY > 8), { passive: true });

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" })
    : null;
  function observeReveal() { $$(".reveal:not(.is-in)").forEach((el) => (io ? io.observe(el) : el.classList.add("is-in"))); }
  $$(".section-head, .casa__photos, .casa__text > p, .nosotros__text > p, .nosotros__photo, .pause__text, .visita__facts, .score, .feats li, .menu__col, .mapa").forEach((el) => el.classList.add("reveal"));
  observeReveal();

  /* ---------------- Mapa del trineo: del Polo Norte a Escobar, al ritmo del scroll ---------------- */
  function sleighMap() {
    const stops = [["navidad", "Carta a Papá Noel"], ["carta", "Tienda"], ["la-carta", "La carta"], ["casa", "La pastelería"], ["nosotros", "Quiénes somos"], ["resenas", "Reseñas"], ["visitanos", "Escobar"]]
      .map(([id, label]) => ({ el: document.getElementById(id), id, label })).filter((s) => s.el);
    if (!stops.length) return;
    const NS = "http://www.w3.org/2000/svg";
    const root = document.createElement("nav");
    root.className = "sleigh";
    root.setAttribute("aria-label", "Recorrido del trineo");
    root.innerHTML = `
      <svg class="sleigh__svg" aria-hidden="true">
        <defs><symbol id="sleigh-ico" viewBox="0 0 34 22">
          <path d="M1 18h23c4 0 6-2 7-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M7 18v-3.5M19 18v-3.5" stroke="currentColor" stroke-width="1.6"/>
          <path class="sleigh__body" d="M2 5c2.6 0 4 1.8 4 4.4V15h16.5l3.6-7h-6.6l-2.2 3.2H10.4V7.6C10.4 4.8 8 3 5.2 3 3.8 3 2.6 3.6 2 5z"/>
          <circle class="sleigh__gift" cx="16" cy="6" r="3.4"/>
        </symbol></defs>
        <path class="sleigh__route"/><path class="sleigh__trail"/>
        <g class="sleigh__marks"></g>
        <g class="sleigh__ride"><use href="#sleigh-ico" width="46" height="30" x="-23" y="-21"/></g>
      </svg>
      <span class="sleigh__end sleigh__end--from">Polo Norte</span>
      <span class="sleigh__end sleigh__end--to">Escobar</span>
      <ol class="sleigh__stops"></ol>`;
    document.body.appendChild(root);
    const svg = root.querySelector("svg"), route = root.querySelector(".sleigh__route"), trail = root.querySelector(".sleigh__trail");
    const marks = root.querySelector(".sleigh__marks"), ride = root.querySelector(".sleigh__ride"), list = root.querySelector(".sleigh__stops");
    list.innerHTML = stops.map((s) => `<li><a href="#${s.id}"><span>${esc(s.label)}</span></a></li>`).join("");
    const links = $$("a", list);
    const nav = $(".nav");
    const vertical = matchMedia("(min-width: 1360px)");
    let len = 0, at = [];

    function layout() {
      const v = vertical.matches;
      root.classList.toggle("sleigh--v", v);
      root.style.top = v ? "" : (nav ? nav.offsetHeight : 68) + "px";
      const w = root.clientWidth, h = root.clientHeight;
      svg.setAttribute("width", w); svg.setAttribute("height", h);
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      // camino ondulado, como una ruta dibujada a mano
      const pad = v ? 16 : 18, span = (v ? h : w) - pad * 2, amp = v ? 7 : 3.5, mid = (v ? w : h) / 2 + (v ? 0 : 2);
      let d = "";
      for (let i = 0; i <= 120; i++) {
        const t = i / 120, a = pad + t * span, b = mid + Math.sin(t * Math.PI * 6) * amp;
        d += (i ? "L" : "M") + (v ? `${b.toFixed(1)},${a.toFixed(1)}` : `${a.toFixed(1)},${b.toFixed(1)}`);
      }
      route.setAttribute("d", d); trail.setAttribute("d", d);
      len = route.getTotalLength();
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      at = stops.map((s) => Math.min(1, Math.max(0, (s.el.getBoundingClientRect().top + scrollY - 80) / max)));
      marks.innerHTML = "";
      at.forEach((p, i) => {
        const pt = route.getPointAtLength(p * len);
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", pt.x); c.setAttribute("cy", pt.y); c.setAttribute("r", i === at.length - 1 ? 4.5 : 3);
        marks.appendChild(c);
        Object.assign(links[i].style, { left: pt.x + "px", top: pt.y + "px" });
      });
      update();
    }
    function update() {
      if (!len) return;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const p = Math.min(1, Math.max(0, scrollY / max));
      const pt = route.getPointAtLength(p * len), ahead = route.getPointAtLength(Math.min(len, p * len + 4));
      const tilt = vertical.matches ? (ahead.x - pt.x) * 6 : Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 57.3;
      ride.setAttribute("transform", `translate(${pt.x.toFixed(1)},${pt.y.toFixed(1)}) rotate(${tilt.toFixed(1)})`);
      trail.style.strokeDasharray = `${(p * len).toFixed(1)} ${len.toFixed(1)}`;
      let cur = -1;
      at.forEach((s, i) => { if (p >= s - 0.002) cur = i; });
      marks.querySelectorAll("circle").forEach((c, i) => c.classList.toggle("is-past", i <= cur));
      links.forEach((a, i) => a.classList.toggle("is-here", i === cur));
    }
    let raf = 0;
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); }, { passive: true });
    addEventListener("resize", layout);
    vertical.addEventListener?.("change", layout);
    if ("ResizeObserver" in window) new ResizeObserver(() => layout()).observe(document.body);
    layout();
  }

  /* ---------------- Trineo grande: cruza cada sección con algo distinto en el trineo ---------------- */
  function flybys() {
    // lo que lleva Papá Noel en cada parada (dibujado alrededor de 0,0, ~20px)
    const cargo = {
      hero: '<path d="M0-11l3 7 7.5.6-5.7 4.9 1.8 7.4L0 5 -6.4 8.9l1.8-7.4-5.7-4.9 7.5-.6z" fill="#f2d27a"/>',
      intro: '<rect x="-9" y="-6" width="18" height="15" rx="1.5" fill="var(--red)"/><rect x="-1.6" y="-6" width="3.2" height="15" fill="#fff"/><path d="M0-6c-3-6-9-5-7-1 1 2 5 1 7 1 2 0 6 1 7-1 2-4-4-5-7 1z" fill="none" stroke="#fff" stroke-width="1.6"/>',
      navidad: '<rect x="-10" y="-7" width="20" height="14" rx="1.5" fill="#fff" stroke="var(--red)" stroke-width="1.4"/><path d="M-10-7L0 1l10-8" fill="none" stroke="var(--red)" stroke-width="1.4"/><circle cx="0" cy="1" r="2.2" fill="var(--red)"/>',
      carta: '<rect x="-10" y="0" width="20" height="8" rx="1" fill="#f6e3c8"/><rect x="-7" y="-7" width="14" height="7" rx="1" fill="#fff"/><path d="M-10 3h20M-7-4h14" stroke="var(--red)" stroke-width="1.2"/><path d="M0-7v-5" stroke="#fff" stroke-width="1.4"/><circle cx="0" cy="-13" r="1.6" fill="#f2b23a"/>',
      nosotros: '<rect x="-9" y="-4" width="18" height="13" rx="1" fill="var(--sage)"/><rect x="-10.5" y="-8" width="21" height="5" rx="1" fill="var(--sage)"/><path d="M0-8v17M-10.5-5.5h21" stroke="var(--red)" stroke-width="2.4"/>',
      "la-carta": '<path d="M-8-5h13v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z" fill="#fff"/><path d="M5-2h2.5a2.6 2.6 0 0 1 0 5.2H5" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M-4-8c-2-3 2-4 0-7M1-8c-2-3 2-4 0-7" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>',
      encargos: '<rect x="-9" y="-4" width="18" height="13" rx="1" fill="var(--sage)"/><rect x="-10.5" y="-8" width="21" height="5" rx="1" fill="var(--sage)"/><path d="M0-8v17M-10.5-5.5h21" stroke="var(--red)" stroke-width="2.4"/><path d="M0-8c-4-6-9-3-5 0M0-8c4-6 9-3 5 0" fill="none" stroke="var(--red)" stroke-width="1.6"/>',
      casa: '<g fill="#fff">' + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6" rx="3.6" ry="6" transform="rotate(${a})"/>`).join("") + '</g><circle r="3" fill="#f2d27a"/>',
      resenas: '<path d="M0-11l3 7 7.5.6-5.7 4.9 1.8 7.4L0 5 -6.4 8.9l1.8-7.4-5.7-4.9 7.5-.6z" fill="#fbbc05"/>',
      visitanos: '<path d="M0 11S-8 2-8-3a8 8 0 0 1 16 0c0 5-8 14-8 14z" fill="var(--red)"/><circle cx="0" cy="-3" r="3" fill="#fff"/>'
    };
    const reindeer = (x, y, lead) => `
      <g transform="translate(${x} ${y})">
        <ellipse cx="0" cy="0" rx="15" ry="6.8"/>
        <path d="M9-3 17-14l5 2-6 13z"/>
        <ellipse cx="22.5" cy="-14" rx="6.2" ry="3.6" transform="rotate(-12 22.5 -14)"/>
        <path d="M17-17l-4-3" class="fb__line"/>
        <path d="M19-17l-3-9m1.2 3.6-4.6-2.2M23-17l1.4-9m-.6 3.4 3.6-2.8" class="fb__antler"/>
        <path d="M10 3l9 6 4-.5M7 5l6 9M-11 3l-10 5-3-1.5M-8 5l-8 9.5M-15-2l-4-3" class="fb__leg"/>
        ${lead ? '<circle cx="28.6" cy="-15" r="2.3" fill="var(--red)" class="fb__nose"/>' : ""}
      </g>`;
    const sleighSVG = (item) => `
      <svg viewBox="-46 -46 296 76" aria-hidden="true">
        <path d="M14-9C55-12 80-2 112-3M118-3c22-3 40-9 54-10" class="fb__rein"/>
        ${reindeer(112, 0, false)}${reindeer(178, -9, true)}
        <path d="M-40 16H22c9 0 13-5 13-11" class="fb__runner"/>
        <path d="M-26 16v-7M10 16v-7" class="fb__runner"/>
        <g transform="translate(-20 -16)">${item}</g>
        <ellipse cx="4" cy="-9" rx="9" ry="9.5" fill="var(--red)"/>
        <circle cx="7" cy="-22" r="4.6" fill="#f3d3bd"/>
        <path d="M2-24c1-6 9-8 14-3l4 6" fill="var(--red)"/><circle cx="20.5" cy="-20" r="2.2" fill="#fff"/>
        <path d="M1.5-25.5h12" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M3-20c1 6 4 9 7 8 2-1 4-4 4-8" fill="#fff"/>
        <path d="M-41-13c5-2 10 2 10 8V10h50c7 0 11-6 13-15H20l-4 6h-37v-5c0-9-8-14-20-9z" fill="var(--red)"/>
        <path d="M-31 10h50" stroke="#f2d27a" stroke-width="1.4"/>
      </svg>`;
    const sections = $$("main > section, body > section").filter((s) => !s.closest("footer") && !s.classList.contains("hero"));
    const items = [];
    sections.forEach((sec, i) => {
      const key = sec.id || (sec.classList.contains("hero") ? "hero" : "");
      const fb = document.createElement("div");
      fb.className = "flyby" + (i % 2 ? " flyby--rtl" : "");
      fb.innerHTML = `<div class="flyby__ride">${sleighSVG(cargo[key] || cargo.encargos)}</div>`;
      // color según el fondo de la sección
      const bg = getComputedStyle(sec).backgroundColor.match(/[\d.]+/g) || [255, 255, 255, 0];
      const lum = (0.299 * bg[0] + 0.587 * bg[1] + 0.114 * bg[2]) / 255;
      if (sec.classList.contains("hero") || (bg[3] !== "0" && lum < 0.5)) fb.classList.add("flyby--light");
      if (getComputedStyle(sec).position === "static") sec.style.position = "relative";
      sec.prepend(fb);
      items.push({ sec, fb, ride: fb.firstElementChild, rtl: i % 2 === 1, on: false });
    });
    const io = "IntersectionObserver" in window && new IntersectionObserver((es) => es.forEach((e) => {
      const it = items.find((x) => x.sec === e.target); if (it) it.on = e.isIntersecting; req();
    }));
    items.forEach((it) => (io ? io.observe(it.sec) : (it.on = true)));
    function frame() {
      const vh = innerHeight;
      items.forEach((it) => {
        if (!it.on) return;
        const r = it.sec.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + Math.min(r.height, vh * 1.2))));
        const w = it.fb.clientWidth, sw = it.ride.offsetWidth;
        const x = -sw + p * (w + sw);
        const y = -Math.sin(p * Math.PI) * 34 + Math.sin(p * Math.PI * 4) * 6;
        const tilt = Math.cos(p * Math.PI) * -7;
        it.ride.style.transform = `translate3d(${(it.rtl ? w - sw - x : x).toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(it.rtl ? -tilt : tilt).toFixed(2)}deg)`;
      });
    }
    let raf = 0;
    const req = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); };
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    setTimeout(frame, 60);
  }

  /* ---------------- Navidad ---------------- */
  (function navidad() {
    const xmas = $("[data-xmas]");
    if (!CFG.navidad) { xmas?.remove(); return; }
    document.body.classList.add("navidad");
    $("[data-hero-eyebrow]").textContent = "Navidad en A Flor de Cake";
    const title = $(".hero__title");
    if (title) title.innerHTML = '<span class="sr-only">A Flor de Cake, pastelería y café en Belén de Escobar: </span>Temporada<br><em>navideña</em>.';
    flybys();
    $("[data-xmas-year]").textContent = new Date().getFullYear();

    // carta a Papá Noel → WhatsApp
    const ideas = $("[data-letter-ideas]");
    ideas.innerHTML = (CFG.navidadIdeas || []).map((t, i) =>
      `<label class="chip"><input type="checkbox" name="idea" value="${esc(t)}"><span>${esc(t)}</span></label>`).join("");
    // escenario: la carta se dobla, entra al sobre, se cierra con lacre y sale volando
    const form = $("[data-letter]");
    const stage = document.createElement("div");
    stage.className = "letter-stage";
    form.parentNode.insertBefore(stage, form);
    stage.appendChild(form);
    stage.insertAdjacentHTML("beforeend", `
      <div class="env" aria-hidden="true">
        <div class="env__back"></div>
        <div class="env__paper"><em>Querido Papá Noel:</em></div>
        <div class="env__front"><span class="env__to">Para: <strong>Papá Noel</strong><br>Polo Norte</span></div>
        <div class="env__flap"></div>
        <span class="env__seal"><img src="assets/img/emblema-blanco.png" alt=""></span>
      </div>
      <div class="letter-done" role="status" aria-live="polite" hidden>
        <p class="letter-done__title">¡Carta en camino!</p>
        <p>Papá Noel ya la tiene. Seguimos por WhatsApp para coordinar tu pedido.</p>
        <a class="btn btn--red" data-letter-link target="_blank" rel="noopener">Abrir WhatsApp</a>
        <button type="button" class="letter-done__again" data-letter-again>Escribir otra carta</button>
      </div>`);
    const done = $(".letter-done", stage);
    $("[data-letter-again]", stage).addEventListener("click", () => {
      stage.classList.remove("is-sending", "is-sent");
      done.hidden = true;
      form.reset();
      form.querySelector("textarea").focus();
    });
    const sendLetter = (url) => {
      $("[data-letter-link]", stage).href = url;
      const finish = () => { stage.classList.add("is-sent"); done.hidden = false; };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.open(url, "_blank", "noopener"); finish(); return;
      }
      stage.classList.add("is-sending");
      setTimeout(() => { const w = window.open(url, "_blank"); if (w) w.opener = null; }, 2500);
      setTimeout(finish, 3000);
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      const wish = f.getAll("idea");
      const fecha = f.get("fecha") ? new Date(f.get("fecha") + "T12:00").toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" }) : "";
      const text = [
        "Querido Papá Noel:",
        f.get("mensaje") ? f.get("mensaje").trim() : "",
        wish.length ? `\nY si te sobra lugar en el trineo: ${wish.join(", ")}.` : "",
        fecha ? `Lo necesito para el ${fecha}.` : "",
        `\nFirma: ${f.get("firma")}`,
        "\n(Carta enviada desde la web de A Flor de Cake)"
      ].filter(Boolean).join("\n");
      sendLetter(waLink(text));
    });

    // nieve en el hero
    const canvas = $("[data-snow]");
    if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, flakes = [], running = true, raf;
    const rand = (a, b) => a + Math.random() * (b - a);
    function make(top) {
      const z = Math.random();               // profundidad: 0 lejos, 1 cerca
      return {
        x: rand(0, W), y: top ? rand(-H, 0) : rand(0, H),
        r: 0.6 + z * z * 3.2, z,
        vy: 0.25 + z * 0.9, sway: rand(0.4, 1.4), phase: rand(0, Math.PI * 2),
        a: 0.35 + z * 0.55
      };
    }
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(170, Math.round((W * H) / 8500));
      flakes = Array.from({ length: n }, () => make(false));
    }
    let t = 0;
    function frame() {
      t += 0.01;
      ctx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.vy;
        f.x += Math.sin(t * f.sway + f.phase) * (0.25 + f.z * 0.5) + 0.12;
        if (f.y - f.r > H) Object.assign(f, make(true), { y: -f.r });
        if (f.x > W + 5) f.x = -5;
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${f.a})`;
        if (f.r > 2.6) { ctx.shadowColor = "rgba(255,255,255,.6)"; ctx.shadowBlur = 6; } else ctx.shadowBlur = 0;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (running) raf = requestAnimationFrame(frame);
    }
    resize(); frame();
    addEventListener("resize", resize);
    new IntersectionObserver(([en]) => {
      const vis = en.isIntersecting;
      if (vis && !running) { running = true; frame(); }
      if (!vis) { running = false; cancelAnimationFrame(raf); }
    }).observe(canvas);
  })();

  /* ---------------- cómo llegar (hero) ---------------- */
  (function route() {
    const parts = CFG.direccion.match(/^(.*?)\s*\(([^)]*)\)\s*,?\s*(.*)$/);
    if (parts) {
      $("[data-route-street]").textContent = parts[1].replace(/,\s*/, " · ");
      $("[data-route-hint]").textContent = [parts[2].charAt(0).toUpperCase() + parts[2].slice(1), parts[3]].filter(Boolean).join(" · ");
    }
  })();

  /* ---------------- reloj de horarios ---------------- */
  (function clock() {
    const el = $("[data-clock]");
    if (!el || !CFG.hours) return;
    const DAYS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];
    const NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    const INITIAL = ["D", "L", "M", "M", "J", "V", "S"];
    const tz = CFG.timezone || "America/Argentina/Buenos_Aires";
    const CX = 100, CY = 100;
    const polar = (r, h) => { const a = (h / 24) * 2 * Math.PI - Math.PI / 2; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
    const fmtH = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return mm ? `${hh}:${String(mm).padStart(2, "0")}` : `${hh}`; };

    // marcas: 24 horas, mayores cada 6
    $("[data-clock-ticks]").innerHTML = Array.from({ length: 24 }, (_, h) => {
      const major = h % 6 === 0;
      const [x1, y1] = polar(major ? 74 : 79, h), [x2, y2] = polar(84, h);
      const label = major ? (() => { const [lx, ly] = polar(63, h); return `<text x="${lx}" y="${ly}">${h}</text>`; })() : "";
      return `<line class="${major ? "major" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>${label}`;
    }).join("");

    // semana: lunes primero
    const order = [1, 2, 3, 4, 5, 6, 0];
    const week = $("[data-clock-week]");
    week.innerHTML = order.map((d) => `<li data-d="${d}" class="${CFG.hours[DAYS[d]] ? "" : "is-closed"}" title="${NAMES[d]}${CFG.hours[DAYS[d]] ? ` · ${fmtH(CFG.hours[DAYS[d]][0])} a ${fmtH(CFG.hours[DAYS[d]][1])} h` : " · cerrado"}">${INITIAL[d]}</li>`).join("");

    function nowInTz() {
      const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date()).map((p) => [p.type, p.value]));
      const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
      return { day, h: Number(parts.hour) + Number(parts.minute) / 60, hh: parts.hour.padStart(2, "0"), mm: parts.minute.padStart(2, "0") };
    }

    function nextOpening(day, h) {
      for (let i = 0; i < 8; i++) {
        const d = (day + i) % 7, r = CFG.hours[DAYS[d]];
        if (!r) continue;
        if (i === 0 && h >= r[0]) continue;
        const when = i === 0 ? "hoy" : i === 1 ? "mañana" : `el ${NAMES[d].toLowerCase()}`;
        return `Abre ${when} a las ${fmtH(r[0])} h`;
      }
      return "";
    }

    let first = true;
    function tick() {
      const { day, h, hh, mm } = nowInTz();
      const range = CFG.hours[DAYS[day]];
      const open = !!range && h >= range[0] && h < range[1];

      $("[data-clock-day]").textContent = NAMES[day];
      $("[data-clock-time]").textContent = `${hh}:${mm}`;
      $("[data-clock-state]").textContent = open ? "Abierto ahora" : "Cerrado ahora";
      const left = range ? Math.round((range[1] - h) * 60) : 0;
      $("[data-clock-next]").textContent = open
        ? (left <= 60 ? `Cierra en ${left} min · últimos pedidos` : `Hoy hasta las ${fmtH(range[1])} h`)
        : nextOpening(day, h);
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-soon", open && left <= 60);

      // arco del horario de hoy (si hoy cierra, muestra el del próximo día abierto, tenue)
      let arcRange = range, dim = false;
      if (!range) { for (let i = 1; i < 7; i++) { const r = CFG.hours[DAYS[(day + i) % 7]]; if (r) { arcRange = r; dim = true; break; } } }
      if (arcRange) {
        const [a0, a1] = arcRange, r = 88;
        const [x0, y0] = polar(r, a0), [x1, y1] = polar(r, a1);
        const large = (a1 - a0) / 24 > 0.5 ? 1 : 0;
        $("[data-clock-arc]").setAttribute("d", `M${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1}`);
        $("[data-clock-arc]").classList.toggle("is-dim", dim);
      }

      // aguja (24 h, mediodía abajo)
      const hand = $("[data-clock-hand]");
      hand.style.transform = `rotate(${(h / 24) * 360}deg)`;
      if (first) { hand.classList.add("is-ready"); first = false; }

      $$("li", week).forEach((li) => li.classList.toggle("is-today", Number(li.dataset.d) === day));
    }
    tick();
    setInterval(tick, 30000);
  })();

  /* ---------------- reseñas de Google ---------------- */
  const G = CFG.google || {};
  const reviewsAll = G.placeId ? `https://search.google.com/local/reviews?placeid=${G.placeId}` : CFG.mapsUrl;
  const reviewsWrite = G.placeId ? `https://search.google.com/local/writereview?placeid=${G.placeId}` : CFG.mapsUrl;
  $$("[data-reviews-all]").forEach((a) => (a.href = reviewsAll));
  $$("[data-reviews-write]").forEach((a) => (a.href = reviewsWrite));

  const starsPct = (n) => `${Math.max(0, Math.min(5, Number(n) || 0)) / 5 * 100}%`;

  function renderScore(rating, count) {
    if (!rating) return;
    $("[data-score]").hidden = false;
    $("[data-score-n]").textContent = Number(rating).toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    $("[data-score-stars]").style.setProperty("--pct", starsPct(rating));
    $("[data-score-count]").textContent = count ? `${Number(count).toLocaleString("es-AR")} opiniones en Google` : "en Google";
  }

  function renderReviews(list, source) {
    const items = list.filter((r) => r.texto && Number(r.estrellas || 5) >= 4).slice(0, 9);
    $("[data-reviews]").innerHTML = items.map((r) => `<li class="review">
      <span class="stars" style="--pct:${starsPct(r.estrellas || 5)}" role="img" aria-label="${esc(r.estrellas || 5)} de 5 estrellas"></span>
      <p class="review__text">${esc(r.texto)}</p>
      <p class="review__who">${r.foto ? `<img src="${esc(r.foto)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}<span><strong>${esc(r.autor)}</strong>${r.fecha ? ` · ${esc(r.fecha)}` : ""}</span></p>
    </li>`).join("");
    if (items.length && source) {
      const p = document.createElement("p"); p.className = "resenas__src"; p.textContent = source;
      $("[data-reviews]").after(p);
    }
  }

  function loadMapsScript(key) {
    return new Promise((ok, fail) => {
      window.__afdcMaps = ok;
      const s = document.createElement("script");
      s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&language=es&loading=async&callback=__afdcMaps`;
      s.async = true; s.onerror = fail; document.head.append(s);
    });
  }

  async function initReviews() {
    renderScore(G.rating, G.reviewsCount);
    if (G.apiKey && G.placeId) {
      try {
        await loadMapsScript(G.apiKey);
        const { Place } = await google.maps.importLibrary("places");
        const place = new Place({ id: G.placeId, requestedLanguage: "es" });
        await place.fetchFields({ fields: ["rating", "userRatingCount", "reviews"] });
        renderScore(place.rating, place.userRatingCount);
        renderReviews((place.reviews || []).map((r) => ({
          autor: r.authorAttribution?.displayName || "Cliente de Google",
          foto: r.authorAttribution?.photoURI || "",
          texto: r.text || "",
          estrellas: r.rating,
          fecha: r.relativePublishTimeDescription || ""
        })), "Reseñas de Google");
        return;
      } catch (err) { console.warn("No se pudieron cargar las reseñas de Google:", err); }
    }
    if (CFG.sheetId && CFG.reviewsTab) {
      try {
        const rows = (await loadSheet(CFG.reviewsTab)).filter((r) => pick(r, "texto", "resena", "comentario") && pick(r, "autor", "nombre"));
        if (rows.length) renderReviews(rows.map((r) => ({ autor: pick(r, "autor", "nombre"), texto: pick(r, "texto", "resena", "comentario"), estrellas: pick(r, "estrellas", "puntaje") || 5, fecha: pick(r, "fecha") })), "Reseñas publicadas en Google");
      } catch (err) { console.warn("Sin pestaña de reseñas:", err); }
    }
  }
  initReviews();

  /* ---------------- La carta: pestañas ---------------- */
  const lcTabs = $("[data-lacarta-tabs]");
  if (lcTabs) {
    const tabs = $$("[role=tab]", lcTabs);
    const select = (t) => tabs.forEach((b) => {
      const on = b === t;
      b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1;
      document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
    });
    lcTabs.addEventListener("click", (e) => { const b = e.target.closest("[role=tab]"); if (b) select(b); });
    lcTabs.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(document.activeElement); if (i < 0) return;
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
      const t = tabs[(i + d + tabs.length) % tabs.length]; select(t); t.focus(); e.preventDefault();
    });
  }

  /* ---------------- carga de datos ---------------- */
  async function init() {
    renderBag();
    let rawP = window.AFDC_SAMPLE;
    const status = $("[data-status]");
    if (CFG.sheetId) {
      try {
        const rows = (await loadSheet(CFG.sheetTab, true)).filter((r) => pick(r, "nombre", "producto", "titulo"));
        if (!rows.length) throw new Error("Planilla vacía");
        rawP = rows;
      } catch (err) {
        // si Google falla, queda la carta guardada en config.js
        console.warn("No se pudo leer la planilla, uso la carta guardada:", err);
        if (!rawP?.length) {
        status.hidden = false;
        status.innerHTML = `No pudimos cargar la tienda actualizada. <a href="${waLink("Hola! Me pasan la carta?")}" target="_blank" rel="noopener">Pedila por WhatsApp</a>.`;
        }
      }
    }
    products = rawP.map((r, i) => normProduct(Object.fromEntries(Object.entries(r).map(([k, v]) => [keyOf(k), v])), i))
      .filter((p) => p.nombre)
      .sort((a, b) => (b.disponible - a.disponible) || (b.destacado - a.destacado) || (a.orden - b.orden));
    // limpia del pedido productos que ya no existen y actualiza precios
    bag = bag.filter((l) => products.some((p) => p.id === l.id)).map((l) => ({ ...l, precio: products.find((p) => p.id === l.id).precio }));
    saveBag();
    renderFilters(); renderGrid();
  }
  init();
})();
