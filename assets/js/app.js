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
  const no = (v) => /^(no|n|0|false|agotado)$/i.test(String(v ?? "").trim());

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

  async function loadSheet(tab) {
    const url = `https://docs.google.com/spreadsheets/d/${CFG.sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (text.trim().startsWith("<")) throw new Error("La planilla no es pública");
    return parseCSV(text);
  }

  /* Normaliza una fila de la planilla (acepta variantes de nombres de columna) */
  const pick = (o, ...names) => { for (const n of names) if (o[n] !== undefined && o[n] !== "") return o[n]; return ""; };
  const normProduct = (r, i) => ({
    id: keyOf(pick(r, "nombre", "producto", "titulo")) || "p" + i,
    nombre: pick(r, "nombre", "producto", "titulo"),
    categoria: pick(r, "categoria", "categorias", "tipo") || "Otros",
    descripcion: pick(r, "descripcion", "detalle"),
    precio: toNumber(pick(r, "precio", "valor")),
    porciones: pick(r, "porciones", "tamano", "medida"),
    foto: photoUrl(pick(r, "foto", "imagen", "fotos", "image")),
    destacado: yes(pick(r, "destacado", "nuevo")),
    disponible: !no(pick(r, "disponible", "stock")),
    orden: Number(pick(r, "orden")) || 999
  });
  const normWorkshop = (r) => ({
    nombre: pick(r, "nombre", "workshop", "titulo"),
    fecha: pick(r, "fecha", "cuando"),
    descripcion: pick(r, "descripcion", "detalle"),
    precio: toNumber(pick(r, "precio", "valor")),
    cupos: pick(r, "cupos", "lugares"),
    estado: (pick(r, "estado") || "abierto").toLowerCase()
  });

  /* ---------------- estado ---------------- */
  let products = [];
  let activeCat = "Todo";
  let bag = JSON.parse(localStorage.getItem(BAG_KEY) || "[]");

  /* ---------------- tienda ---------------- */
  const emblem = '<svg aria-hidden="true"><use href="#emblem"/></svg>';

  function renderFilters() {
    const cats = ["Todo", ...new Set(products.map((p) => p.categoria))];
    $("[data-filters]").innerHTML = cats.map((c) =>
      `<button type="button" role="tab" aria-selected="${c === activeCat}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  }

  function cardHTML(p, i) {
    const tag = !p.disponible ? '<span class="card__tag card__tag--off">Sin stock</span>'
      : p.destacado ? '<span class="card__tag">De estación</span>' : "";
    const media = p.foto
      ? `<img src="${esc(p.foto)}" alt="${esc(p.nombre)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`
      : "";
    let actions;
    if (!p.disponible) {
      actions = `<a class="btn btn--line" href="${waLink(`Hola! Me avisan cuando vuelva a estar disponible "${p.nombre}"?`)}" target="_blank" rel="noopener">Avisame</a>`;
    } else if (!p.precio) {
      actions = `<a class="btn btn--solid" href="${waLink(`Hola! Quiero cotizar "${p.nombre}".`)}" target="_blank" rel="noopener">Cotizar</a>`;
    } else {
      actions = `<button type="button" class="btn btn--solid" data-add="${esc(p.id)}">Agregar</button>
        <a class="btn btn--line" href="${waLink(`Hola! Quiero encargar "${p.nombre}" (${fmt(p.precio)}).`)}" target="_blank" rel="noopener" aria-label="Pedir ${esc(p.nombre)} por WhatsApp">Pedir</a>`;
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

  function renderGrid() {
    const list = products.filter((p) => activeCat === "Todo" || p.categoria === activeCat);
    $("[data-grid]").innerHTML = list.map(cardHTML).join("") || '<p class="shop__status">No hay productos en esta categoría por ahora.</p>';
  }

  $("[data-filters]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]"); if (!b) return;
    activeCat = b.dataset.cat; renderFilters(); renderGrid();
  });
  $("[data-grid]").addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]"); if (!b) return;
    addToBag(b.dataset.add);
  });

  /* ---------------- workshops ---------------- */
  function renderWorkshops(list) {
    $("[data-workshops]").innerHTML = list.filter((w) => w.nombre).map((w) => {
      const closed = /cerrad|complet|agotad/.test(w.estado);
      const wait = /espera/.test(w.estado);
      const label = closed ? "Lista de espera" : wait ? "Anotarme" : "Reservar lugar";
      const msg = closed || wait
        ? `Hola! Quiero anotarme en la lista de espera del workshop "${w.nombre}".`
        : `Hola! Quiero reservar un lugar en el workshop "${w.nombre}" (${w.fecha}).`;
      return `<li class="ws reveal">
        <span class="ws__date">${esc(w.fecha)}</span>
        <h3 class="ws__title">${esc(w.nombre)}</h3>
        <p class="ws__desc">${esc(w.descripcion)}</p>
        <div class="ws__side">
          ${w.precio ? `<span class="ws__price">${fmt(w.precio)}</span>` : ""}
          ${w.cupos && !closed ? `<span class="ws__seats">${esc(w.cupos)} lugares</span>` : closed ? '<span class="ws__seats">Completo</span>' : ""}
          <a class="btn" href="${waLink(msg)}" target="_blank" rel="noopener">${label}</a>
        </div>
      </li>`;
    }).join("");
    observeReveal();
  }

  /* ---------------- pedido ---------------- */
  const saveBag = () => { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); renderBag(); };

  function addToBag(id) {
    const p = products.find((x) => x.id === id); if (!p) return;
    const line = bag.find((l) => l.id === id);
    line ? line.qty++ : bag.push({ id, nombre: p.nombre, precio: p.precio, qty: 1 });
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
  $("[data-lead]").textContent = CFG.leadDays;

  const minDate = new Date(Date.now() + CFG.leadDays * 864e5);
  $("[data-min-date]").min = minDate.toISOString().slice(0, 10);

  /* Fotos locales opcionales (hero, atelier): se muestran sólo si existen */
  $$("[data-photo]").forEach((box) => {
    const img = new Image();
    img.onload = () => { img.alt = ""; box.append(img); box.querySelector("svg")?.remove(); };
    img.src = box.dataset.photo;
  });

  const nav = $(".nav");
  addEventListener("scroll", () => nav.classList.toggle("is-scrolled", scrollY > 8), { passive: true });

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" })
    : null;
  function observeReveal() { $$(".reveal:not(.is-in)").forEach((el) => (io ? io.observe(el) : el.classList.add("is-in"))); }
  $$(".section-head, .steps__list li, .atelier__text, .atelier__media, .workshops__intro").forEach((el) => el.classList.add("reveal"));
  observeReveal();

  /* ---------------- carga de datos ---------------- */
  async function init() {
    renderBag();
    let rawP = window.AFDC_SAMPLE.productos, rawW = window.AFDC_SAMPLE.workshops;
    const status = $("[data-status]");
    if (CFG.sheetId) {
      try {
        const [p, w] = await Promise.allSettled([loadSheet(CFG.sheets.productos), loadSheet(CFG.sheets.workshops)]);
        if (p.status === "fulfilled" && p.value.length) rawP = p.value; else throw p.reason || new Error("Planilla vacía");
        rawW = w.status === "fulfilled" ? w.value : [];
      } catch (err) {
        console.warn("No se pudo leer la planilla:", err);
        status.hidden = false;
        status.innerHTML = `No pudimos cargar el catálogo actualizado. <a href="${waLink("Hola! Me pasan el catálogo?")}" target="_blank" rel="noopener">Pedilo por WhatsApp</a>.`;
      }
    }
    products = rawP.map((r, i) => (r.id ? r : normProduct(Object.fromEntries(Object.entries(r).map(([k, v]) => [keyOf(k), v])), i)))
      .filter((p) => p.nombre)
      .sort((a, b) => (b.disponible - a.disponible) || (b.destacado - a.destacado) || (a.orden - b.orden));
    // limpia del pedido productos que ya no existen y actualiza precios
    bag = bag.filter((l) => products.some((p) => p.id === l.id)).map((l) => ({ ...l, precio: products.find((p) => p.id === l.id).precio }));
    saveBag();
    renderFilters(); renderGrid();
    renderWorkshops(rawW.map((r) => normWorkshop(Object.fromEntries(Object.entries(r).map(([k, v]) => [keyOf(k), v])))));
  }
  init();
})();
