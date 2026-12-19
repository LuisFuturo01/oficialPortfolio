/* TallerPro · Órdenes de trabajo, historial por placa y avisos al cliente para talleres mecánicos */
const ST = [["rec", "Recibido", "#94a3b8"], ["diag", "Diagnóstico", "#f59e0b"], ["rep", "En reparación", "#3b82f6"], ["ok", "Listo para entregar", "#22c55e"]];
const MECS = ["Jhonny Quispe", "Raúl Condori", "Marco Ticona"];
const PARTS = [["Aceite 15W40 (galón)", 140], ["Filtro de aceite", 45], ["Filtro de aire", 60], ["Pastillas de freno (juego)", 220], ["Disco de freno", 310], ["Bujías (juego x4)", 160], ["Batería 12V 65Ah", 780], ["Amortiguador delantero", 420], ["Correa de distribución", 380], ["Líquido de frenos", 55], ["Refrigerante (galón)", 85]];

function seed() {
  const V = [
    ["2847-KTD", "Toyota", "Corolla", 2015, "Gris", "Andrés Vargas", "70612233", 148200],
    ["3511-LPR", "Suzuki", "Swift", 2019, "Rojo", "María Choque", "76598812", 62300],
    ["1905-GHN", "Nissan", "Frontier", 2012, "Blanco", "Transportes Illampu", "72011456", 231400],
    ["4102-PSX", "Hyundai", "Tucson", 2021, "Negro", "Carla Gutiérrez", "71234098", 38900],
    ["2290-BCD", "Toyota", "Hilux", 2017, "Plata", "Constructora Sajama", "67102233", 176000],
    ["3876-NXM", "Kia", "Rio", 2018, "Azul", "Fernando Mita", "79811234", 94500],
    ["1544-FTR", "Mitsubishi", "L200", 2014, "Blanco", "Jaime Rojas", "73345120", 205800],
  ].map(([plate, brand, model, year, color, owner, tel, km]) => ({ plate, brand, model, year, color, owner, tel, km }));
  const mk = (n, plate, st, prob, parts, labor, mec, h, paid = false) => ({ id: "OT-" + n, plate, st, prob, parts: parts.map(([i, q]) => ({ name: PARTS[i][0], price: PARTS[i][1], q })), labor, mec, t: Date.now() - h * 3600e3, paid, notes: [] });
  const orders = [
    mk(1048, "2847-KTD", "rec", "Ruido al frenar y vibración en el volante", [], 0, MECS[0], 1),
    mk(1047, "3511-LPR", "diag", "Mantenimiento de 60.000 km", [[0, 1], [1, 1], [2, 1], [5, 1]], 180, MECS[1], 4),
    mk(1046, "1905-GHN", "rep", "Cambio de amortiguadores delanteros", [[7, 2]], 250, MECS[2], 26),
    mk(1045, "4102-PSX", "rep", "Revisión de luces de tablero (check engine)", [[5, 1]], 150, MECS[0], 30),
    mk(1044, "2290-BCD", "ok", "Cambio de pastillas y discos de freno", [[3, 1], [4, 2], [9, 1]], 200, MECS[1], 50),
    mk(1043, "3876-NXM", "ok", "Batería descargada, no arranca", [[6, 1]], 50, MECS[2], 54, true),
  ];
  const hist = { "2847-KTD": [[-180, "Cambio de aceite y filtros", 345, 141000], [-400, "Cambio de correa de distribución", 820, 128500]], "2290-BCD": [[-120, "Mantenimiento 170.000 km", 690, 170000], [-300, "Alineado y balanceo", 180, 161000]], "1905-GHN": [[-90, "Cambio de embrague", 1450, 226000]], "3511-LPR": [[-200, "Cambio de aceite", 245, 55000]] };
  return { vehicles: V, orders, hist: Object.fromEntries(Object.entries(hist).map(([k, v]) => [k, v.map(([d, s, c, km]) => ({ t: U.day(d), s, c, km }))])), seq: 1049, notifs: [] };
}
const V = (S, p) => S.vehicles.find(v => v.plate === p);
const O = (S, id) => S.orders.find(o => o.id === id);
const total = o => U.sum(o.parts, p => p.price * p.q) + o.labor;
const stName = k => ST.find(s => s[0] === k);

/* ---------- Vistas ---------- */
function vTablero(S) {
  return `<div class="row wrap" style="margin-bottom:16px"><div class="muted">${S.orders.length} vehículos en el taller · toca una orden para ver el detalle</div><div class="sp"></div><button class="btn" data-act="newOT">${UI.icon("plus", "sm")}Nueva orden</button></div>
  <div class="kb">${ST.map(([k, l, c]) => { const os = S.orders.filter(o => o.st === k); return `<div class="kcol"><h4><i style="background:${c}"></i>${l}<span>${os.length}</span></h4>${os.map(o => { const v = V(S, o.plate); return `<div class="ot" data-act="open" data-id="${o.id}"><div class="row" style="margin:0"><span class="plate">${o.plate}</span><div class="sp"></div><small class="muted">${o.id}</small></div><div class="car">${v.brand} ${v.model} ${v.year}</div><small class="muted">${U.esc(o.prob)}</small><div class="row">${UI.av(o.mec, "sm")}<small class="muted grow">${o.mec.split(" ")[0]} · ${U.ago(o.t)}</small>${total(o) ? `<b class="small">${U.bs(total(o))}</b>` : ""}</div></div>`; }).join("") || `<p class="small muted" style="text-align:center;padding:20px">Sin vehículos</p>`}</div>`; }).join("")}</div>`;
}
function otBody(S, o) {
  const v = V(S, o.plate), i = ST.findIndex(s => s[0] === o.st);
  return `<div class="vehicle"><div class="big">🚗</div><div class="grow"><b style="font-size:17px">${v.brand} ${v.model} ${v.year}</b><div class="row" style="margin-top:4px"><span class="plate">${v.plate}</span><small class="muted">${v.color} · ${U.num(v.km)} km</small></div></div></div>
    <p class="mt small"><b>Cliente:</b> ${U.esc(v.owner)} · ${v.tel}<br><b>Problema:</b> ${U.esc(o.prob)}<br><b>Mecánico:</b> ${o.mec}</p>
    <div class="stepper mt">${ST.map(([k, l], j) => `<button class="${j === i ? "on" : j < i ? "done" : ""}" data-act="st" data-id="${o.id}" data-v="${k}">${j < i ? "✓ " : ""}${l.split(" ")[0]}</button>`).join("")}</div>
    <div class="card-h" style="padding:0;margin-bottom:6px"><h3 style="font-size:14px">Repuestos y mano de obra</h3><div class="sp"></div><select class="in" style="width:auto;padding:6px 10px;font-size:12.5px" data-ch="addPart" data-id="${o.id}"><option value="">+ Agregar repuesto</option>${PARTS.map((p, j) => `<option value="${j}">${p[0]} · ${U.bs(p[1])}</option>`).join("")}</select></div>
    <div class="list">${o.parts.map((p, j) => `<div class="li" style="padding:8px 0"><span class="grow small">${p.q} × ${U.esc(p.name)}</span><b class="small">${U.bs(p.price * p.q)}</b><button class="btn sm ghost icon" data-act="rmPart" data-id="${o.id}" data-v="${j}">${UI.icon("x", "sm")}</button></div>`).join("") || `<p class="small muted">Aún no se agregaron repuestos.</p>`}
      <div class="li" style="padding:8px 0"><span class="grow small">Mano de obra</span><input class="in" type="number" value="${o.labor}" data-ch="labor" data-id="${o.id}" style="width:110px;padding:6px 10px;text-align:right"></div></div>
    <div class="row" style="justify-content:space-between;margin-top:14px"><b>Total</b><b style="font-size:24px">${U.bs(total(o))}</b></div>`;
}
function openOT(S, id) {
  const o = O(S, id);
  UI.modal({ wide: true, title: `Orden ${o.id}`, body: `<div id="otb">${otBody(S, o)}</div>`,
    foot: `<button class="btn ghost" data-act="wa" data-id="${o.id}">${UI.icon("msg", "sm")}Avisar al cliente</button>${o.st === "ok" ? `<button class="btn ok" data-act="deliver" data-id="${o.id}">${UI.icon("check", "sm")}Cobrar y entregar</button>` : `<button class="btn" data-act="next" data-id="${o.id}">${UI.icon("right", "sm")}Siguiente etapa</button>`}` });
}
function vVeh(S) {
  const q = S.ui.q || "";
  return `<div class="g g12" style="align-items:start"><div class="card">${UI.search("q", "Buscar por placa o cliente…", q)}<div class="list mt" id="vl">${vehList(S)}</div></div><div id="vd">${vehDetail(S)}</div></div>`;
}
function vehList(S) {
  const q = S.ui.q || "";
  return S.vehicles.filter(v => U.match(q, v.plate, v.owner, v.brand, v.model)).map(v => `<button class="li" data-act="veh" data-id="${v.plate}" style="width:100%;text-align:left;background:${S.ui.veh === v.plate ? "var(--soft)" : "none"};border-radius:12px;padding:10px"><span class="plate">${v.plate}</span><div class="grow"><b>${v.brand} ${v.model}</b><small>${U.esc(v.owner)}</small></div></button>`).join("");
}
/* Escáner: el auto se dibuja como plano, un haz lo recorre y se marcan las piezas atendidas */
const ZONES = [[/fren|pastilla|disco/i, "Frenos", 318, 124], [/aceite|filtro|motor|bujía|distribu|afin|mantenim/i, "Motor", 352, 88], [/amortig|suspens|rótula|alinea/i, "Suspensión", 102, 124], [/bater|eléctr|luz|luces|alternador/i, "Batería", 372, 100], [/refrig|radiad|temperat|calienta/i, "Refrigeración", 392, 96], [/llanta|neum|balance/i, "Llantas", 92, 138], [/embrag|caja|cambio/i, "Transmisión", 214, 112], [/aire acond|a\/c|aire/i, "Aire acond.", 250, 60]];
function carScan(h, cur) {
  const spots = []; [...cur.map(o => [o.prob, 1]), ...h.map(x => [x.s, 0])].forEach(([t, now]) => { const z = ZONES.find(z => z[0].test(t)); if (z && !spots.some(s => s[1] === z[1])) spots.push([...z, now]); });
  if (!spots.length) spots.push([0, "Revisión general", 352, 88, 0]);
  return `<div class="card scan"><div class="scan-h"><b>${UI.icon("scan", "sm")}Escáner del vehículo</b><span>${spots.length} zona${spots.length > 1 ? "s" : ""} con historial</span></div>
    <svg viewBox="0 0 420 170" class="carsvg" aria-label="Plano del vehículo">
      <defs><linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="var(--a)" stop-opacity="0"/><stop offset=".8" stop-color="var(--a)" stop-opacity=".35"/><stop offset="1" stop-color="var(--a)" stop-opacity=".9"/></linearGradient></defs>
      <ellipse cx="212" cy="152" rx="190" ry="7" class="gnd"/>
      <path class="ln body" d="M22 118 L22 96 Q24 84 44 80 L104 72 L150 40 Q160 34 176 34 L262 34 Q280 34 292 44 L328 72 L372 78 Q394 82 398 100 L398 118 Q398 124 390 124 L352 124 A34 34 0 0 0 284 124 L136 124 A34 34 0 0 0 68 124 L30 124 Q22 124 22 118 Z"/>
      <path class="ln" d="M160 44 L206 44 L206 70 L126 70 Z M214 44 L260 44 Q274 44 284 52 L302 70 L214 70 Z M210 74 L210 118 M384 88 L397 91 M24 98 L34 98"/>
      <circle class="ln wh" cx="102" cy="124" r="26"/><circle class="ln wh" cx="318" cy="124" r="26"/><circle class="ln" cx="102" cy="124" r="9"/><circle class="ln" cx="318" cy="124" r="9"/>
      <rect class="sweep" x="-60" y="20" width="60" height="120" fill="url(#beam)"/>
      ${spots.map(([, l, x, y, now], i) => `<g class="hs ${now ? "now" : ""}" style="--d:${1.5 + i * .35}s" transform="translate(${x} ${y})"><circle r="14" class="pl"/><circle r="5" class="pt"/><text x="${x > 300 ? -12 : 12}" y="-12" text-anchor="${x > 300 ? "end" : "start"}">${l}${now ? " · en curso" : ""}</text></g>`).join("")}
    </svg></div>`;
}
function vehDetail(S) {
  const v = V(S, S.ui.veh || S.vehicles[0].plate), h = S.hist[v.plate] || [], cur = S.orders.filter(o => o.plate === v.plate);
  const next = (Math.floor(v.km / 10000) + 1) * 10000;
  return `${carScan(h, cur)}${UI.card("", `<div class="vehicle"><div class="big">🚙</div><div class="grow"><b style="font-size:20px">${v.brand} ${v.model} ${v.year}</b><div class="row" style="margin-top:6px"><span class="plate">${v.plate}</span><small class="muted">${v.color} · ${U.num(v.km)} km</small></div></div></div>
    <div class="g g3 mt">${[["Cliente", v.owner], ["Teléfono", v.tel], ["Visitas", h.length + cur.length]].map(([l, x]) => `<div><small class="muted">${l}</small><div class="b">${U.esc(String(x))}</div></div>`).join("")}</div>
    <div class="tip mt">${UI.icon("bell")}<div>Próximo mantenimiento a los <b>${U.num(next)} km</b> (faltan ${U.num(next - v.km)} km). El sistema le avisará al cliente por WhatsApp.</div></div>`)}
    ${UI.card("Historial del vehículo", `<div class="tl">${cur.map(o => `<div><b>${U.esc(o.prob)}</b> ${UI.badge(stName(o.st)[1], "info")}<br><small class="muted">${U.date(o.t)} · ${o.id} · en curso</small></div>`).join("")}${h.map(x => `<div><b>${U.esc(x.s)}</b><br><small class="muted">${U.date(x.t, { day: "2-digit", month: "short", year: "numeric" })} · ${U.num(x.km)} km · ${U.bs(x.c)}</small></div>`).join("") || `<p class="small muted">Primera visita</p>`}</div>`)}`;
}
function vCobros(S) {
  const pend = S.orders.filter(o => !o.paid && total(o) > 0), done = S.orders.filter(o => o.paid);
  return `${UI.kpis([
    { label: "Por cobrar", value: U.bs(U.sum(pend, total)), delta: pend.length + " órdenes", tone: "neu", ic: "cash" },
    { label: "Cobrado esta semana", value: U.bs(U.sum(done, total) + 8420), delta: "▲ 14%", ic: "trend" },
    { label: "Vehículos en taller", value: S.orders.filter(o => o.st !== "ok").length, ic: "car" },
    { label: "Listos para entregar", value: S.orders.filter(o => o.st === "ok").length, ic: "check" },
  ])}<div class="card p0"><div class="card-h"><h3>Órdenes</h3></div>${UI.table([
    { l: "Orden", f: o => `<b>${o.id}</b><br><small class="muted">${U.date(o.t)}</small>` },
    { l: "Vehículo", f: o => `<span class="plate">${o.plate}</span><br><small class="muted">${V(S, o.plate).owner}</small>` },
    { l: "Etapa", f: o => UI.badge(stName(o.st)[1], o.st === "ok" ? "ok" : "info"), cls: "hide-sm" },
    { l: "Total", f: o => `<b>${U.bs(total(o))}</b>` },
    { l: "Pago", f: o => o.paid ? UI.badge("Pagado", "ok") : UI.badge("Pendiente", "warn") },
  ], [...S.orders].sort((a, b) => a.paid - b.paid), { click: "open" })}</div>`;
}
function vInicio(S) {
  const r = U.rng(9), week = [...Array(7)].map((_, i) => ({ l: U.DAYS[new Date(U.day(i - 6)).getDay()], v: Math.round(1800 + r() * 2600) }));
  const svc = [["Mantenimiento", 38, "#3b82f6"], ["Frenos", 22, "#6366f1"], ["Suspensión", 15, "#22c55e"], ["Eléctrico", 14, "#f59e0b"], ["Motor", 11, "#ef4444"]];
  return `${UI.kpis([
    { label: "Ingresos del mes", value: U.bs(48620), delta: "▲ 11% vs. mes pasado", ic: "cash" },
    { label: "Órdenes del mes", value: 64, delta: "▲ 9", ic: "clip" },
    { label: "Ticket promedio", value: U.bs(760), ic: "receipt" },
    { label: "Tiempo promedio", value: "1,8 días", delta: "por vehículo", tone: "neu", ic: "clock" },
  ])}<div class="g g21">${UI.card("Ingresos de la semana", UI.bars(week, { h: 230, fmt: v => U.bs(v) }))}${UI.card("Tipos de trabajo", UI.donut(svc.map(([l, v, c]) => ({ l, v, c })), { center: "64", sub: "órdenes" }))}</div>
  ${UI.card("Productividad por mecánico", `<div class="list">${MECS.map((m, i) => `<div class="li">${UI.av(m)}<div class="grow"><b>${m}</b><small>${[24, 21, 19][i]} órdenes este mes</small>${UI.prog([92, 80, 73][i])}</div><b>${U.bs([18400, 16100, 14120][i])}</b></div>`).join("")}</div>`)}`;
}

/* ---------- Acciones ---------- */
const reOT = (S, o) => { App.save(); App.patch("#otb", otBody(S, o)); };
const actions = {
  open(S, el) { openOT(S, el.dataset.id); },
  st(S, el) { const o = O(S, el.dataset.id); o.st = el.dataset.v; App.update(); openOT(S, o.id); if (o.st === "ok") App.notify(`${o.plate} está listo para entregar`, "ok", "check"); },
  next(S, el) { const o = O(S, el.dataset.id), i = ST.findIndex(s => s[0] === o.st); o.st = ST[Math.min(3, i + 1)][0]; App.update(); openOT(S, o.id); UI.toast(`${o.plate} → ${stName(o.st)[1]}`, "ok", "right"); if (o.st === "ok") App.notify(`${o.plate} está listo para entregar`, "ok", "check"); },
  addPart(S, el) { if (el.value === "") return; const o = O(S, el.dataset.id), p = PARTS[+el.value], ex = o.parts.find(x => x.name === p[0]); if (ex) ex.q++; else o.parts.push({ name: p[0], price: p[1], q: 1 }); reOT(S, o); },
  rmPart(S, el) { const o = O(S, el.dataset.id); o.parts.splice(+el.dataset.v, 1); reOT(S, o); },
  labor(S, el) { const o = O(S, el.dataset.id); o.labor = +el.value || 0; reOT(S, o); },
  wa(S, el) {
    const o = O(S, el.dataset.id), v = V(S, o.plate);
    const msg = o.st === "ok" ? `Hola ${v.owner.split(" ")[0]} 👋, le escribimos de Taller AutoMax. Su ${v.brand} ${v.model} (${v.plate}) ya está LISTO ✅. Total: ${U.bs(total(o))}. Puede recogerlo hoy hasta las 19:00.` : `Hola ${v.owner.split(" ")[0]} 👋, le escribimos de Taller AutoMax. Su ${v.brand} ${v.model} (${v.plate}) está en etapa: ${stName(o.st)[1]}. ${o.parts.length ? `Presupuesto: ${U.bs(total(o))}. ¿Nos confirma para continuar?` : "Le avisaremos apenas tengamos el diagnóstico."}`;
    UI.modal({ title: "Mensaje para el cliente", body: `<div style="background:#e7fbe9;border-radius:14px;padding:14px;font-size:14px">${U.esc(msg)}</div><p class="small muted mt">Se envía al ${v.tel} por WhatsApp.</p>`, foot: `<button class="btn ghost" data-act="open" data-id="${o.id}">Volver</button><button class="btn" data-act="sentWa">${UI.icon("send", "sm")}Enviar por WhatsApp</button>` });
  },
  sentWa() { UI.close(); App.notify("Aviso enviado al cliente", "ok", "msg"); },
  deliver(S, el) { const o = O(S, el.dataset.id), v = V(S, o.plate); o.paid = true; (S.hist[o.plate] = S.hist[o.plate] || []).unshift({ t: Date.now(), s: o.prob, c: total(o), km: v.km }); S.orders = S.orders.filter(x => x !== o); UI.close(); App.update(); App.notify(`${o.plate} entregado · cobrado ${U.bs(total(o))}`, "ok", "cash"); },
  newOT(S) {
    UI.modal({ title: "Nueva orden de trabajo", body: `<form id="nf" data-submit="saveOT" class="form">
      <label class="fld"><span>Placa</span><input class="in" name="plate" required placeholder="1234-ABC" style="text-transform:uppercase" list="pl"><datalist id="pl">${S.vehicles.map(v => `<option value="${v.plate}">${v.brand} ${v.model} · ${v.owner}</option>`).join("")}</datalist></label>
      <label class="fld"><span>Kilometraje</span><input class="in" name="km" type="number" placeholder="Ej. 98000"></label>
      <label class="fld"><span>Marca y modelo</span><input class="in" name="car" placeholder="Solo si es nuevo"></label>
      <label class="fld"><span>Cliente</span><input class="in" name="owner" placeholder="Solo si es nuevo"></label>
      <label class="fld full"><span>¿Qué problema tiene?</span><textarea class="in" name="prob" rows="3" required placeholder="Ej. Ruido en la suspensión delantera"></textarea></label>
      <label class="fld full"><span>Mecánico</span><select class="in" name="mec">${MECS.map(m => `<option>${m}</option>`).join("")}</select></label></form>`,
      foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="nf">${UI.icon("check", "sm")}Crear orden</button>` });
  },
  saveOT(S, d) {
    const plate = d.plate.toUpperCase().trim();
    if (!V(S, plate)) { const [brand, ...m] = (d.car || "Vehículo nuevo").split(" "); S.vehicles.push({ plate, brand, model: m.join(" "), year: 2016, color: "—", owner: d.owner || "Cliente nuevo", tel: "—", km: +d.km || 0 }); }
    else if (+d.km) V(S, plate).km = +d.km;
    S.orders.unshift({ id: "OT-" + S.seq++, plate, st: "rec", prob: d.prob, parts: [], labor: 0, mec: d.mec, t: Date.now(), paid: false, notes: [] });
    UI.close(); location.hash = "tablero"; App.update(); App.notify(`Orden creada para ${plate}`, "ok", "clip");
  },
  q(S, el) { S.ui.q = el.value; App.patch("#vl", vehList(S)); },
  veh(S, el) { S.ui.veh = el.dataset.id; App.patch("#vl", vehList(S)); App.patch("#vd", vehDetail(S)); if (innerWidth < 920) document.getElementById("vd").scrollIntoView({ behavior: "smooth" }); },
};

App.init({
  id: "taller", name: "TallerPro", biz: "Taller AutoMax", kind: "sistema para talleres mecánicos", logo: "car",
  a: "#3b82f6", a2: "#06b6d4", user: ["Gonzalo Pérez", "Jefe de taller"], mode: "dark",
  pals: [["Naranja", "#f97316", "#fb923c"], ["Rojo", "#ef4444", "#f43f5e"], ["Verde", "#22c55e", "#84cc16"], ["Amarillo", "#eab308", "#f59e0b"]],
  fonts: [["Chakra Petch"], ["Rajdhani", "Rajdhani:wght@500;600;700"], ["Exo 2", "Exo+2:wght@400;500;600;700"]],
  layout: (c, B) => `<div class="tp-app"><aside class="tp-side"><div class="tp-brand">${B.logo()}<div><b>${c.name}</b><small>${c.biz} · v2.6</small></div></div>
    <div><div class="tp-lbl">// MÓDULOS</div>${B.nav("tp-nav")}</div><div class="tp-bays"><h5>BAHÍAS DE TRABAJO</h5><div class="b" id="bays"></div></div></aside>
    <div class="tp-main"><header class="tp-top"><div class="grow"><div class="tp-crumb">${c.biz} / <b id="crumb"></b></div>${B.title()}</div>${B.cust()}${B.bell()}${B.me()}</header>${B.view()}</div></div>${B.tabbar()}`,
  chrome: (S, cur) => { const n = S.orders.filter(o => o.st === "rep" || o.st === "diag").length, b = document.getElementById("bays"); if (b) b.innerHTML = [1, 2, 3, 4].map(i => `<i class="${i <= n ? "on" : ""}">B${i}</i>`).join(""); const cr = document.getElementById("crumb"); if (cr) cr.textContent = cur.label.toUpperCase(); },
  seed, actions,
  nav: [
    { id: "tablero", label: "Tablero", ic: "grid", title: "Vehículos en el taller", view: vTablero, count: S => S.orders.filter(o => o.st === "rec").length },
    { id: "vehiculos", label: "Vehículos", ic: "car", title: "Historial por placa", view: vVeh },
    { id: "cobros", label: "Órdenes y cobros", short: "Cobros", ic: "cash", view: vCobros },
    { id: "inicio", label: "Resumen", ic: "chart", title: "Resumen del taller", view: vInicio },
  ],
});
