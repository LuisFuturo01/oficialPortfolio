/* PreventaGo · App de preventa para vendedores en ruta + panel de oficina en tiempo real */
const PRODS = [["🥤", "Gaseosa cola 2 L", "Paquete x6", 54], ["🥤", "Gaseosa naranja 2 L", "Paquete x6", 50], ["💧", "Agua sin gas 600 ml", "Paquete x12", 36], ["🧃", "Jugo de durazno 1 L", "Caja x12", 96], ["🍺", "Cerveza lata 473 ml", "Caja x24", 168], ["⚡", "Bebida energizante", "Caja x24", 192], ["🍪", "Galletas surtidas", "Caja x24", 72], ["🍫", "Chocolate barra", "Display x30", 90], ["🍝", "Fideo spaghetti 400 g", "Fardo x20", 110], ["🛢️", "Aceite vegetal 900 ml", "Caja x12", 168], ["🍚", "Arroz grano de oro 1 kg", "Fardo x10", 95], ["🧻", "Papel higiénico x4", "Fardo x12", 120]]
  .map(([em, name, pres, price], i) => ({ id: "p" + i, em, name, pres, price }));
const SELLERS = [["Wilson Copa", "Zona Sur"], ["Mónica Ayala", "Centro"], ["Freddy Lima", "El Alto"]];

function seed() {
  const C = [["Tienda Doña Rosa", "Zona Sur", "Calle 21 de Calacoto", 0], ["Minimarket El Sol", "Zona Sur", "Av. Ballivián #1200", 380], ["Abarrotes Mi Bolivia", "Zona Sur", "Achumani, calle 5", 0], ["Kiosco Las Lomas", "Zona Sur", "Irpavi II", 120], ["Snack Universitario", "Centro", "Av. Villazón", 0], ["Tienda Don Lucho", "Centro", "Calle Comercio", 640], ["Licorería La Cumbre", "El Alto", "Ceja, Av. 6 de Marzo", 0], ["Comercial Andrade", "El Alto", "Ciudad Satélite", 1250]]
    .map(([name, zone, addr, debt], i) => ({ id: "c" + i, name, zone, addr, debt }));
  const r = U.rng(12), orders = [];
  for (let i = 0; i < 9; i++) { const c = C[Math.floor(r() * C.length)], s = SELLERS.findIndex(x => x[1] === c.zone), items = [...Array(1 + Math.floor(r() * 3))].map(() => ({ id: PRODS[Math.floor(r() * PRODS.length)].id, q: 1 + Math.floor(r() * 4) })); orders.push({ id: "PV-" + (2200 + i), cid: c.id, seller: s < 0 ? 0 : s, items, t: Date.now() - (9 - i) * 41 * 60e3, st: i < 4 ? "Entregado" : i < 7 ? "En reparto" : "Nuevo" }); }
  return { clients: C, orders: orders.reverse(), offline: false, queue: [], cart: {}, cid: null, step: "clientes", seq: 2210, notifs: [] };
}
const Cl = (S, id) => S.clients.find(c => c.id === id);
const Pr = id => PRODS.find(p => p.id === id);
const ordTot = o => U.sum(o.items, i => Pr(i.id).price * i.q);

/* ---------- App del vendedor (dentro del celular) ---------- */
function appHTML(S) {
  const head = (t, sub, back) => `<div class="app-h"><div class="row">${back ? `<button class="ibtn" style="background:rgba(255,255,255,.18);border:0;color:#fff;width:34px;height:34px" data-act="back">${UI.icon("left", "sm")}</button>` : ""}<div class="grow"><small>${sub}</small><div style="font-weight:800;font-size:17px">${t}</div></div><button class="net ${S.offline ? "off" : ""}" data-act="net">${UI.icon(S.offline ? "wifioff" : "wifi")}${S.offline ? "Sin señal" : "En línea"}</button></div></div>`;
  const queue = S.queue.length ? `<div class="queue">${UI.icon("clock", "sm")}<span class="grow">${S.queue.length} pedido${S.queue.length > 1 ? "s" : ""} guardado${S.queue.length > 1 ? "s" : ""} en el celular. Se enviarán al volver la señal.</span></div>` : "";
  if (S.step === "clientes") {
    const mine = S.clients.filter(c => c.zone === "Zona Sur");
    return `${head("Mi ruta de hoy", "Wilson Copa · Zona Sur")}<div class="app-b">${queue}${mine.map(c => { const done = S.orders.some(o => o.cid === c.id && o.t > U.day(0) && o.seller === 0) || S.queue.some(o => o.cid === c.id); return `<button class="cl" data-act="pickC" data-id="${c.id}">${UI.av(c.name)}<div class="grow"><b style="font-size:14px">${c.name}</b><br><small class="muted">${c.addr}</small>${c.debt ? `<br><small style="color:var(--c-warn);font-weight:600">Debe ${U.bs(c.debt)}</small>` : ""}</div>${done ? UI.badge("✓", "ok") : UI.icon("right", "sm")}</button>`; }).join("")}</div>`;
  }
  const c = Cl(S, S.cid), n = U.sum(Object.values(S.cart)), tot = U.sum(Object.entries(S.cart), ([id, q]) => Pr(id).price * q);
  return `${head(c.name, "Tomando pedido", true)}<div class="app-b" style="padding-bottom:0">${queue}${c.debt ? `<div class="queue" style="background:var(--t-bad);border-color:var(--t-bad-b);color:var(--c-bad)">${UI.icon("alert", "sm")}Saldo pendiente: ${U.bs(c.debt)}</div>` : ""}
    ${PRODS.map(p => `<div class="pr">${UI.thumb(p.em, p.name, { cls: "em" })}<div class="grow" style="min-width:0"><b style="font-size:13px">${p.name}</b><br><small class="muted">${p.pres} · ${U.bs(p.price)}</small></div>${S.cart[p.id] ? UI.qty("cq", p.id, S.cart[p.id]) : `<button class="btn sm soft icon" data-act="cq" data-id="${p.id}" data-d="1">${UI.icon("plus", "sm")}</button>`}</div>`).join("")}</div>
    <div class="pbar"><div class="grow"><small class="muted">${n} bultos</small><br><b style="font-size:18px">${U.bs(tot)}</b></div><button class="btn" data-act="send" ${n ? "" : "disabled"}>${UI.icon(S.offline ? "clock" : "send", "sm")}${S.offline ? "Guardar" : "Enviar pedido"}</button></div>`;
}
/* Mapa de la zona: el camión recorre la ruta y cada tienda se marca al pasar */
const RT = "M28 196 C70 188 92 150 140 140 S205 72 252 84 S332 142 366 112 S392 46 402 30";
function routeMap() {
  const blocks = []; for (let x = 0; x < 7; x++) for (let y = 0; y < 4; y++) if ((x * 3 + y) % 5) blocks.push(`<rect x="${x * 60 + 6}" y="${y * 58 + 6}" width="${46 + (x % 2) * 4}" height="44" rx="6"/>`);
  return `<div class="rmap"><svg viewBox="0 0 420 230" aria-label="Mapa de la ruta del vendedor">
    <rect class="m-bg" width="420" height="230" rx="14"/><g class="m-bl">${blocks.join("")}</g>
    <path class="m-river" d="M-10 214 C80 186 140 226 230 204 S360 170 430 192"/><circle class="m-park" cx="334" cy="56" r="30"/>
    <path class="m-av" d="M0 122 H420 M146 0 V230 M296 0 V230"/>
    <path id="rt" class="m-rt" d="${RT}"/><path class="m-rt2" d="${RT}"/><g id="stops"></g>
    <g class="truck"><animateMotion dur="16s" repeatCount="indefinite" rotate="auto"><mpath href="#rt"/></animateMotion>
      <g transform="translate(-15 -9)"><rect x="0" y="2" width="20" height="14" rx="2" class="tb"/><rect x="20" y="5" width="9" height="11" rx="2" class="tc"/><circle cx="6" cy="17" r="2.6" class="tw"/><circle cx="23" cy="17" r="2.6" class="tw"/></g></g>
  </svg></div>`;
}
function stopsPaint(S) {
  const p = document.getElementById("rt"), g = document.getElementById("stops"); if (!p || !g) return;
  const L = p.getTotalLength(), mine = S.clients.filter(c => c.zone === "Zona Sur");
  g.innerHTML = mine.map((c, i) => { const f = (i + 1) / (mine.length + 1), pt = p.getPointAtLength(L * f); return `<g transform="translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})" class="stop"><circle r="7" style="animation-delay:${(f * 16).toFixed(2)}s"/><text y="-12">${U.esc(c.name.split(" ").slice(0, 2).join(" "))}</text></g>`; }).join("");
}
function vRuta(S) {
  return `<div class="split"><div>${UI.phone(appHTML(S), "papp")}<p class="small muted" style="text-align:center;margin-top:12px">App del vendedor · prueba quitar la señal 📶</p></div>
    <div class="col" style="gap:20px">${UI.tip("<b>Así funciona:</b> el vendedor toma el pedido en la tienda y <b>aparece al instante en la oficina</b>. Si no hay señal, el pedido se guarda en el celular y se envía solo cuando vuelve.")}
      ${UI.card("Oficina · pedidos en vivo", `<div class="list feed" id="feed">${feedHTML(S)}</div>`, { sub: "Se actualiza solo", act: `<span class="badge ok">● En vivo</span>` })}
      ${UI.card("Ruta en vivo · Zona Sur", routeMap(), { sub: "Wilson Copa · GPS del celular del vendedor", act: `<span class="badge info">${UI.icon("truck", "emo")} En camino</span>` })}</div></div>`;
}
const feedHTML = S => [...S.orders].sort((a, b) => b.t - a.t).slice(0, 7).map(o => `<div class="li">${UI.av(SELLERS[o.seller][0])}<div class="grow"><b>${Cl(S, o.cid).name}</b><small>${SELLERS[o.seller][0]} · ${o.items.length} producto${o.items.length > 1 ? "s" : ""} · ${U.ago(o.t)}${o.sync ? " · sincronizado" : ""}</small></div><b>${U.bs(ordTot(o))}</b></div>`).join("");
function paintApp(S) { App.save(); App.patch("#papp", appHTML(S)); App.patch("#feed", feedHTML(S)); }

/* ---------- Oficina ---------- */
function vPedidos(S) {
  const STT = { Nuevo: "info", "En reparto": "warn", Entregado: "ok" };
  return `<div class="card p0"><div class="card-h"><div><h3>Pedidos de hoy</h3><div class="muted">${S.orders.length} pedidos · ${U.bs(U.sum(S.orders, ordTot))}</div></div><div class="sp"></div><button class="btn sm ghost" data-act="route">${UI.icon("truck", "sm")}Armar reparto</button></div>${UI.table([
    { l: "N°", f: o => `<b>${o.id}</b><br><small class="muted">${U.time(o.t)}</small>` },
    { l: "Cliente", f: o => UI.person(Cl(S, o.cid).name, Cl(S, o.cid).zone) },
    { l: "Vendedor", f: o => SELLERS[o.seller][0], cls: "hide-sm" },
    { l: "Total", f: o => `<b>${U.bs(ordTot(o))}</b>` },
    { l: "Estado", f: o => `<button class="badge ${STT[o.st]}" style="border:0;cursor:pointer" data-act="ost" data-id="${o.id}">${o.st}</button>` },
  ], [...S.orders].sort((a, b) => b.t - a.t))}</div>`;
}
function vCobrar(S) {
  const deb = S.clients.filter(c => c.debt).sort((a, b) => b.debt - a.debt);
  return `${UI.kpis([{ label: "Total por cobrar", value: U.bs(U.sum(deb, c => c.debt)), delta: deb.length + " clientes", tone: "neu", ic: "cash" }, { label: "Vencido (+15 días)", value: U.bs(1250), tone: "neg", delta: "1 cliente", ic: "alert", color: "#dc2626" }, { label: "Cobrado hoy", value: U.bs(2180), delta: "▲ 6%", ic: "check" }, { label: "Días promedio de cobro", value: "9", ic: "clock" }])}
    <div class="card p0"><div class="card-h"><h3>Cuentas por cobrar</h3></div>${UI.table([
      { l: "Cliente", f: c => UI.person(c.name, c.addr) }, { l: "Zona", f: c => c.zone, cls: "hide-sm" },
      { l: "Saldo", f: c => `<b>${U.bs(c.debt)}</b>` }, { l: "", f: c => `<button class="btn sm" data-act="collect" data-id="${c.id}">Registrar cobro</button>`, cls: "right" },
    ], deb, { empty: "Todo cobrado 🎉" })}</div>`;
}
function vRep(S) {
  const by = SELLERS.map((s, i) => ({ s, v: U.sum(S.orders.filter(o => o.seller === i), ordTot) + [6200, 4800, 5400][i], n: S.orders.filter(o => o.seller === i).length + [14, 11, 12][i] }));
  const top = PRODS.map(p => ({ p, q: U.sum(S.orders.flatMap(o => o.items).filter(i => i.id === p.id), i => i.q) })).sort((a, b) => b.q - a.q).slice(0, 5);
  return `<div class="g g3">${by.map(({ s, v, n }) => UI.card("", `<div class="row">${UI.av(s[0])}<div class="grow"><b>${s[0]}</b><div class="small muted">${s[1]}</div></div></div><div class="row mt" style="justify-content:space-between"><div><small class="muted">Vendido hoy</small><div style="font-size:22px;font-weight:800">${U.bs(v)}</div></div><div class="right"><small class="muted">Pedidos</small><div style="font-size:22px;font-weight:800">${n}</div></div></div>${UI.prog(v / 80, "var(--a)")}<small class="muted">Meta diaria: ${U.bs(8000)}</small>`)).join("")}</div>
    <div class="g g2">${UI.card("Ventas por día", UI.bars(U.DAYS.slice(1).concat(U.DAYS[0]).slice(0, 6).map((d, i) => ({ l: d, v: [14200, 16800, 15100, 18900, 21400, 12600][i] })), { h: 220, fmt: v => U.bs(v) }))}
    ${UI.card("Productos más pedidos hoy", `<div class="list">${top.map(({ p, q }) => `<div class="li">${UI.thumb(p.em, p.name)}<div class="grow"><b>${p.name}</b><small>${p.pres}</small></div><b>${q} bultos</b></div>`).join("")}</div>`)}</div>`;
}

/* ---------- Acciones ---------- */
const actions = {
  pickC(S, el) { S.cid = el.dataset.id; S.cart = {}; S.step = "pedido"; paintApp(S); },
  back(S) { S.step = "clientes"; paintApp(S); },
  cq(S, el) { const id = el.dataset.id; S.cart[id] = Math.max(0, (S.cart[id] || 0) + +el.dataset.d); if (!S.cart[id]) delete S.cart[id]; App.save(); const sc = document.querySelector("#papp").scrollTop; App.patch("#papp", appHTML(S)); document.querySelector("#papp").scrollTop = sc; },
  send(S) {
    const o = { id: "PV-" + S.seq++, cid: S.cid, seller: 0, items: Object.entries(S.cart).map(([id, q]) => ({ id, q })), t: Date.now(), st: "Nuevo" };
    S.cart = {}; S.step = "clientes";
    if (S.offline) { S.queue.push(o); UI.toast("Sin señal: pedido guardado en el celular", "warn", "wifioff"); }
    else { S.orders.push(o); App.notify(`Nuevo pedido de ${Cl(S, o.cid).name} · ${U.bs(ordTot(o))}`, "ok", "cart"); }
    paintApp(S); App.paintChrome();
  },
  net(S) {
    S.offline = !S.offline;
    if (!S.offline && S.queue.length) { const n = S.queue.length; S.queue.forEach(o => { o.sync = true; o.t = Date.now(); S.orders.push(o); }); S.queue = []; setTimeout(() => App.notify(`Señal recuperada: ${n} pedido${n > 1 ? "s" : ""} sincronizado${n > 1 ? "s" : ""}`, "ok", "wifi"), 300); }
    else UI.toast(S.offline ? "Modo sin señal activado (el vendedor sigue trabajando)" : "En línea", S.offline ? "warn" : "ok", S.offline ? "wifioff" : "wifi");
    paintApp(S); App.paintChrome();
  },
  ost(S, el) { const o = S.orders.find(x => x.id === el.dataset.id), k = ["Nuevo", "En reparto", "Entregado"]; o.st = k[(k.indexOf(o.st) + 1) % 3]; App.update(); },
  route(S) { const n = S.orders.filter(o => o.st === "Nuevo"); n.forEach(o => o.st = "En reparto"); App.update(); App.notify(n.length ? `${n.length} pedidos asignados al camión de reparto` : "No hay pedidos nuevos para repartir", n.length ? "ok" : "info", "truck"); },
  collect(S, el) { const c = Cl(S, el.dataset.id); UI.modal({ title: "Cobro · " + c.name, body: `<form id="cf" data-submit="doCollect" class="form"><input type="hidden" name="id" value="${c.id}"><label class="fld full"><span>Monto (saldo ${U.bs(c.debt)})</span><input class="in" name="v" type="number" value="${c.debt}" required style="font-size:20px;font-weight:700"></label></form>`, foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="cf">Registrar</button>` }); },
  doCollect(S, d) { const c = Cl(S, d.id), v = Math.min(c.debt, +d.v); c.debt -= v; UI.close(); App.update(); App.notify(`Cobro de ${U.bs(v)} a ${c.name}`, "ok", "cash"); },
};

App.init({
  id: "preventa", name: "PreventaGo", biz: "Distribuidora Andina", kind: "app de preventa para distribuidoras", logo: "truck",
  a: "#22c55e", a2: "#14b8a6", user: ["Sandra Huanca", "Administración"],
  pals: [["Naranja ruta", "#f97316", "#f59e0b"], ["Azul", "#3b82f6", "#06b6d4"], ["Lima", "#84cc16", "#22c55e"], ["Rojo", "#ef4444", "#f97316"]],
  fonts: [["Manrope"], ["Inter", "Inter:wght@400;500;600;700;800"], ["Figtree", "Figtree:wght@400;500;600;700;800"]],
  layout: (c, B) => `<div class="pv-app"><aside class="pv-side"><div class="pv-brand">${B.logo()}<div><b>${c.name}</b><small>${c.biz}</small></div></div>
    <div><div class="pv-route">Ruta de trabajo</div>${B.nav("pv-nav")}</div><div class="pv-live"><b>Vendedores en ruta</b>${SELLERS.map(s => `<div><i></i>${s[0]} · ${s[1]}</div>`).join("")}</div></aside>
    <div class="pv-main"><header class="pv-top"><div class="grow"><small>${B.date}</small>${B.title()}</div>${B.cust()}${B.bell()}${B.me()}</header>${B.view()}</div></div>${B.tabbar()}`,
  seed, actions,
  nav: [
    { id: "ruta", label: "Vendedor en ruta", short: "Ruta", ic: "phone", title: "App del vendedor + oficina", view: vRuta, after: stopsPaint },
    { id: "pedidos", label: "Pedidos", ic: "list", view: vPedidos, count: S => S.orders.filter(o => o.st === "Nuevo").length },
    { id: "cobrar", label: "Por cobrar", short: "Cobrar", ic: "cash", title: "Cuentas por cobrar", view: vCobrar },
    { id: "reportes", label: "Reportes", ic: "chart", title: "Vendedores y productos", view: vRep },
  ],
});

/* Pedidos de los otros vendedores llegando en vivo */
setInterval(() => {
  const S = App.S; if (!S || document.hidden) return;
  const others = S.clients.filter(c => c.zone !== "Zona Sur"), c = others[Math.floor(Math.random() * others.length)];
  const o = { id: "PV-" + S.seq++, cid: c.id, seller: SELLERS.findIndex(s => s[1] === c.zone), items: [{ id: PRODS[Math.floor(Math.random() * 12)].id, q: 1 + Math.floor(Math.random() * 5) }], t: Date.now(), st: "Nuevo" };
  S.orders.push(o); App.save(); App.patch("#feed", feedHTML(S)); App.paintChrome();
}, 25000);
