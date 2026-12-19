/* FerreStock · Inventario y ventas para ferreterías: búsqueda instantánea, precios por mayor y menor */
function catalog() {
  const out = [], add = (em, name, med, brand, price, unit, loc, prov) => out.push({ em, name, med, brand, price, unit, loc, prov });
  [["1/2\"", 22], ["3/4\"", 29], ["1\"", 41]].forEach(([m, p]) => { add("🟦", "Tubo PVC presión", m, "Plastiforte", p, "barra 6 m", "A-1", "Plastiforte"); add("🟦", "Codo PVC 90°", m, "Plastiforte", +(p / 7).toFixed(1), "u.", "A-2", "Plastiforte"); add("🟦", "Tee PVC", m, "Plastiforte", +(p / 6).toFixed(1), "u.", "A-2", "Plastiforte"); add("🚰", "Llave de paso", m, "FV", p * 2, "u.", "A-3", "Sanitarios Andes"); });
  add("🧴", "Pegamento PVC", "250 ml", "Tangit", 38, "u.", "A-4", "Plastiforte");
  add("🧴", "Cinta teflón", "12 mm", "Tigre", 4, "rollo", "A-4", "Sanitarios Andes");
  [["1\"", 8], ["1 1/2\"", 8], ["2\"", 7.5], ["2 1/2\"", 7.5], ["3\"", 7], ["4\"", 7]].forEach(([m, p]) => add("📌", "Clavo de acero", m, "Inchalam", p, "kg", "B-1", "Aceros del Sur"));
  [["6 x 1\"", .4], ["8 x 1 1/2\"", .5], ["10 x 2\"", .7], ["12 x 3\"", 1.1]].forEach(([m, p]) => { add("🔩", "Tornillo para madera", m, "Fischer", p, "u.", "B-2", "Fijaciones SRL"); add("🔩", "Tarugo plástico", m.split(" x ")[0] + " mm", "Fischer", p / 2, "u.", "B-3", "Fijaciones SRL"); });
  [["1/4\"", 1.5], ["5/16\"", 2], ["3/8\"", 2.8], ["1/2\"", 4.5]].forEach(([m, p]) => add("🔩", "Perno hexagonal con tuerca", m, "Gerdau", p, "u.", "B-4", "Aceros del Sur"));
  [["12 AWG", 6.5], ["14 AWG", 4.8], ["10 AWG", 9]].forEach(([m, p]) => add("🔌", "Cable eléctrico THW", m, "Phelps Dodge", p, "metro", "C-1", "Electro Norte"));
  add("💡", "Foco LED", "12 W", "Philips", 18, "u.", "C-2", "Electro Norte"); add("💡", "Foco LED", "18 W", "Philips", 26, "u.", "C-2", "Electro Norte");
  add("🔌", "Tomacorriente doble", "220 V", "Bticino", 24, "u.", "C-3", "Electro Norte"); add("🔌", "Interruptor simple", "10 A", "Bticino", 18, "u.", "C-3", "Electro Norte");
  add("🧯", "Cinta aislante", "19 mm", "3M", 7, "rollo", "C-4", "Electro Norte"); add("🔌", "Breaker termomagnético", "20 A", "Schneider", 55, "u.", "C-4", "Electro Norte");
  [["Blanco", 165], ["Marfil", 170], ["Gris perla", 175]].forEach(([m, p]) => add("🪣", "Pintura látex Monopol", m + " · galón", "Monopol", p, "galón", "D-1", "Pinturas Monopol"));
  add("🖌️", "Brocha", "3\"", "Tumi", 15, "u.", "D-2", "Pinturas Monopol"); add("🧽", "Rodillo antigota", "9\"", "Tumi", 32, "u.", "D-2", "Pinturas Monopol");
  add("🪣", "Thinner", "1 litro", "Monopol", 22, "litro", "D-3", "Pinturas Monopol"); add("📏", "Lija al agua", "N° 120", "Norton", 3.5, "pliego", "D-3", "Pinturas Monopol");
  [["6 mm", 9], ["8 mm", 12], ["10 mm", 15]].forEach(([m, p]) => add("🔧", "Broca para concreto", m, "Bosch", p, "u.", "E-1", "Herramientas Bolivia"));
  add("🔨", "Martillo carpintero", "16 oz", "Stanley", 65, "u.", "E-2", "Herramientas Bolivia"); add("🪛", "Destornillador", "Phillips #2", "Stanley", 25, "u.", "E-2", "Herramientas Bolivia");
  add("📐", "Flexómetro", "5 m", "Truper", 35, "u.", "E-3", "Herramientas Bolivia"); add("🔧", "Llave ajustable", "10\"", "Truper", 58, "u.", "E-3", "Herramientas Bolivia");
  add("🧱", "Cemento", "50 kg", "Viacha", 62, "bolsa", "Patio", "Soboce"); add("🪨", "Yeso", "25 kg", "Copacabana", 28, "bolsa", "Patio", "Soboce");
  add("🔗", "Alambre de amarre", "N° 16", "Inchalam", 14, "kg", "B-5", "Aceros del Sur"); add("🪜", "Fierro corrugado", "3/8\"", "Gerdau", 52, "barra 12 m", "Patio", "Aceros del Sur");
  const r = U.rng(8);
  return out.map((p, i) => ({ id: "f" + i, ...p, code: "FS-" + (1000 + i), mayor: +(p.price * .86).toFixed(2), stock: Math.floor(r() * 120) + (r() < .15 ? -Math.floor(r() * 120) : 4), min: 10 })).map(p => ({ ...p, stock: Math.max(0, p.stock) }));
}
const SYN = { caño: "tubo", cañeria: "tubo", tuberia: "tubo", grifo: "llave", canilla: "llave", foco: "foco", bombilla: "foco", alambre: "cable", taladro: "broca", tornillos: "tornillo", clavos: "clavo", pegamento: "pegamento", cola: "pegamento", metro: "flexometro", huincha: "flexometro" };
const PROVS = ["Plastiforte", "Aceros del Sur", "Fijaciones SRL", "Electro Norte", "Pinturas Monopol", "Herramientas Bolivia", "Sanitarios Andes", "Soboce"];

function seed() {
  const r = U.rng(4), prods = catalog();
  const sales = [...Array(11)].map((_, i) => { const p = prods[Math.floor(r() * prods.length)], q = 1 + Math.floor(r() * 6); return { id: "F" + (5000 + i), t: Date.now() - (i + 1) * 37 * 60e3, total: +(p.price * q).toFixed(2), met: ["Efectivo", "Efectivo", "QR", "Tarjeta"][i % 4], items: [{ id: p.id, q, price: p.price }] }; });
  return { prods, cart: [], mayor: false, sales, caja: { open: 500, out: [{ c: "Pago de flete", v: 80 }], closed: false }, notifs: [] };
}
const P = (S, id) => S.prods.find(p => p.id === id);
const low = S => S.prods.filter(p => p.stock <= p.min);
const priceOf = (S, p) => S.mayor ? p.mayor : p.price;
function find(S, q) {
  const syn = Object.fromEntries(Object.entries(SYN).map(([a, b]) => [U.norm(a), b]));
  const words = U.norm(q).trim().split(/\s+/).filter(Boolean).map(w => syn[w] || w);
  if (!words.length) return [];
  const hay = p => U.norm([p.name, p.med, p.brand, p.code, p.loc].join(" ")), phrase = words.join(" ");
  const score = p => { const h = hay(p); return (h.includes(phrase) ? 2 : 0) + (words.slice(1).join(" ") && h.includes(" " + words.slice(1).join(" ")) ? 1 : 0); };
  return S.prods.filter(p => words.every(w => hay(p).includes(w))).sort((a, b) => score(b) - score(a));
}
const hl = (text, q) => { let out = U.esc(text); U.norm(q).split(/\s+/).filter(w => w.length > 1).forEach(w => { const i = U.norm(out).indexOf(w); if (i >= 0) out = out.slice(0, i) + "<mark>" + out.slice(i, i + w.length) + "</mark>" + out.slice(i + w.length); }); return out; };

/* ---------- Vistas ---------- */
function vBuscar(S) {
  return `<div class="hero-s"><h2>¿Qué busca el cliente?</h2><p>Por nombre, medida, marca o código. Entiende “caño”, “grifo”, “huincha”…</p>
      ${UI.search("q", "Ej. codo 1/2, clavo 2 1/2, cable 12…", S.ui.q || "", "big")}
      <div class="speed" id="speed"></div>
      <div class="tries">${["codo 1/2", "clavo 3", "caño 3/4", "cable 12", "pintura blanco", "broca 8"].map(t => `<button data-act="try" data-v="${t}">${t}</button>`).join("")}</div></div>
    <div class="row wrap"><span class="mm">${UI.switch(S.mayor, "mayor")} Precio por mayor ${S.mayor ? UI.badge("Activo", "ok") : ""}</span><div class="sp"></div>${S.cart.length ? `<a class="btn" href="#venta">${UI.icon("cart", "sm")}Venta actual (${S.cart.length}) · ${U.bs(U.sum(S.cart, c => priceOf(S, P(S, c.id)) * c.q), 2)}</a>` : ""}</div>
    <div class="g g21" style="align-items:start"><div class="card" id="hits">${hitsHTML(S)}</div><div class="card wm-card"><div class="card-h"><h3>¿Dónde está?</h3><span class="badge">Mapa del almacén</span></div><div id="wmap">${wmapHTML(S.ui.q ? find(S, S.ui.q)[0] : null)}</div></div></div>`;
}
/* Almacén en 3D: cada pasillo con sus estantes; el del producto buscado se ilumina y salta */
const AIS = ["A", "B", "C", "D", "E"];
const face = "<i class=\"t\"></i><i class=\"f\"></i><i class=\"l\"></i><i class=\"r\"></i>";
function wmapHTML(p) {
  const loc = p?.loc;
  return `<div class="wm"><div class="wm-floor">${AIS.map(a => `<div class="wm-row"><span class="wm-l">${a}</span>${[1, 2, 3, 4, 5].map(n => { const on = loc === a + "-" + n; return `<div class="wm-s ${on ? "on" : ""}">${face}${on ? `<span class="wm-pin"><b>${UI.icon("pin")}</b></span>` : ""}</div>`; }).join("")}</div>`).join("")}<div class="wm-door">${UI.icon("store", "sm")}Mostrador</div></div></div>
    <div class="wm-cap">${p ? `${UI.thumb(p.em, p.name, { cls: "em" })}<div><b>Pasillo ${loc[0]} · Estante ${loc.slice(2)}</b><small>${U.esc(p.name + " " + p.med)} · quedan ${p.stock} ${p.unit}</small></div>` : `<small class="muted">Busca un producto y te muestro en qué estante está. Tu ayudante lo encuentra en segundos.</small>`}</div>`;
}
function hitsHTML(S) {
  const q = S.ui.q || "";
  if (!q.trim()) return UI.empty(`Tienes ${S.prods.length} productos registrados. Escribe arriba para encontrar cualquiera al instante.`, "🔎");
  const t0 = performance.now(), res = find(S, q), ms = performance.now() - t0;
  setTimeout(() => App.patch("#wmap", wmapHTML(res[0])));
  setTimeout(() => { const el = document.getElementById("speed"); if (el) el.innerHTML = `${UI.icon("zap", "sm")} ${res.length} resultado${res.length === 1 ? "" : "s"} en ${Math.max(.1, ms).toFixed(1)} milisegundos`; });
  return res.length ? res.slice(0, 30).map(p => `<div class="hit">${UI.thumb(p.em, p.name, { cls: "em" })}<div style="min-width:0"><b>${hl(p.name + " " + p.med, q)}</b><br><small class="muted">${p.brand} · ${p.code}</small> <span class="loc">${UI.icon("pin", "sm")}${p.loc}</span></div>
    <div class="stk">${p.stock ? p.stock <= p.min ? UI.badge(p.stock + " " + p.unit, "warn") : UI.badge(p.stock + " " + p.unit, "ok") : UI.badge("Agotado", "bad")}</div>
    <div class="prices"><b>${U.bs(priceOf(S, p), 2)}</b> <span class="muted">/ ${p.unit}</span><br><span class="muted">${S.mayor ? "menor " + U.bs(p.price, 2) : "mayor " + U.bs(p.mayor, 2)}</span></div>
    <button class="btn sm" data-act="add" data-id="${p.id}" ${p.stock ? "" : "disabled"}>${UI.icon("plus", "sm")}<span class="hide-sm">Agregar</span></button></div>`).join("") : UI.empty("No encontré “" + q + "”. Prueba con otra palabra o medida.");
}
function vVenta(S) {
  const tot = U.sum(S.cart, c => priceOf(S, P(S, c.id)) * c.q), ahorro = S.mayor ? U.sum(S.cart, c => (P(S, c.id).price - P(S, c.id).mayor) * c.q) : 0;
  return `<div class="g g21" style="align-items:start"><div class="card p0"><div class="card-h"><h3>Venta actual</h3><div class="sp"></div><span class="mm">${UI.switch(S.mayor, "mayor")} Por mayor</span></div>
    ${S.cart.length ? UI.table([
      { l: "Producto", f: c => { const p = P(S, c.id); return `<div class="cellp">${UI.thumb(p.em, p.name)}<div><b>${U.esc(p.name)} ${U.esc(p.med)}</b><small>${p.loc} · ${p.code}</small></div></div>`; } },
      { l: "Cant.", f: c => UI.qty("cq", c.id, c.q) },
      { l: "Precio", f: c => U.bs(priceOf(S, P(S, c.id)), 2), cls: "hide-sm" },
      { l: "Subtotal", f: c => `<b>${U.bs(priceOf(S, P(S, c.id)) * c.q, 2)}</b>`, cls: "right" },
    ], S.cart) : `<div style="padding:0 20px 20px">${UI.empty("Busca productos y agrégalos aquí", "🧾")}<div style="text-align:center"><a class="btn" href="#buscar">${UI.icon("search", "sm")}Ir a buscar</a></div></div>`}</div>
    <div class="card"><h3 style="margin-bottom:14px">Cobro</h3>
      <label class="fld"><span>Cliente</span><select class="in" id="cli"><option>Consumidor final</option><option>Constructora Illimani</option><option>Maestro Don Félix</option></select></label>
      <label class="fld mt"><span>Método</span><select class="in" id="met"><option>Efectivo</option><option>QR</option><option>Tarjeta</option></select></label>
      ${ahorro ? `<p class="small mt" style="color:var(--c-ok)">✓ Precio por mayor: el cliente ahorra ${U.bs(ahorro, 2)}</p>` : ""}
      <div class="row" style="justify-content:space-between;margin:16px 0"><span class="muted b">Total</span><b style="font-size:28px">${U.bs(tot, 2)}</b></div>
      <button class="btn lg block" data-act="pay" ${S.cart.length ? "" : "disabled"}>${UI.icon("check", "sm")}Cobrar</button></div></div>`;
}
function vRep(S) {
  const L = low(S), by = {}; L.forEach(p => (by[p.prov] = by[p.prov] || []).push(p));
  return `${UI.tip("El sistema arma solo la lista de lo que hay que pedir, agrupada por proveedor. Un clic y se la mandas por WhatsApp.")}
    <div class="g g2">${Object.entries(by).map(([prov, ps]) => UI.card(prov, `<div class="list">${ps.map(p => `<div class="li">${UI.thumb(p.em, p.name)}<div class="grow"><b>${U.esc(p.name)} ${U.esc(p.med)}</b><small>Stock ${p.stock} · sugerido pedir ${Math.max(20, p.min * 4 - p.stock)} ${p.unit}</small></div>${p.stock ? UI.badge("Bajo", "warn") : UI.badge("Agotado", "bad")}</div>`).join("")}</div>`, { sub: ps.length + " productos", act: `<button class="btn sm" data-act="order" data-v="${U.esc(prov)}">${UI.icon("send", "sm")}Pedir</button>` })).join("") || UI.empty("Nada por reponer", "✅")}</div>`;
}
function vCaja(S) {
  const today = S.sales.filter(s => s.t >= U.day(0)), by = m => U.sum(today.filter(s => s.met === m), s => s.total);
  const ef = by("Efectivo"), out = U.sum(S.caja.out, o => o.v), esperado = S.caja.open + ef - out;
  const cont = S.ui.cont;
  return `${UI.kpis([
    { label: "Ventas de hoy", value: U.bs(U.sum(today, s => s.total), 2), delta: today.length + " ventas", tone: "neu", ic: "cash" },
    { label: "Efectivo", value: U.bs(ef, 2), ic: "cash" }, { label: "QR", value: U.bs(by("QR"), 2), ic: "qr" }, { label: "Tarjeta", value: U.bs(by("Tarjeta"), 2), ic: "idcard" },
  ])}
  <div class="g g2" style="align-items:start">
    ${UI.card("Movimientos de hoy", `<div class="list">${today.slice(0, 12).map(s => `<div class="li"><span class="av sq" style="background:var(--card2)">${UI.icon("receipt", "sm")}</span><div class="grow"><b>${s.id}</b><small>${U.time(s.t)} · ${s.met}</small></div><b>${U.bs(s.total, 2)}</b></div>`).join("")}${S.caja.out.map(o => `<div class="li"><span class="av sq" style="background:var(--t-bad);color:#dc2626">${UI.icon("minus", "sm")}</span><div class="grow"><b>${U.esc(o.c)}</b><small>Egreso</small></div><b style="color:#dc2626">-${U.bs(o.v, 2)}</b></div>`).join("")}</div>`, { act: `<button class="btn sm ghost" data-act="egreso">${UI.icon("minus", "sm")}Egreso</button>` })}
    ${UI.card("Cierre de caja", `<div class="list small"><div class="li"><span class="grow">Apertura</span><b>${U.bs(S.caja.open, 2)}</b></div><div class="li"><span class="grow">+ Ventas en efectivo</span><b>${U.bs(ef, 2)}</b></div><div class="li"><span class="grow">− Egresos</span><b>${U.bs(out, 2)}</b></div><div class="li"><span class="grow b">Efectivo esperado</span><b style="font-size:18px">${U.bs(esperado, 2)}</b></div></div>
      <label class="fld mt"><span>Efectivo contado en caja</span><input class="in" type="number" step="0.5" placeholder="${esperado.toFixed(2)}" value="${cont ?? ""}" data-ch="cont" style="font-size:20px;font-weight:700"></label>
      ${cont != null && cont !== "" ? (() => { const d = +cont - esperado; return `<div class="closebox mt" style="background:${Math.abs(d) < .5 ? "var(--t-ok)" : "var(--t-bad)"}"><b>${Math.abs(d) < .5 ? "✓ Caja cuadrada" : d > 0 ? "Sobrante" : "Faltante"}</b><b style="font-size:22px;color:${Math.abs(d) < .5 ? "#15803d" : "#b91c1c"}">${U.bs(Math.abs(d), 2)}</b></div>`; })() : ""}
      <button class="btn lg block mt" data-act="close2">${UI.icon("lock", "sm")}Cerrar caja del día</button>`)}
  </div>`;
}

/* ---------- Acciones ---------- */
const actions = {
  q(S, el) { S.ui.q = el.value; App.patch("#hits", hitsHTML(S)); },
  try(S, el) { S.ui.q = el.dataset.v; const i = document.querySelector("[data-in=q]"); i.value = S.ui.q; i.focus(); App.patch("#hits", hitsHTML(S)); },
  mayor(S) { S.mayor = !S.mayor; App.update(); UI.toast(S.mayor ? "Precios por mayor activados" : "Precios por menor", "ok", "tag"); },
  add(S, el) { const c = S.cart.find(x => x.id === el.dataset.id); if (c) c.q++; else S.cart.push({ id: el.dataset.id, q: 1 }); App.update(); UI.toast(P(S, el.dataset.id).name + " agregado", "ok", "cart"); },
  cq(S, el) { const c = S.cart.find(x => x.id === el.dataset.id); c.q += +el.dataset.d; if (c.q <= 0) S.cart = S.cart.filter(x => x !== c); App.update(); },
  pay(S) {
    const tot = U.sum(S.cart, c => priceOf(S, P(S, c.id)) * c.q), met = document.getElementById("met").value;
    S.sales.unshift({ id: "F" + (5000 + S.sales.length), t: Date.now(), total: +tot.toFixed(2), met, items: S.cart.map(c => ({ ...c })) });
    const lowB = low(S).length; S.cart.forEach(c => { P(S, c.id).stock = Math.max(0, P(S, c.id).stock - c.q); }); S.cart = [];
    App.update(); UI.toast(`Venta de ${U.bs(tot, 2)} registrada (${met})`, "ok", "check");
    if (low(S).length > lowB) App.notify("Hay productos nuevos por reponer", "warn", "alert");
  },
  order(S, el) {
    const ps = low(S).filter(p => p.prov === el.dataset.v);
    const msg = `Hola ${el.dataset.v}, le escribe Ferretería El Constructor. Quisiera hacer el siguiente pedido:\n\n${ps.map(p => `• ${Math.max(20, p.min * 4 - p.stock)} ${p.unit} – ${p.name} ${p.med}`).join("\n")}\n\nGracias.`;
    UI.modal({ title: "Pedido a " + U.esc(el.dataset.v), body: `<textarea class="in" rows="10">${U.esc(msg)}</textarea>`, foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}${UI.btn("Enviar por WhatsApp", "sentO", { ic: "send" })}` });
  },
  sentO(S) { UI.close(); App.notify("Pedido enviado al proveedor", "ok", "truck"); },
  egreso() { UI.modal({ title: "Registrar egreso", body: `<form id="ef" data-submit="saveEg" class="form"><label class="fld full"><span>Concepto</span><input class="in" name="c" required placeholder="Ej. Compra de bolsas"></label><label class="fld full"><span>Monto (Bs)</span><input class="in" name="v" type="number" step="0.5" required></label></form>`, foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="ef">Guardar</button>` }); },
  saveEg(S, d) { S.caja.out.push({ c: d.c, v: +d.v }); UI.close(); App.update(); },
  cont(S, el) { S.ui.cont = el.value; App.render(); },
  close2(S) { UI.modal({ title: "Caja cerrada", body: `<p>El resumen del día se guardó y se envió al dueño por WhatsApp.</p><p class="muted small mt">Mañana la caja se abrirá con un nuevo fondo.</p>`, foot: UI.btn("Listo", "close") }); App.notify("Cierre de caja enviado al dueño", "ok", "lock"); },
};

App.init({
  id: "ferreteria", name: "FerreStock", biz: "Ferretería El Constructor", kind: "sistema para ferreterías", logo: "wrench",
  a: "#facc15", a2: "#f59e0b", user: ["Don Félix Mamani", "Dueño"],
  pals: [["Naranja", "#fb923c", "#f97316"], ["Verde obra", "#a3e635", "#84cc16"], ["Celeste", "#38bdf8", "#0ea5e9"], ["Rojo", "#f87171", "#ef4444"]],
  fonts: [["Barlow"], ["Archivo", "Archivo:wght@400;500;600;700;800"], ["Oswald", "Oswald:wght@400;500;600;700"]],
  layout: (c, B) => `<header class="fs-h"><div class="fs-in"><div class="fs-logo">${B.logo()}<div><b>${c.name}</b><small>${c.biz}</small></div></div><div class="sp"></div>${B.cust()}${B.bell()}${B.me()}</div></header>
    <div class="fs-stripe"></div><div class="fs-navw">${B.nav("fs-nav")}</div>
    <div class="fs-t">${B.title()}<span>${B.date}</span></div>${B.view()}${B.tabbar()}`,
  seed, actions,
  nav: [
    { id: "buscar", label: "Buscar producto", short: "Buscar", ic: "search", title: "Búsqueda rápida", view: vBuscar, after: () => { const i = document.querySelector("[data-in=q]"); if (i && matchMedia("(min-width:900px)").matches) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } if (App.S.ui.q) App.patch("#hits", hitsHTML(App.S)); } },
    { id: "venta", label: "Venta", ic: "cart", title: "Venta actual", view: vVenta, count: S => S.cart.length },
    { id: "reponer", label: "Por reponer", short: "Reponer", ic: "truck", view: vRep, count: S => low(S).length },
    { id: "caja", label: "Caja", ic: "cash", title: "Caja y cierre del día", view: vCaja },
  ],
});
