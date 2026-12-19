/* StudioBook · Reservas online, agenda por estilista, caja y comisiones para salones y barberías */
const SERV = [["✂️", "Corte de cabello", 60, 30], ["💈", "Corte + barba", 90, 45], ["🧔", "Perfilado de barba", 40, 20], ["🎨", "Tinte completo", 280, 90], ["✨", "Mechas / balayage", 450, 120], ["💆", "Tratamiento de keratina", 380, 90], ["💅", "Manicure semipermanente", 120, 45], ["👰", "Peinado para evento", 200, 60]]
  .map(([em, name, price, min], i) => ({ id: "s" + i, em, name, price, min }));
const HRS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];

function seed() {
  const team = [["Valentina", "Colorista", 40, "🎨"], ["Mauricio", "Barbero", 50, "💈"], ["Daniela", "Estilista", 40, "✂️"], ["Cinthia", "Manicurista", 45, "💅"]].map(([name, role, pct, em], i) => ({ id: "e" + i, name, role, pct, em }));
  const clients = [["Gabriela Ríos", "Tinte rubio cenizo 9.1, sensible al amoníaco", 14], ["Luis Fernando Paz", "Corte degradado bajo, barba corta", 22], ["Ximena Durán", "Balayage caramelo, hidratación cada visita", 6], ["Pablo Aramayo", "Máquina 2 a los lados", 9], ["Carolina Vega", "Uñas francesas, forma almendra", 11], ["Andrea Salazar", "Ondas para eventos", 3]].map(([name, pref, visits], i) => ({ id: "c" + i, name, pref, visits, last: U.day(-(i * 6 + 4)) }));
  const B = []; const mk = (dd, h, e, c, s, paid) => B.push({ id: "B" + B.length, day: U.day(dd), h, e: "e" + e, c: clients[c]?.name || c, s: "s" + s, paid: !!paid, src: "Recepción" });
  mk(0, "09:00", 1, 1, 1, 1); mk(0, "10:00", 0, 0, 3, 1); mk(0, "10:00", 1, 3, 0, 1); mk(0, "11:00", 2, 5, 7); mk(0, "12:00", 3, 4, 6); mk(0, "14:00", 0, 2, 4); mk(0, "15:00", 1, "Marco Antonio", 1); mk(0, "16:00", 2, "Fabiola Céspedes", 5); mk(0, "17:00", 1, "Iván Torrico", 2); mk(0, "18:00", 3, "Lucía Mercado", 6);
  mk(1, "10:00", 0, "Rocío Alcázar", 3); mk(1, "11:00", 1, 1, 0); mk(1, "15:00", 2, 2, 5);
  return { team, clients, B, notifs: [], bk: { s: "s1", e: "e1", d: new Date().getHours() >= 17 ? 1 : 0, h: null } };
}
const Sv = id => SERV.find(s => s.id === id);
const Em = (S, id) => S.team.find(e => e.id === id);
const taken = (S, d, e, h) => S.B.some(b => b.day === U.day(d) && b.e === e && b.h === h);

/* ---------- Reserva online (celular del cliente) ---------- */
function bookHTML(S) {
  const k = S.bk;
  if (k.done) return `<div class="bk-h"><h3>Studio 13</h3><small style="opacity:.8">Reserva tu cita en 30 segundos</small></div><div class="done-bk"><div class="vip" data-tilt="20"><div class="vip-in shine holo"><small>Studio 13 · Cita confirmada</small><b>${Sv(k.done.s).name}</b><span>con ${Em(S, k.done.e).name}</span>
      <div class="vip-d"><div><small>Día</small><b>${U.date(k.done.day, { weekday: "short", day: "numeric", month: "short" })}</b></div><div><small>Hora</small><b>${k.done.h}</b></div></div><i class="vip-n">N.º ${String(S.B.length).padStart(4, "0")}</i></div></div><h3 style="margin-top:18px">¡Reserva confirmada!</h3><p class="small muted">Te enviamos la confirmación por WhatsApp y te recordaremos un día antes.</p><button class="btn block mt" data-act="bkAgain">Hacer otra reserva</button></div>`;
  return `<div class="bk-h"><h3>Studio 13</h3><small style="opacity:.8">Reserva tu cita en 30 segundos · ⭐ 4,9</small></div><div class="bk-b">
    <h4>1. Servicio</h4>${SERV.slice(0, 5).map(s => `<button class="opt ${k.s === s.id ? "on" : ""}" data-act="bk" data-k="s" data-v="${s.id}">${UI.thumb(s.em, s.name, { cls: "em" })}<span class="grow"><b>${s.name}</b><br><small class="muted">${s.min} min</small></span><b>${U.bs(s.price)}</b></button>`).join("")}
    <h4>2. ¿Con quién?</h4><div class="sty">${S.team.map(e => `<button class="${k.e === e.id ? "on" : ""}" data-act="bk" data-k="e" data-v="${e.id}">${UI.av(e.name)}${e.name}</button>`).join("")}</div>
    <h4>3. Día y hora</h4><div class="days2">${[0, 1, 2, 3, 4, 5].map(o => { const d = new Date(U.day(o)); return `<button class="${k.d === o ? "on" : ""}" data-act="bk" data-k="d" data-v="${o}">${o === 0 ? "Hoy" : o === 1 ? "Mañana" : U.DAYS[d.getDay()]}<b>${d.getDate()}</b></button>`; }).join("")}</div>
    <div class="times">${HRS.map(h => { const past = k.d === 0 && +h.slice(0, 2) <= new Date().getHours(); return `<button class="${k.h === h ? "on" : ""}" data-act="bk" data-k="h" data-v="${h}" ${taken(S, k.d, k.e, h) || past ? "disabled" : ""}>${h}</button>`; }).join("")}</div>
    <label class="fld"><span>Tu nombre</span><input class="in" id="bkn" placeholder="Ej. Mariana López" value="${U.esc(k.n || "")}"></label>
    <button class="btn lg block" data-act="book" ${k.h ? "" : "disabled"}>${UI.icon("calendar", "sm")}Reservar ${k.h ? "a las " + k.h : ""}</button></div>`;
}
function vReserva(S) {
  return `<div class="split"><div>${UI.phone(bookHTML(S), "pbk")}<p class="small muted" style="text-align:center;margin-top:12px">Lo que ve tu cliente desde Instagram o WhatsApp</p></div>
    <div class="col" style="gap:20px">${UI.tip("Reserva una cita desde el celular de la izquierda y mira cómo <b>aparece sola en la agenda del salón</b>, sin llamadas ni mensajes.")}
    ${UI.card(S.bk.d === 0 ? "Agenda de hoy" : "Agenda de " + U.dateL(U.day(S.bk.d)), `<div id="agd">${agendaGrid(S, S.bk.d)}</div>`)}</div></div>`;
}
function agendaGrid(S, d) {
  return `<div class="tl2" style="--n:${S.team.length}"><div class="hd"></div>${S.team.map(e => `<div class="hd">${UI.av(e.name, "sm")}<div>${e.name}<br><small class="muted" style="font-weight:500">${e.role}</small></div></div>`).join("")}
    ${HRS.map(h => `<div class="hr">${h}</div>${S.team.map(e => { const b = S.B.find(x => x.day === U.day(d) && x.e === e.id && x.h === h); return `<div>${b ? `<div class="bk ${b.paid ? "paid" : ""} ${b.id === S.ui.fresh ? "new" : ""}" data-act="bkOpen" data-id="${b.id}"><b>${U.esc(b.c)}</b>${Sv(b.s).name}${b.src === "Online" ? " · 📱" : ""}</div>` : ""}</div>`; }).join("")}`).join("")}</div>`;
}
function vAgenda(S) {
  const d = S.ui.d || 0;
  return `<div class="row wrap" style="margin-bottom:16px">${UI.tabs([[0, "Hoy"], [1, "Mañana"], [2, U.DAYS[new Date(U.day(2)).getDay()] + " " + new Date(U.day(2)).getDate()]].map(([v, l]) => [String(v), l]), String(d), "aday")}<div class="sp"></div><span class="small muted">${S.B.filter(b => b.day === U.day(d)).length} citas · 📱 = reservada online</span></div>${agendaGrid(S, d)}`;
}
function vCaja(S) {
  const today = S.B.filter(b => b.day === U.day(0)), paid = today.filter(b => b.paid), pend = today.filter(b => !b.paid);
  return `${UI.kpis([
    { label: "Cobrado hoy", value: U.bs(U.sum(paid, b => Sv(b.s).price)), delta: paid.length + " servicios", ic: "cash" },
    { label: "Por cobrar hoy", value: U.bs(U.sum(pend, b => Sv(b.s).price)), delta: pend.length + " citas", tone: "neu", ic: "clock" },
    { label: "Reservas online (mes)", value: 86 + S.B.filter(b => b.src === "Online").length, delta: "▲ 32%", ic: "phone" },
    { label: "Clientes que vuelven", value: "71%", ic: "users" },
  ])}<div class="card p0"><div class="card-h"><h3>Servicios de hoy</h3></div>${UI.table([
    { l: "Hora", f: b => `<b>${b.h}</b>` }, { l: "Cliente", f: b => UI.person(b.c, Sv(b.s).name) },
    { l: "Estilista", f: b => Em(S, b.e).name, cls: "hide-sm" }, { l: "Precio", f: b => `<b>${U.bs(Sv(b.s).price)}</b>` },
    { l: "", f: b => b.paid ? UI.badge("Pagado", "ok") : `<button class="btn sm" data-act="charge" data-id="${b.id}">Cobrar</button>`, cls: "right" },
  ], today.sort((a, b) => a.h.localeCompare(b.h)))}</div>`;
}
function vCom(S) {
  const rows = S.team.map(e => { const bs = S.B.filter(b => b.e === e.id && b.paid), tot = U.sum(bs, b => Sv(b.s).price) + { e0: 6200, e1: 5100, e2: 4300, e3: 3100 }[e.id]; return { e, n: bs.length + { e0: 31, e1: 58, e2: 40, e3: 36 }[e.id], tot, com: tot * e.pct / 100 }; });
  return `${UI.tip("Cambia el porcentaje de comisión de cada estilista y el pago se recalcula al instante. Se acabaron las cuentas en cuaderno a fin de mes.")}
  <div class="card p0"><div class="card-h"><div><h3>Comisiones del mes</h3><div class="muted">Total a pagar: <b id="ctot">${U.bs(U.sum(rows, r => r.com))}</b></div></div></div>${UI.table([
    { l: "Estilista", f: r => UI.person(r.e.name, r.e.role) }, { l: "Servicios", f: r => r.n, cls: "hide-sm" },
    { l: "Vendido", f: r => U.bs(r.tot) }, { l: "Comisión %", f: r => `<input class="in pct" type="number" min="0" max="100" value="${r.e.pct}" data-ch="pct" data-id="${r.e.id}">` },
    { l: "A pagar", f: r => `<b style="font-size:16px;color:var(--a)">${U.bs(r.com)}</b>`, cls: "right" },
  ], rows)}</div>`;
}
function vCli(S) {
  return `<div class="g g3">${S.clients.map(c => `<div class="card"><div class="row">${UI.av(c.name)}<div class="grow"><b>${c.name}</b><div class="small muted">${c.visits} visitas · última ${U.ago(c.last)}</div></div>${c.visits > 10 ? UI.badge("VIP", "a") : ""}</div><p class="small mt" style="background:var(--card2);border-radius:12px;padding:10px 12px">📝 ${U.esc(c.pref)}</p><div class="row mt"><button class="btn sm ghost" data-act="pref" data-id="${c.id}">${UI.icon("edit", "sm")}Editar</button><div class="sp"></div><button class="btn sm soft" data-act="promo" data-id="${c.id}">${UI.icon("gift", "sm")}Enviar promo</button></div></div>`).join("")}</div>`;
}

/* ---------- Acciones ---------- */
const repaintBk = (S, full) => { App.save(); const sc = document.querySelector("#pbk")?.scrollTop; if (full) App.render(); else App.patch("#pbk", bookHTML(S)); if (sc != null) document.querySelector("#pbk").scrollTop = sc; };
const actions = {
  bk(S, el) { const n = document.getElementById("bkn"); if (n) S.bk.n = n.value; const k = el.dataset.k; S.bk[k] = k === "d" ? +el.dataset.v : el.dataset.v; if (k !== "h") S.bk.h = null; repaintBk(S, k === "d"); },
  book(S) {
    const k = S.bk, name = (document.getElementById("bkn").value || "").trim() || "Cliente online";
    const b = { id: "B" + U.uid(), day: U.day(k.d), h: k.h, e: k.e, c: name, s: k.s, paid: false, src: "Online" };
    S.B.push(b); S.ui.fresh = b.id; S.bk = { ...S.bk, h: null, n: "", done: { s: k.s, e: k.e, day: b.day, h: k.h } };
    repaintBk(S); App.patch("#agd", agendaGrid(S, k.d));
    setTimeout(() => { const v = document.querySelector("#pbk .vip"); FX.burst(v, ["#c9a27e", "#f5e1c8", "var(--a)", "#fff"], 28); FX.fly(v, document.querySelector("#agd .bk.new"), `<div style="background:linear-gradient(135deg,#c9a27e,#8a6a4f)"></div>`); }, 650);
    App.notify(`Nueva reserva online: ${name} · ${Sv(k.s).name} · ${k.h}`, "ok", "calendar");
  },
  bkAgain(S) { delete S.bk.done; repaintBk(S); },
  aday(S, el) { S.ui.d = +el.dataset.v; App.render(); },
  bkOpen(S, el) { const b = S.B.find(x => x.id === el.dataset.id), s = Sv(b.s); UI.modal({ title: b.h + " · " + U.esc(b.c), body: `<div class="list small"><div class="li"><span class="grow muted">Servicio</span><b>${s.em} ${s.name}</b></div><div class="li"><span class="grow muted">Estilista</span><b>${Em(S, b.e).name}</b></div><div class="li"><span class="grow muted">Duración</span><b>${s.min} min</b></div><div class="li"><span class="grow muted">Reservó por</span><b>${b.src}</b></div><div class="li"><span class="grow muted">Precio</span><b>${U.bs(s.price)}</b></div></div>`, foot: b.paid ? UI.badge("Pagado", "ok") : `<button class="btn danger ghost" data-act="cancelB" data-id="${b.id}">Cancelar cita</button><button class="btn" data-act="charge" data-id="${b.id}">${UI.icon("cash", "sm")}Cobrar</button>` }); },
  cancelB(S, el) { S.B = S.B.filter(b => b.id !== el.dataset.id); UI.close(); App.update(); UI.toast("Cita cancelada", "ok"); },
  charge(S, el) { const b = S.B.find(x => x.id === el.dataset.id); UI.modal({ title: "Cobrar " + U.bs(Sv(b.s).price), body: `<p>${U.esc(b.c)} · ${Sv(b.s).name} con ${Em(S, b.e).name}</p><div class="row wrap mt" style="gap:8px">${["QR", "Efectivo", "Tarjeta"].map(m => `<button class="btn ghost" data-act="doCharge" data-id="${b.id}" data-v="${m}">${m}</button>`).join("")}</div><p class="small muted mt">La comisión de ${Em(S, b.e).name} (${Em(S, b.e).pct}%) se calcula sola.</p>`, foot: UI.btn("Cancelar", "close", { tone: "ghost" }) }); },
  doCharge(S, el) { const b = S.B.find(x => x.id === el.dataset.id); b.paid = true; UI.close(); App.update(); UI.toast(`Cobrado ${U.bs(Sv(b.s).price)} con ${el.dataset.v}`, "ok", "cash"); },
  pct(S, el) { Em(S, el.dataset.id).pct = Math.max(0, Math.min(100, +el.value || 0)); App.update(); UI.toast("Comisión actualizada", "ok", "percent"); },
  pref(S, el) { const c = S.clients.find(x => x.id === el.dataset.id); UI.modal({ title: "Preferencias de " + c.name, body: `<form id="pf" data-submit="savePref" class="form"><input type="hidden" name="id" value="${c.id}"><label class="fld full"><span>Notas (fórmula de color, estilo, alergias…)</span><textarea class="in" name="pref" rows="4">${U.esc(c.pref)}</textarea></label></form>`, foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="pf">Guardar</button>` }); },
  savePref(S, d) { S.clients.find(x => x.id === d.id).pref = d.pref; UI.close(); App.update(); },
  promo(S, el) { const c = S.clients.find(x => x.id === el.dataset.id); App.notify(`Promo de cumpleaños enviada a ${c.name} (20% de descuento)`, "ok", "gift"); },
};

App.init({
  id: "salon", name: "StudioBook", biz: "Studio 13 · Salón & Barbería", kind: "sistema de reservas para salones", logo: "scissors",
  a: "#b76e79", a2: "#c9a27e", user: ["Fernanda Rocha", "Dueña"],
  pals: [["Esmeralda", "#047857", "#0f766e"], ["Borgoña", "#881337", "#9f1239"], ["Azul noche", "#1e3a8a", "#312e81"], ["Champán", "#a16207", "#c9a27e"]],
  fonts: [["Montserrat"], ["Lato", "Lato:wght@400;700"], ["Raleway", "Raleway:wght@400;500;600;700"]],
  layout: (c, B) => `<div class="sb-app"><aside class="sb-side"><div class="sb-mono">S13</div><div class="sb-name"><b>Studio 13</b><small>Salón &amp; Barbería</small></div>${B.nav("sb-nav")}<div class="sb-ph">Reserva · Estilo · Cuidado</div></aside>
    <div class="sb-main"><header class="sb-top"><div class="grow"><small>${c.name} · ${B.date}</small>${B.title()}</div>${B.cust()}${B.bell()}${B.me()}</header>${B.view()}</div></div>${B.tabbar()}`,
  seed, actions,
  nav: [
    { id: "reserva", label: "Reserva online", short: "Reservar", ic: "phone", title: "Reservas online en vivo", view: vReserva },
    { id: "agenda", label: "Agenda", ic: "calendar", title: "Agenda por estilista", view: vAgenda },
    { id: "caja", label: "Caja", ic: "cash", title: "Caja del día", view: vCaja, count: S => S.B.filter(b => b.day === U.day(0) && !b.paid && +b.h.slice(0, 2) <= new Date().getHours()).length },
    { id: "comisiones", label: "Comisiones", short: "Comisión", ic: "percent", view: vCom },
    { id: "clientes", label: "Clientes", ic: "users", title: "Clientes y preferencias", view: vCli },
  ],
});
