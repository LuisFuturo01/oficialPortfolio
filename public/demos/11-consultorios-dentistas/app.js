/* DentAgenda · Agenda, historia clínica con odontograma y recordatorios para consultorios */
const DOCS = [["Dra. Paula Méndez", "Odontología general"], ["Dr. Ricardo Salinas", "Ortodoncia"], ["Dra. Inés Calderón", "Endodoncia"]];
const HOURS = ["08:00", "09:00", "10:00", "11:00", "12:00", "15:00", "16:00", "17:00", "18:00"];
const TRAT = [["Consulta y evaluación", 100], ["Limpieza dental", 180], ["Resina (curación)", 250], ["Control de ortodoncia", 200], ["Endodoncia", 900], ["Extracción simple", 220], ["Blanqueamiento", 1200], ["Corona de porcelana", 1600]];
const PST = { caries: ["Caries", "#ef4444"], resina: ["Resina", "#3b82f6"], corona: ["Corona", "#f59e0b"], endo: ["Endodoncia", "#a855f7"], ausente: ["Ausente", "#94a3b8"], sano: ["Sano", "var(--line3)"] };
const UP = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28], LOW = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

function seed() {
  const P = [["Sofía Aguilar", 34, "71234567"], ["Martín Quiroga", 41, "76543210"], ["Elena Prado", 27, "70112233"], ["Hugo Villca", 55, "72233445"], ["Renata Soria", 19, "79988776"], ["Tomás Ibáñez", 12, "71122334"], ["Adriana Pinto", 38, "77665544"], ["Julio Cárdenas", 62, "76677889"], ["Patricia Molina", 45, "70011223"], ["Nicolás Zenteno", 23, "73344556"]]
    .map(([name, age, tel], i) => ({ id: "P" + (i + 1), name, age, tel, bal: [0, 450, 0, 900, 0, 200, 0, 1600, 0, 0][i], odo: { 16: i % 3 ? "resina" : "caries", 26: i % 2 ? "sano" : "corona", 36: i === 3 ? "endo" : "sano", 46: i > 5 ? "ausente" : "sano", 11: i === 4 ? "caries" : "sano" }, hist: [{ t: U.day(-40 - i * 9), s: "Limpieza dental", d: 0 }, ...(i % 2 ? [{ t: U.day(-120 - i * 5), s: "Resina pieza 16", d: 0 }] : [])], alerg: i === 3 ? "Penicilina" : i === 7 ? "Látex" : "" }));
  const ap = []; const mk = (dd, h, doc, p, tr, st) => ap.push({ id: "A" + ap.length, day: U.day(dd), h, doc, pid: "P" + p, tr, st });
  mk(0, "08:00", 0, 1, 1, "done"); mk(0, "09:00", 0, 2, 2, "done"); mk(0, "10:00", 0, 3, 0, "conf"); mk(0, "11:00", 0, 4, 2, "pend"); mk(0, "15:00", 0, 9, 1, "pend"); mk(0, "17:00", 0, 10, 0, "conf");
  mk(0, "09:00", 1, 5, 3, "done"); mk(0, "10:00", 1, 6, 3, "conf"); mk(0, "12:00", 1, 7, 3, "pend"); mk(0, "16:00", 1, 2, 3, "pend"); mk(0, "18:00", 1, 3, 3, "conf");
  mk(0, "08:00", 2, 8, 4, "miss"); mk(0, "11:00", 2, 4, 4, "conf"); mk(0, "16:00", 2, 1, 4, "pend");
  mk(1, "09:00", 0, 5, 1, "pend"); mk(1, "10:00", 0, 7, 2, "pend"); mk(1, "11:00", 1, 8, 3, "pend"); mk(1, "15:00", 2, 9, 4, "pend"); mk(1, "16:00", 0, 6, 0, "pend");
  mk(2, "08:00", 0, 10, 1, "pend"); mk(2, "10:00", 1, 1, 3, "pend"); mk(2, "17:00", 2, 3, 4, "pend");
  return { pats: P, ap, chat: [], pays: [[3, 450, -1], [1, 180, -2], [6, 250, -2], [8, 900, -3], [2, 200, -4]].map(([p, v, d]) => ({ pid: "P" + p, v, t: U.day(d) + 11 * 3600e3, met: "QR" })), notifs: [] };
}
const Pt = (S, id) => S.pats.find(p => p.id === id);
const STL = { pend: ["Sin confirmar", "warn"], conf: ["Confirmada", "info"], done: ["Atendida", "ok"], miss: ["No asistió", "bad"] };

/* ---------- Vistas ---------- */
function vAgenda(S) {
  const off = S.ui.d || 0, day = U.day(off);
  const docs = S.ui.doc == null ? DOCS.map((_, i) => i) : [S.ui.doc];
  return `<div class="row wrap" style="margin-bottom:16px;gap:14px"><div class="daynav">${[-1, 0, 1, 2, 3, 4].map(o => { const dt = new Date(U.day(o)); return `<button class="d ${o === off ? "on" : ""}" data-act="day" data-v="${o}">${U.DAYS[dt.getDay()]}<b>${dt.getDate()}</b></button>`; }).join("")}</div><div class="sp"></div>
    <select class="in" style="width:auto" data-ch="doc"><option value="">Todos los profesionales</option>${DOCS.map((d, i) => `<option value="${i}" ${S.ui.doc === i ? "selected" : ""}>${d[0]}</option>`).join("")}</select></div>
    <div class="ag" style="--n:${docs.length}"><div class="hd"></div>${docs.map(i => `<div class="hd">${UI.av(DOCS[i][0], "sm")}<div style="min-width:0"><div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DOCS[i][0]}</div><small class="muted" style="font-weight:500">${DOCS[i][1]}</small></div></div>`).join("")}
    ${HOURS.map(h => `<div class="hr">${h}</div>${docs.map(i => { const a = S.ap.find(x => x.day === day && x.h === h && x.doc === i); return `<div>${a ? `<div class="ap ${a.st}" data-act="ap" data-id="${a.id}"><b>${U.esc(Pt(S, a.pid).name)}</b>${TRAT[a.tr][0]}</div>` : `<button class="slot" data-act="newAp" data-v="${i}|${h}">+ Agendar</button>`}</div>`; }).join("")}`).join("")}</div>
    <div class="row wrap mt small muted" style="gap:14px">${Object.values(STL).map(([l, t]) => `<span>${UI.badge(l, t)}</span>`).join("")}</div>`;
}
function vPac(S) {
  const sel = S.ui.p || S.pats[0].id;
  return `<div class="g g12" style="align-items:start"><div class="card">${UI.search("q", "Buscar paciente…", S.ui.q || "")}<div class="list mt" id="pl">${patList(S)}</div><button class="btn block soft mt" data-act="newP">${UI.icon("plus", "sm")}Nuevo paciente</button></div><div id="pd">${patDetail(S, Pt(S, sel))}</div></div>`;
}
const patList = S => S.pats.filter(p => U.match(S.ui.q || "", p.name)).map(p => `<button class="li" data-act="pat" data-id="${p.id}" style="width:100%;text-align:left;border-radius:12px;padding:10px;background:${(S.ui.p || S.pats[0].id) === p.id ? "var(--soft)" : "none"}">${UI.av(p.name)}<div class="grow"><b>${p.name}</b><small>${p.age} años${p.bal ? " · debe " + U.bs(p.bal) : ""}</small></div>${p.alerg ? UI.badge("Alergia", "bad") : ""}</button>`).join("");
function patDetail(S, p) {
  const tool = S.ui.tool || "caries", next = S.ap.filter(a => a.pid === p.id && a.day >= U.day(0) && a.st !== "done").sort((a, b) => a.day - b.day)[0];
  const tooth = (n, low) => `<button class="tooth ${low ? "low" : ""}" data-s="${p.odo[n] || "sano"}" data-act="tooth" data-v="${n}" title="Pieza ${n} · ${PST[p.odo[n] || "sano"][0]}">${n}</button>`;
  return `${UI.card("", `<div class="row wrap">${UI.av(p.name)}<div class="grow"><b style="font-size:18px">${p.name}</b><div class="muted small">${p.age} años · ${p.tel}</div></div>${p.alerg ? UI.badge("⚠ Alérgico a " + p.alerg, "bad") : ""}${p.bal ? UI.badge("Saldo " + U.bs(p.bal), "warn") : UI.badge("Sin deudas", "ok")}</div>
      ${next ? `<div class="tip mt">${UI.icon("calendar")}<div>Próxima cita: <b>${U.dateL(next.day)}, ${next.h}</b> · ${TRAT[next.tr][0]} con ${DOCS[next.doc][0]}</div></div>` : ""}`)}
    ${UI.card("Odontograma", `<div class="odo"><div class="row2">${UP.map(n => tooth(n)).join("")}</div><div class="row2">${LOW.map(n => tooth(n, 1)).join("")}</div>
      <div class="legend2">${Object.entries(PST).map(([k, [l, c]]) => `<button class="${tool === k ? "on" : ""}" data-act="tool" data-v="${k}"><i style="background:${c}"></i>${l}</button>`).join("")}</div></div>`, { sub: "Elige un estado abajo y toca la pieza dental" })}
    ${UI.card("Historia clínica", `<div class="list">${p.hist.map(h => `<div class="li"><span class="av sq" style="background:var(--soft);color:var(--a)">${UI.icon("tooth", "sm")}</span><div class="grow"><b>${U.esc(h.s)}</b><small>${U.date(h.t, { day: "2-digit", month: "short", year: "numeric" })}</small></div></div>`).join("")}</div>`, { act: `<button class="btn sm soft" data-act="addH" data-id="${p.id}">${UI.icon("plus", "sm")}Agregar</button>` })}`;
}
function vRec(S) {
  const tm = S.ap.filter(a => a.day === U.day(1)), pend = tm.filter(a => a.st === "pend");
  return `<div class="g g2" style="align-items:start">${UI.card("Citas de mañana", `<div class="list">${tm.map(a => { const p = Pt(S, a.pid); return `<div class="li">${UI.av(p.name)}<div class="grow"><b>${p.name}</b><small>${a.h} · ${TRAT[a.tr][0]} · ${DOCS[a.doc][0]}</small></div>${UI.badge(...STL[a.st])}</div>`; }).join("")}</div>
      <button class="btn lg block mt" data-act="sendAll" ${pend.length ? "" : "disabled"}>${UI.icon("send", "sm")}Enviar recordatorio a ${pend.length} paciente${pend.length === 1 ? "" : "s"}</button>`, { sub: "Los pacientes confirman respondiendo al mensaje" })}
    ${UI.card("WhatsApp de la clínica", `<div class="chat-wa" id="wa">${waHTML(S)}</div>`, { sub: "Así lo ven tus pacientes" })}</div>
    ${UI.tip("Con recordatorios automáticos, las faltas bajan hasta un 60%: el sistema los envía solo cada tarde, sin que la recepcionista tenga que llamar uno por uno.")}`;
}
const waHTML = S => S.chat.map(m => `<div class="b ${m.me ? "me" : ""}">${m.who ? `<b style="color:var(--a);font-size:12px">${m.who}</b><br>` : ""}${U.esc(m.text)}<small>${U.time(m.t)}</small></div>`).join("") || `<p class="small muted" style="text-align:center;padding:30px">Todavía no enviaste recordatorios hoy.</p>`;
function vPagos(S) {
  const deb = S.pats.filter(p => p.bal);
  return `${UI.kpis([
    { label: "Cobrado esta semana", value: U.bs(U.sum(S.pays, p => p.v)), ic: "cash" },
    { label: "Por cobrar", value: U.bs(U.sum(deb, p => p.bal)), delta: deb.length + " pacientes", tone: "neu", ic: "receipt" },
    { label: "Citas hoy", value: S.ap.filter(a => a.day === U.day(0)).length, ic: "calendar" },
    { label: "Faltas este mes", value: "4%", delta: "antes: 18%", ic: "trend" },
  ])}<div class="g g2" style="align-items:start">${UI.card("Saldos pendientes", `<div class="list">${deb.map(p => `<div class="li">${UI.av(p.name)}<div class="grow"><b>${p.name}</b><small>Plan de tratamiento</small></div><b>${U.bs(p.bal)}</b><button class="btn sm" data-act="pay" data-id="${p.id}">Cobrar</button></div>`).join("") || UI.empty("Nadie debe nada", "🎉")}</div>`)}
    ${UI.card("Últimos pagos", `<div class="list">${S.pays.slice(0, 8).map(x => `<div class="li"><span class="av sq" style="background:var(--t-ok);color:#16a34a">${UI.icon("check", "sm")}</span><div class="grow"><b>${Pt(S, x.pid).name}</b><small>${U.date(x.t)} · ${x.met}</small></div><b>${U.bs(x.v)}</b></div>`).join("")}</div>`)}</div>`;
}

/* ---------- Acciones ---------- */
const actions = {
  day(S, el) { S.ui.d = +el.dataset.v; App.render(); },
  doc(S, el) { S.ui.doc = el.value === "" ? null : +el.value; App.render(); },
  ap(S, el) {
    const a = S.ap.find(x => x.id === el.dataset.id), p = Pt(S, a.pid);
    UI.modal({ title: "Cita · " + a.h, body: `${UI.person(p.name, p.age + " años · " + p.tel)}<div class="list mt small"><div class="li"><span class="grow muted">Tratamiento</span><b>${TRAT[a.tr][0]}</b></div><div class="li"><span class="grow muted">Profesional</span><b>${DOCS[a.doc][0]}</b></div><div class="li"><span class="grow muted">Fecha</span><b>${U.dateL(a.day)}</b></div><div class="li"><span class="grow muted">Estado</span>${UI.badge(...STL[a.st])}</div>${p.alerg ? `<div class="li"><span class="grow muted">Alergias</span>${UI.badge(p.alerg, "bad")}</div>` : ""}</div>
      <p class="small b mt">Cambiar estado</p><div class="row wrap" style="gap:6px;margin-top:6px">${Object.entries(STL).map(([k, [l]]) => `<button class="btn sm ${a.st === k ? "" : "ghost"}" data-act="apSt" data-id="${a.id}" data-v="${k}">${l}</button>`).join("")}</div>`,
      foot: `<button class="btn ghost" data-act="goPat" data-id="${p.id}">${UI.icon("user", "sm")}Ver historia</button><button class="btn danger" data-act="apDel" data-id="${a.id}">${UI.icon("trash", "sm")}Cancelar cita</button>` });
  },
  apSt(S, el) { const a = S.ap.find(x => x.id === el.dataset.id); a.st = el.dataset.v; if (a.st === "done") { const p = Pt(S, a.pid); p.hist.unshift({ t: Date.now(), s: TRAT[a.tr][0] }); p.bal += TRAT[a.tr][1]; } UI.close(); App.update(); UI.toast("Cita: " + STL[a.st][0], "ok"); },
  apDel(S, el) { S.ap = S.ap.filter(x => x.id !== el.dataset.id); UI.close(); App.update(); UI.toast("Cita cancelada · el horario quedó libre", "ok", "calendar"); },
  goPat(S, el) { S.ui.p = el.dataset.id; UI.close(); location.hash = "pacientes"; },
  newAp(S, el) {
    const [doc, h] = el.dataset.v.split("|");
    UI.modal({ title: `Nueva cita · ${h}`, body: `<form id="af" data-submit="saveAp" class="form"><input type="hidden" name="doc" value="${doc}"><input type="hidden" name="h" value="${h}">
      <p class="full small muted">${U.dateL(U.day(S.ui.d || 0))} · ${DOCS[doc][0]}</p>
      <label class="fld full"><span>Paciente</span><select class="in" name="pid">${S.pats.map(p => `<option value="${p.id}">${p.name}</option>`).join("")}</select></label>
      <label class="fld full"><span>Tratamiento</span><select class="in" name="tr">${TRAT.map((t, i) => `<option value="${i}">${t[0]} · ${U.bs(t[1])}</option>`).join("")}</select></label></form>`,
      foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="af">${UI.icon("check", "sm")}Agendar</button>` });
  },
  saveAp(S, d) { S.ap.push({ id: "A" + U.uid(), day: U.day(S.ui.d || 0), h: d.h, doc: +d.doc, pid: d.pid, tr: +d.tr, st: "pend" }); UI.close(); App.update(); App.notify(`Cita agendada: ${Pt(S, d.pid).name} a las ${d.h}`, "ok", "calendar"); },
  q(S, el) { S.ui.q = el.value; App.patch("#pl", patList(S)); },
  pat(S, el) { S.ui.p = el.dataset.id; App.patch("#pl", patList(S)); App.patch("#pd", patDetail(S, Pt(S, el.dataset.id))); if (innerWidth < 920) document.getElementById("pd").scrollIntoView({ behavior: "smooth" }); },
  tool(S, el) { S.ui.tool = el.dataset.v; App.patch("#pd", patDetail(S, Pt(S, S.ui.p || S.pats[0].id))); },
  tooth(S, el) { const p = Pt(S, S.ui.p || S.pats[0].id), t = S.ui.tool || "caries"; p.odo[el.dataset.v] = t; if (t !== "sano") p.hist.unshift({ t: Date.now(), s: `${PST[t][0]} · pieza ${el.dataset.v}` }); App.save(); App.patch("#pd", patDetail(S, p)); },
  addH(S, el) { UI.modal({ title: "Agregar a la historia", body: `<form id="hf" data-submit="saveH" class="form"><input type="hidden" name="id" value="${el.dataset.id}"><label class="fld full"><span>Procedimiento u observación</span><textarea class="in" name="s" rows="3" required></textarea></label></form>`, foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="hf">Guardar</button>` }); },
  saveH(S, d) { Pt(S, d.id).hist.unshift({ t: Date.now(), s: d.s }); UI.close(); App.render(); },
  newP() { UI.modal({ title: "Nuevo paciente", body: `<form id="nf" data-submit="saveP" class="form"><label class="fld full"><span>Nombre completo</span><input class="in" name="name" required></label><label class="fld"><span>Edad</span><input class="in" name="age" type="number"></label><label class="fld"><span>Celular</span><input class="in" name="tel"></label><label class="fld full"><span>Alergias</span><input class="in" name="alerg" placeholder="Ninguna"></label></form>`, foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="nf">Guardar</button>` }); },
  saveP(S, d) { const p = { id: "P" + U.uid(), name: d.name, age: +d.age || 30, tel: d.tel || "—", bal: 0, odo: {}, hist: [{ t: Date.now(), s: "Apertura de historia clínica" }], alerg: d.alerg }; S.pats.unshift(p); S.ui.p = p.id; UI.close(); App.update(); },
  sendAll(S) {
    const pend = S.ap.filter(a => a.day === U.day(1) && a.st === "pend");
    pend.forEach((a, i) => { const p = Pt(S, a.pid); S.chat.push({ me: true, who: "Para: " + p.name, text: `Hola ${p.name.split(" ")[0]} 😊 Te recordamos tu cita de ${TRAT[a.tr][0].toLowerCase()} mañana a las ${a.h} con ${DOCS[a.doc][0]}. Responde 1 para confirmar o 2 para reprogramar.`, t: Date.now() + i }); });
    App.update(); UI.toast(`${pend.length} recordatorios enviados`, "ok", "send");
    pend.forEach((a, i) => setTimeout(() => {
      const p = Pt(S, a.pid), yes = i !== 2;
      S.chat.push({ me: false, who: p.name, text: yes ? "1 ✅ Ahí estaré, gracias" : "2, ¿se puede pasar para la tarde?", t: Date.now() });
      if (yes) a.st = "conf";
      App.save(); App.patch("#wa", waHTML(S)); const w = document.getElementById("wa"); if (w) w.scrollTop = w.scrollHeight;
      App.notify(yes ? `${p.name} confirmó su cita` : `${p.name} pide reprogramar`, yes ? "ok" : "warn", yes ? "check" : "calendar");
      if (location.hash === "#recordatorios") App.render();
    }, 1500 + i * 1800));
  },
  pay(S, el) { const p = Pt(S, el.dataset.id); UI.modal({ title: "Cobrar a " + p.name, body: `<form id="pf" data-submit="doPay" class="form"><input type="hidden" name="id" value="${p.id}"><label class="fld full"><span>Monto (saldo ${U.bs(p.bal)})</span><input class="in" name="v" type="number" value="${p.bal}" max="${p.bal}" required style="font-size:20px;font-weight:700"></label><label class="fld full"><span>Método</span><select class="in" name="met"><option>QR</option><option>Efectivo</option><option>Tarjeta</option></select></label></form>`, foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="pf">Registrar pago</button>` }); },
  doPay(S, d) { const p = Pt(S, d.id), v = Math.min(p.bal, +d.v); p.bal -= v; S.pays.unshift({ pid: p.id, v, t: Date.now(), met: d.met }); UI.close(); App.update(); App.notify(`Pago de ${U.bs(v)} de ${p.name}`, "ok", "cash"); },
};

/* Diente en 3D: capas apiladas del mismo dibujo forman el volumen y gira con destellos de limpieza */
const TP = "M7 3C4.5 3 3 5 3 7.5c0 3 1.5 4.5 2 7 .5 3 1 6.5 3 6.5s2-4 4-4 2 4 4 4 2.5-3.5 3-6.5c.5-2.5 2-4 2-7C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z";
const tooth3d = () => `<div class="t3d" aria-hidden="true"><svg width="0" height="0" style="position:absolute"><defs><radialGradient id="tg" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#eef6fb"/><stop offset="1" stop-color="#c9dbe6"/></radialGradient></defs></svg>
  <div class="t3d-f"><div class="t3d-r">${[...Array(18)].map((_, i) => `<svg viewBox="0 0 24 24" style="--z:${i}"><path d="${TP}"/></svg>`).join("")}</div></div><div class="t3d-sh"></div>${[1, 2, 3, 4].map(i => `<i class="spk s${i}"></i>`).join("")}</div>`;
App.init({
  id: "dental", name: "DentAgenda", biz: "Clínica Dental Sonrisa", kind: "sistema para consultorios", logo: "tooth",
  a: "#0ea5e9", a2: "#2dd4bf", user: ["Rosa Linares", "Recepción"],
  pals: [["Lavanda", "#8b5cf6", "#c084fc"], ["Menta", "#10b981", "#5eead4"], ["Coral", "#fb7185", "#fdba74"], ["Azul", "#2563eb", "#60a5fa"]],
  fonts: [["Nunito"], ["Quicksand", "Quicksand:wght@400;500;600;700"], ["Poppins", "Poppins:wght@400;500;600;700"]],
  layout: (c, B) => `<header class="dn-island"><div class="dn-brand">${B.logo()}${c.name}</div>${B.nav("dn-nav")}${B.cust()}${B.bell()}${B.me()}</header>
    <div class="dn-hello"><div class="ph"></div><div><small>${c.biz} · ${B.date}</small>${B.title()}<p>Hola, ${c.user[0].split(" ")[0]}. Hoy todo está bajo control.</p></div>${tooth3d()}</div>${B.view()}${B.tabbar()}`,
  seed, actions,
  nav: [
    { id: "agenda", label: "Agenda", ic: "calendar", title: "Agenda del día", view: vAgenda, count: S => S.ap.filter(a => a.day === U.day(0) && a.st === "pend").length },
    { id: "pacientes", label: "Pacientes", ic: "users", title: "Pacientes e historia clínica", view: vPac },
    { id: "recordatorios", label: "Recordatorios", short: "Avisos", ic: "msg", view: vRec },
    { id: "pagos", label: "Pagos", ic: "cash", title: "Pagos y saldos", view: vPagos },
  ],
});
