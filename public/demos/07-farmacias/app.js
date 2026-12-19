/* FarmaControl · Inventario por lotes, alertas de vencimiento y venta rápida para farmacias */
const MEDS = [
  ["Paracetamol 500 mg", "Caja x 100 tab.", "INTI", 25, 40, false, [[-6, 4], [21, 30], [240, 60]]],
  ["Ibuprofeno 400 mg", "Caja x 50 tab.", "Bagó", 32, 25, false, [[44, 18], [300, 40]]],
  ["Amoxicilina 500 mg", "Caja x 21 cáps.", "Sigma", 38, 15, true, [[12, 6], [180, 20]]],
  ["Loratadina 10 mg", "Caja x 10 tab.", "Vita", 15, 20, false, [[75, 25], [400, 30]]],
  ["Omeprazol 20 mg", "Caja x 14 cáps.", "Bagó", 22, 20, false, [[27, 9], [220, 35]]],
  ["Losartán 50 mg", "Caja x 30 tab.", "IFA", 45, 12, true, [[150, 16]]],
  ["Metformina 850 mg", "Caja x 30 tab.", "INTI", 28, 15, true, [[58, 10], [360, 22]]],
  ["Salbutamol inhalador", "100 dosis", "GSK", 65, 8, true, [[95, 5]]],
  ["Suero oral", "Sobre 27,9 g", "Vita", 4, 50, false, [[8, 22], [160, 80]]],
  ["Diclofenaco gel 1%", "Tubo 50 g", "Bagó", 35, 10, false, [[-2, 2], [130, 12]]],
  ["Vitamina C 1 g", "Tubo x 10 efervesc.", "Bayer", 28, 15, false, [[66, 14], [500, 20]]],
  ["Clotrimazol crema", "Tubo 20 g", "Sigma", 18, 10, false, [[33, 7]]],
  ["Alcohol en gel", "Frasco 500 ml", "Lafar", 20, 15, false, [[700, 26]]],
  ["Ácido fólico 5 mg", "Caja x 30 tab.", "INTI", 12, 10, false, [[18, 3]]],
  ["Ketorolaco 10 mg", "Caja x 10 tab.", "Sigma", 26, 12, true, [[88, 9], [410, 14]]],
  ["Jarabe para la tos", "Frasco 120 ml", "Vita", 30, 10, false, [[49, 8], [260, 11]]],
].map(([name, pres, lab, price, min, rx, lots], i) => ({ id: "m" + i, name, pres, lab, price, min, rx, lots: lots.map(([d, q], j) => ({ lot: "L-" + (2200 + i * 7 + j * 31), exp: U.day(d), qty: q })) }));

function seed() {
  const r = U.rng(3);
  return {
    meds: MEDS.map(m => ({ ...m, lots: m.lots.map(l => ({ ...l })) })), cart: [],
    sales: [...Array(7)].map((_, i) => Math.round(1400 + r() * 1300 + (i === 6 ? -500 : 0))), today: 0,
    notifs: [{ id: "n1", text: "Paracetamol lote L-2200 ya venció (4 unidades)", tone: "bad", ic: "alert", t: Date.now() - 2 * 3600e3, read: false }],
  };
}
const M = (S, id) => S.meds.find(m => m.id === id);
const stock = m => U.sum(m.lots.filter(l => l.exp >= U.day(0)), l => l.qty);
const daysTo = t => U.days(Date.now(), t);
const allLots = S => S.meds.flatMap(m => m.lots.filter(l => l.qty > 0).map(l => ({ ...l, m, d: daysTo(l.exp) })));
const expBadge = d => d < 0 ? UI.badge("Vencido hace " + -d + " d", "bad") : d <= 30 ? UI.badge("Vence en " + d + " d", "bad") : d <= 60 ? UI.badge("Vence en " + d + " d", "warn") : d <= 90 ? UI.badge("En " + d + " d", "info") : UI.badge(U.date(Date.now() + d * 864e5, { month: "short", year: "numeric" }), "ok");
const expBar = d => `<div class="exp">${UI.prog(Math.max(4, Math.min(100, d / 180 * 100)), d < 0 || d <= 30 ? "#ef4444" : d <= 60 ? "#f59e0b" : d <= 90 ? "#6366f1" : "#10b981")}</div>`;

/* ---------- Vistas ---------- */
/* Cápsula 3D girando y anillos animados con el estado de todos los lotes */
const ring = (f, c, l, n) => `<div class="ring" style="--v:${Math.round(f * 100)};--c:${c}"><div><b>${n}</b><small>${l}</small></div></div>`;
function pharmaHero(L) {
  const ok = L.filter(l => l.d > 30).length, warn = L.filter(l => l.d >= 0 && l.d <= 30).length, bad = L.filter(l => l.d < 0).length, n = L.length || 1;
  return `<div class="card fc-hero"><div class="cap3d" aria-hidden="true"><div class="cap-f"><div class="cap-r">${[...Array(14)].map((_, i) => `<i style="--i:${i}"></i>`).join("")}<b class="cap-e l"></b><b class="cap-e r"></b></div></div><div class="cap-sh"></div><span class="dot d1"></span><span class="dot d2"></span><span class="dot d3"></span></div>
    <div class="fc-hero-t"><small>Salud del inventario · revisado hoy ${U.time(Date.now())}</small><h2><span data-count>${Math.round(ok / n * 100)}%</span> de tus lotes está en buen estado</h2><p class="muted">El sistema revisa cada lote todos los días y te avisa antes de que algo se venza en el estante.</p></div>
    <div class="rings">${ring(ok / n, "#10b981", "Vigentes", ok)}${ring(warn / n, "#f59e0b", "Por vencer", warn)}${ring(bad / n, "#ef4444", "Vencidos", bad)}</div></div>`;
}
function vInicio(S) {
  const L = allLots(S), venc = L.filter(l => l.d < 0), p30 = L.filter(l => l.d >= 0 && l.d <= 30), low = S.meds.filter(m => stock(m) <= m.min);
  const riesgo = U.sum([...venc, ...p30], l => l.qty * l.m.price);
  const week = S.sales.map((v, i) => ({ l: U.DAYS[new Date(U.day(i - 6)).getDay()], v: i === 6 ? v + S.today : v }));
  return `${pharmaHero(L)}${UI.tip(`<b>Prueba:</b> haz una venta en <a href="#venta" class="b" style="color:var(--a)">Venta rápida</a>. El sistema descuenta primero del lote que vence antes, así no se te vence nada en el estante.`)}
    ${UI.kpis([
      { label: "Ventas de hoy", value: U.bs(week[6].v), delta: "▲ 8% vs. ayer", ic: "cash" },
      { label: "Vencen en 30 días", value: p30.length + " lotes", delta: U.num(U.sum(p30, l => l.qty)) + " unidades", tone: "neg", ic: "clock", color: "#f59e0b" },
      { label: "Ya vencidos", value: venc.length + " lotes", delta: "Retíralos del estante", tone: "neg", ic: "alert", color: "#dc2626" },
      { label: "Dinero en riesgo", value: U.bs(riesgo), delta: "por vencer + vencido", tone: "neu", ic: "trend" },
    ])}
    <div class="g g21">${UI.card("Ventas de la semana", UI.bars(week, { h: 230, fmt: v => U.bs(v) }))}
    ${UI.card("Vencen pronto", `<div class="list">${[...venc, ...p30].sort((a, b) => a.d - b.d).slice(0, 6).map(l => `<div class="li">${UI.thumb("pill", l.m.name)}<div class="grow"><b>${U.esc(l.m.name)}</b><small>${l.lot} · ${l.qty} u.</small></div>${expBadge(l.d)}</div>`).join("")}</div>`, { act: `<a class="btn sm ghost" href="#vencimientos">Ver todo</a>` })}</div>
    ${UI.card("Stock bajo", low.length ? `<div class="list">${low.map(m => `<div class="li">${UI.thumb("pill", m.name)}<div class="grow"><b>${U.esc(m.name)}</b><small>${m.pres} · ${m.lab}</small></div>${UI.badge("Quedan " + stock(m) + " (mín. " + m.min + ")", "warn")}<button class="btn sm soft" data-act="lot" data-id="${m.id}">${UI.icon("plus", "sm")}Ingresar lote</button></div>`).join("")}</div>` : UI.empty("Sin productos con stock bajo", "✅"))}`;
}
function vVenc(S) {
  const f = S.ui.f || "30", L = allLots(S);
  const grp = { venc: L.filter(l => l.d < 0), 30: L.filter(l => l.d >= 0 && l.d <= 30), 60: L.filter(l => l.d > 30 && l.d <= 60), 90: L.filter(l => l.d > 60 && l.d <= 90) };
  const box = (k, t, c, bg) => `<button class="ab ${f === k ? "on" : ""}" style="color:${c};border-color:${c}33;background:${bg}" data-act="f" data-v="${k}"><small>${t}</small><b>${grp[k].length}</b><small>${U.num(U.sum(grp[k], l => l.qty))} unidades</small></button>`;
  const rows = grp[f].sort((a, b) => a.d - b.d);
  return `<div class="alert-row">${box("venc", "Vencidos", "#dc2626", "var(--t-bad)")}${box("30", "Vencen en 30 días", "#ea580c", "var(--t-warn)")}${box("60", "De 31 a 60 días", "#ca8a04", "var(--t-warn)")}${box("90", "De 61 a 90 días", "#4f46e5", "var(--t-info)")}</div>
    <div class="card p0"><div class="card-h"><div><h3>Lotes ${{ venc: "vencidos", 30: "que vencen en 30 días", 60: "que vencen en 31 a 60 días", 90: "que vencen en 61 a 90 días" }[f]}</h3><div class="muted">Valor: ${U.bs(U.sum(rows, l => l.qty * l.m.price))}</div></div></div>
    ${UI.table([
      { l: "Medicamento", f: l => `<b>${U.esc(l.m.name)}</b><br><small class="muted">${l.m.pres} · ${l.m.lab}</small>` },
      { l: "Lote", f: l => `<code>${l.lot}</code>` },
      { l: "Unidades", f: l => l.qty },
      { l: "Vence", f: l => `${U.date(l.exp, { day: "2-digit", month: "short", year: "numeric" })}<br>${expBadge(l.d)}` },
      { l: "", f: l => expBar(l.d), cls: "hide-sm" },
      { l: "", f: l => l.d < 0 ? `<button class="btn sm danger" data-act="baja" data-id="${l.m.id}" data-l="${l.lot}">${UI.icon("trash", "sm")}Dar de baja</button>` : `<div class="row" style="justify-content:flex-end"><button class="btn sm soft" data-act="promo" data-id="${l.m.id}" data-l="${l.lot}">${UI.icon("tag", "sm")}Oferta</button><button class="btn sm ghost" data-act="dev" data-id="${l.m.id}" data-l="${l.lot}">Devolver</button></div>` },
    ], rows, { empty: "No hay lotes en este rango 🎉" })}</div>`;
}
function vInv(S) {
  const q = S.ui.q || "";
  return `<div class="card p0"><div class="card-h" style="flex-wrap:wrap"><div><h3>Inventario</h3><div class="muted">${S.meds.length} productos · ${U.num(U.sum(S.meds, stock))} unidades vigentes</div></div><div class="sp"></div><div style="width:260px;max-width:100%">${UI.search("q", "Buscar medicamento…", q)}</div></div><div id="it">${invTable(S)}</div></div>`;
}
function invTable(S) {
  const q = S.ui.q || "";
  return UI.table([
    { l: "Medicamento", f: m => `<b>${U.esc(m.name)}</b> ${m.rx ? `<span class="rx">RECETA</span>` : ""}<br><small class="muted">${m.pres} · ${m.lab}</small>` },
    { l: "Lotes", f: m => m.lots.filter(l => l.qty).map(l => `<span class="badge" title="Vence ${U.date(l.exp)}" style="margin:2px">${l.lot} · ${l.qty}</span>`).join(""), cls: "hide-sm" },
    { l: "Próximo vencimiento", f: m => { const l = m.lots.filter(x => x.qty).sort((a, b) => a.exp - b.exp)[0]; return l ? expBadge(daysTo(l.exp)) : "–"; } },
    { l: "Stock", f: m => stock(m) <= m.min ? UI.badge(stock(m) + " u.", "warn") : UI.badge(stock(m) + " u.", "ok") },
    { l: "Precio", f: m => `<b>${U.bs(m.price, 2)}</b>` },
    { l: "", f: m => `<button class="btn sm soft" data-act="lot" data-id="${m.id}">${UI.icon("plus", "sm")}Lote</button>` },
  ], S.meds.filter(m => U.match(q, m.name, m.lab)));
}
function vVenta(S) {
  return `<div class="sale"><div class="card">${UI.search("sq", "Escribe el medicamento (ej. para, ibu, amox)…", S.ui.sq || "", "big")}<div class="res list mt" id="res">${resHTML(S)}</div></div>
    <div class="card" id="cart" style="position:sticky;top:112px">${cartHTML(S)}</div></div>`;
}
function resHTML(S) {
  const q = S.ui.sq || "";
  const list = S.meds.filter(m => U.match(q, m.name, m.lab)).slice(0, 8);
  return list.map(m => { const l = m.lots.filter(x => x.qty && x.exp >= U.day(0)).sort((a, b) => a.exp - b.exp)[0]; return `<button class="li" data-act="add" data-id="${m.id}" style="width:100%;text-align:left;background:none">${UI.thumb("pill", m.name)}<div class="grow"><b>${U.esc(m.name)} ${m.rx ? `<span class="rx">RECETA</span>` : ""}</b><small>${m.pres} · Stock ${stock(m)}</small>${l ? `<br><span class="fefo">Sale del lote ${l.lot} · vence ${U.date(l.exp)}</span>` : ""}</div><b>${U.bs(m.price, 2)}</b></button>`; }).join("") || UI.empty("Sin resultados");
}
function cartHTML(S) {
  const tot = U.sum(S.cart, c => M(S, c.id).price * c.q), rx = S.cart.some(c => M(S, c.id).rx);
  return `<div class="card-h"><h3>Venta</h3><div class="sp"></div>${S.cart.length ? `<button class="btn sm ghost" data-act="clr">Vaciar</button>` : ""}</div>
    ${S.cart.length ? S.cart.map(c => { const m = M(S, c.id); return `<div class="li"><div class="grow"><b>${U.esc(m.name)}</b><small>${U.bs(m.price, 2)} c/u</small></div>${UI.qty("cq", m.id, c.q)}</div>`; }).join("") : UI.empty("Busca y toca un medicamento", "pill")}
    ${rx ? `<label class="row small mt" style="background:var(--t-bad);padding:10px 12px;border-radius:12px;color:var(--c-bad)"><input type="checkbox" id="rxok"> Verifiqué la receta médica</label>` : ""}
    <div class="row" style="justify-content:space-between;margin:16px 0 12px"><span class="muted b">Total</span><b style="font-size:26px">${U.bs(tot, 2)}</b></div>
    <button class="btn lg block" data-act="pay" ${S.cart.length ? "" : "disabled"}>${UI.icon("check", "sm")}Cobrar</button>`;
}

/* ---------- Acciones ---------- */
const lotOf = (S, el) => M(S, el.dataset.id).lots.find(l => l.lot === el.dataset.l);
const actions = {
  f(S, el) { S.ui.f = el.dataset.v; App.render(); },
  q(S, el) { S.ui.q = el.value; App.patch("#it", invTable(S)); },
  sq(S, el) { S.ui.sq = el.value; App.patch("#res", resHTML(S)); },
  add(S, el) { const m = M(S, el.dataset.id), c = S.cart.find(x => x.id === m.id); if ((c?.q || 0) + 1 > stock(m)) return UI.toast("Sin stock vigente", "bad"); if (c) c.q++; else S.cart.push({ id: m.id, q: 1 }); App.save(); App.patch("#cart", cartHTML(S)); },
  clr(S) { S.cart = []; App.save(); App.patch("#cart", cartHTML(S)); },
  pay(S) {
    if (S.cart.some(c => M(S, c.id).rx) && !document.getElementById("rxok")?.checked) return UI.toast("Confirma que verificaste la receta", "warn");
    const used = []; let tot = 0;
    S.cart.forEach(c => { const m = M(S, c.id); let n = c.q; tot += m.price * c.q; m.lots.filter(l => l.qty && l.exp >= U.day(0)).sort((a, b) => a.exp - b.exp).forEach(l => { if (!n) return; const t = Math.min(n, l.qty); l.qty -= t; n -= t; used.push(`${t} × ${m.name} → lote ${l.lot} (vence ${U.date(l.exp)})`); }); });
    S.today += tot; S.cart = []; App.update();
    UI.modal({ title: "Venta registrada · " + U.bs(tot, 2), body: `<p class="muted small">El sistema descontó primero de los lotes que vencen antes (método FEFO):</p><div class="list mt">${used.map(u => `<div class="li small">${UI.icon("check", "sm")}<span>${U.esc(u)}</span></div>`).join("")}</div>`, foot: UI.btn("Nueva venta", "close") });
    S.meds.filter(m => stock(m) <= m.min).slice(0, 1).forEach(m => App.notify(`Stock bajo: ${m.name} (quedan ${stock(m)})`, "warn", "alert"));
  },
  baja(S, el) { const l = lotOf(S, el); UI.toast(`Lote ${l.lot} dado de baja (${l.qty} u.)`, "ok", "trash"); l.qty = 0; App.update(); },
  dev(S, el) { const l = lotOf(S, el); UI.toast(`Devolución del lote ${l.lot} registrada para el proveedor`, "ok", "truck"); l.qty = 0; App.update(); },
  promo(S, el) { const m = M(S, el.dataset.id), l = lotOf(S, el); UI.modal({ title: "Oferta para vender antes", body: `<p>${U.esc(m.name)} · lote ${l.lot} · ${l.qty} u.</p><label class="fld mt"><span>Descuento</span><select class="in" id="pd"><option>10%</option><option selected>20%</option><option>30%</option></select></label><p class="small muted mt">El precio con descuento aparece en caja solo para este lote.</p>`, foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" data-act="okPromo">Activar oferta</button>` }); },
  okPromo() { UI.close(); UI.toast("Oferta activada para el lote", "ok", "tag"); },
  lot(S, el) {
    const m = M(S, el.dataset.id);
    UI.modal({ title: "Ingresar lote", body: `<form id="lf" data-submit="saveLot" class="form"><input type="hidden" name="id" value="${m.id}"><p class="full"><b>${U.esc(m.name)}</b> <span class="muted">· ${m.pres}</span></p>
      <label class="fld"><span>N° de lote</span><input class="in" name="lot" value="L-${3000 + Math.floor(Math.random() * 900)}" required></label>
      <label class="fld"><span>Cantidad</span><input class="in" name="qty" type="number" value="30" required></label>
      <label class="fld full"><span>Fecha de vencimiento</span><input class="in" name="exp" type="date" value="${U.iso(U.day(365))}" required></label></form>`,
      foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="lf">${UI.icon("check", "sm")}Guardar lote</button>` });
  },
  saveLot(S, d) { M(S, d.id).lots.push({ lot: d.lot, qty: +d.qty, exp: new Date(d.exp + "T00:00").getTime() }); UI.close(); App.update(); UI.toast("Lote ingresado", "ok", "box"); },
};
// Cantidad en el carrito (botones + y −)
actions.cq = function (S, el) {
  const c = S.cart.find(x => x.id === el.dataset.id), m = M(S, el.dataset.id);
  c.q = Math.min(stock(m), c.q + +el.dataset.d); if (c.q <= 0) S.cart = S.cart.filter(x => x !== c);
  App.save(); App.patch("#cart", cartHTML(S));
};

App.init({
  id: "farmacia", name: "FarmaControl", biz: "Farmacia Santa Rosa", kind: "sistema para farmacias", logo: "pill",
  a: "#059669", a2: "#0d9488", user: ["Dra. Silvia Rocha", "Regente"],
  pals: [["Azul clínico", "#0369a1", "#0284c7"], ["Turquesa", "#0e7490", "#06b6d4"], ["Rojo cruz", "#b91c1c", "#dc2626"], ["Grafito", "#334155", "#475569"]],
  fonts: [["IBM Plex Sans"], ["Source Sans 3", "Source+Sans+3:wght@400;500;600;700"], ["Roboto", "Roboto:wght@400;500;700"]],
  layout: (c, B) => `<div class="fc-app"><aside class="fc-rail"><div class="fc-cross"><i></i></div>${B.nav("fc-nav")}</aside>
    <div class="fc-main"><header class="fc-top"><div class="biz">${c.biz}<small>${c.name} · Sucursal Central</small></div><a class="fc-find" href="#venta">${UI.icon("search", "sm")}Buscar medicamento, lote o laboratorio…<kbd>F2</kbd></a>${B.cust()}${B.bell()}${B.me()}</header>
    <div class="fc-head">${B.title()}<span>${B.date}</span><span class="lic">Registro sanitario vigente · AGEMED</span></div>${B.view()}</div></div>${B.tabbar()}`,
  seed, actions,
  nav: [
    { id: "inicio", label: "Inicio", ic: "home", title: "Resumen de la farmacia", view: vInicio },
    { id: "vencimientos", label: "Vencimientos", short: "Vencen", ic: "clock", view: vVenc, count: S => allLots(S).filter(l => l.d <= 30).length },
    { id: "venta", label: "Venta rápida", short: "Venta", ic: "cart", view: vVenta },
    { id: "inventario", label: "Inventario", ic: "pill", view: vInv },
  ],
});
