/* GymAccess · Control de acceso con QR, membresías y cobros para gimnasios */
const PLANS = [{ id: "dia", name: "Pase diario", price: 25, days: 1 }, { id: "mes", name: "Mensual", price: 220, days: 30 }, { id: "tri", name: "Trimestral", price: 590, days: 90 }, { id: "anual", name: "Anual", price: 1990, days: 365 }];
const NAMES = ["Valeria Ortiz", "Diego Mamani", "Camila Rojas", "Bruno Salazar", "Paola Quispe", "Andrés Flores", "Lucía Vargas", "Mateo Choque", "Daniela Arce", "Sebastián Limachi", "Fernanda Céspedes", "Rodrigo Aliaga", "Natalia Gutiérrez", "Joaquín Mendoza", "Gabriela Torrez", "Iván Cruz", "Mariana Saavedra", "Álvaro Paz"];

function seed() {
  const r = U.rng(10);
  const members = NAMES.map((name, i) => {
    const plan = ["mes", "mes", "tri", "mes", "anual", "tri", "mes"][i % 7];
    const left = [22, -3, 2, 15, 140, 41, 5, 1, 27, -12, 9, 64, 3, 18, -1, 30, 11, 200][i];
    return { id: "M" + (101 + i), code: String(1001 + i), name, plan, until: U.day(left), tel: "7" + Math.floor(1e7 + r() * 9e6), visits: Math.floor(4 + r() * 18), since: U.day(-Math.floor(40 + r() * 600)) };
  });
  const log = []; const now = new Date();
  for (let i = 0; i < 26; i++) { const m = members[Math.floor(r() * members.length)]; const t = U.day(0) + (6 + r() * Math.max(1, now.getHours() - 6)) * 3600e3; if (t < Date.now()) log.push({ id: m.id, t, ok: m.until >= U.day(0), out: r() < .6 }); }
  log.sort((a, b) => b.t - a.t);
  const pays = members.slice(0, 9).map((m, i) => ({ id: m.id, plan: m.plan, amount: PLANS.find(p => p.id === m.plan).price, t: Date.now() - (i * 2.3 + .2) * 864e5, met: ["QR", "Efectivo", "Tarjeta"][i % 3] }));
  return { members, log, pays, notifs: [] };
}
const M = (S, id) => S.members.find(m => m.id === id);
const plan = id => PLANS.find(p => p.id === id);
const daysLeft = m => Math.ceil((m.until - U.day(0)) / 864e5);
const active = m => m.until >= U.day(0);
const inside = S => { const seen = new Set(), list = []; S.log.forEach(l => { if (!seen.has(l.id)) { seen.add(l.id); if (l.ok && !l.out && Date.now() - l.t < 3 * 3600e3) list.push(l); } }); return list; };
const stBadge = m => { const d = daysLeft(m); return d < 0 ? UI.badge("Vencido", "bad") : d <= 5 ? UI.badge(d === 0 ? "Vence hoy" : "Vence en " + d + " d", "warn") : UI.badge("Activo · " + d + " d", "ok"); };

/* ---------- Vistas ---------- */
function vAcceso(S) {
  return `<div class="gate"><div><h2>Control de acceso</h2><p style="margin:6px 0 20px">El socio muestra su QR en la entrada o escribe su código. El sistema dice al instante si puede pasar.</p>
      <form data-submit="check" class="col"><input class="in" name="code" placeholder="Código del socio (ej. 1001)" inputmode="numeric" autocomplete="off"><button class="btn lg block">${UI.icon("door", "sm")}Registrar ingreso</button></form>
      <div class="row wrap mt" style="gap:8px"><button class="btn ghost" style="background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.2)" data-act="scan" data-v="ok">${UI.icon("scan", "sm")}Simular QR válido</button><button class="btn ghost" style="background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.2)" data-act="scan" data-v="bad">${UI.icon("scan", "sm")}Simular QR vencido</button></div>
      <div class="inside mt"><i></i>${inside(S).length} personas entrenando ahora</div></div>
    <div id="gres">${resHTML(S)}</div></div>
    <div class="g g2 mt">${UI.card("Ingresos de hoy", `<div class="list" id="glog">${logHTML(S)}</div>`, { sub: S.log.filter(l => l.t >= U.day(0)).length + " registros" })}
    ${UI.card("Vencen esta semana", `<div class="list">${S.members.filter(m => daysLeft(m) >= 0 && daysLeft(m) <= 7).sort((a, b) => a.until - b.until).map(m => `<div class="li">${UI.av(m.name)}<div class="grow"><b>${m.name}</b><small>${plan(m.plan).name}</small></div>${stBadge(m)}<button class="btn sm soft" data-act="remind" data-id="${m.id}">${UI.icon("msg", "sm")}<span class="hide-sm">Recordar</span></button></div>`).join("")}</div>`, { act: `<button class="btn sm" data-act="remindAll">Recordar a todos</button>` })}</div>`;
}
function resHTML(S) {
  const l = S.ui.last;
  if (!l) return `<div class="scanbox"><div class="beam"></div><div style="text-align:center;color:var(--muted2)">${UI.icon("qr")}<p class="small" style="margin-top:8px">Esperando QR…</p></div></div>`;
  if (!l.id) return `<div class="res bad"><div class="ic">${UI.icon("x")}</div><h3>Código no existe</h3><p>Verifica el número o registra al socio.</p></div>`;
  const m = M(S, l.id), d = daysLeft(m);
  return l.ok ? `<div class="res ok">${UI.av(m.name)}<h3>¡Bienvenido, ${m.name.split(" ")[0]}!</h3><p style="color:var(--t-ok2)">${plan(m.plan).name} · ${d === 0 ? "vence hoy" : `le quedan ${d} días`}</p><div class="ic" style="margin-top:14px">${UI.icon("check")}</div><p class="small" style="color:var(--t-ok2)">Visita n.º ${m.visits} este mes</p></div>`
    : `<div class="res bad">${UI.av(m.name)}<h3>Membresía vencida</h3><p style="color:#ffe4e6">${m.name} · venció hace ${-d} día${d === -1 ? "" : "s"}</p><div class="ic" style="margin-top:14px">${UI.icon("x")}</div><button class="btn" style="background:var(--card);color:#be123c" data-act="renew" data-id="${m.id}">${UI.icon("refresh", "sm")}Renovar ahora</button></div>`;
}
const logHTML = S => S.log.filter(l => l.t >= U.day(0)).slice(0, 8).map(l => { const m = M(S, l.id); return `<div class="li">${UI.av(m.name)}<div class="grow"><b>${m.name}</b><small>${U.time(l.t)} · ${plan(m.plan).name}</small></div>${l.ok ? UI.badge("Ingresó", "ok") : UI.badge("Rechazado", "bad")}</div>`; }).join("") || UI.empty("Aún no hay ingresos hoy");
function vSocios(S) {
  const f = S.ui.f || "all", q = S.ui.q || "";
  const n = k => S.members.filter(m => k === "all" ? 1 : k === "act" ? active(m) : k === "soon" ? daysLeft(m) >= 0 && daysLeft(m) <= 7 : !active(m)).length;
  return `<div class="row wrap" style="margin-bottom:16px">${UI.chips([["all", "Todos · " + n("all")], ["act", "Activos · " + n("act")], ["soon", "Por vencer · " + n("soon")], ["exp", "Vencidos · " + n("exp")]], f, "f")}<div class="sp"></div><button class="btn" data-act="newM">${UI.icon("plus", "sm")}Nuevo socio</button></div>
    <div class="card p0"><div class="card-h"><div style="width:280px;max-width:100%">${UI.search("q", "Buscar socio…", q)}</div></div><div id="mt">${membersTable(S)}</div></div>`;
}
function membersTable(S) {
  const f = S.ui.f || "all", q = S.ui.q || "";
  const rows = S.members.filter(m => (f === "all" || (f === "act" ? active(m) : f === "soon" ? daysLeft(m) >= 0 && daysLeft(m) <= 7 : !active(m))) && U.match(q, m.name, m.code));
  return UI.table([
    { l: "Socio", f: m => UI.person(m.name, "Código " + m.code) },
    { l: "Plan", f: m => plan(m.plan).name, cls: "hide-sm" },
    { l: "Vence", f: m => `${U.date(m.until)}<br>${stBadge(m)}` },
    { l: "Visitas (mes)", f: m => m.visits, cls: "hide-sm" },
  ], rows, { click: "member" });
}
function vPlanes(S) {
  const month = S.pays.filter(p => p.t > Date.now() - 30 * 864e5);
  return `<div class="g g4">${PLANS.map(p => `<div class="plan ${p.id === "tri" ? "pop" : ""}"><b>${p.name}</b><div class="p">${U.bs(p.price)}</div><p class="small muted">${p.days === 1 ? "Un día de acceso" : p.days + " días de acceso libre"}</p><p class="small mt">${S.members.filter(m => m.plan === p.id && active(m)).length} socios activos</p></div>`).join("")}</div>
  ${UI.card("Últimos pagos", UI.table([
    { l: "Socio", f: p => UI.person(M(S, p.id).name, U.date(p.t)) }, { l: "Plan", f: p => plan(p.plan).name }, { l: "Método", f: p => UI.badge(p.met), cls: "hide-sm" }, { l: "Monto", f: p => `<b>${U.bs(p.amount)}</b>`, cls: "right" },
  ], S.pays.slice(0, 10)), { sub: "Cobrado en 30 días: " + U.bs(U.sum(month, p => p.amount)) })}`;
}
function vInicio(S) {
  const hrs = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21], v = [18, 32, 24, 12, 9, 8, 14, 16, 7, 6, 10, 22, 41, 48, 35, 15];
  const act = S.members.filter(active).length;
  return `${UI.kpis([
    { label: "Socios activos", value: act, delta: "▲ 12 este mes", ic: "users" },
    { label: "Ingresos del mes", value: U.bs(U.sum(S.pays, p => p.amount) + 14200), delta: "▲ 8%", ic: "cash" },
    { label: "Entrenando ahora", value: inside(S).length, delta: "en tiempo real", tone: "neu", ic: "dumbbell" },
    { label: "Por vencer (7 días)", value: S.members.filter(m => daysLeft(m) >= 0 && daysLeft(m) <= 7).length, delta: "recuérdales renovar", tone: "neu", ic: "clock", color: "#f59e0b" },
  ])}<div class="g g21">${UI.card("¿A qué hora viene la gente?", UI.bars(hrs.map((h, i) => ({ l: h + "h", v: v[i] })), { h: 230 }), { sub: "Promedio de ingresos por hora · la hora pico es 19:00" })}
  ${UI.card("Socios por plan", UI.donut(PLANS.slice(1).map((p, i) => ({ l: p.name, v: S.members.filter(m => m.plan === p.id).length, c: ["#f43f5e", "#f97316", "#8b5cf6"][i] })), { center: S.members.length, sub: "socios" }))}</div>`;
}

/* ---------- Acciones ---------- */
function admit(S, m) {
  if (!m) { S.ui.last = { id: null }; }
  else { const ok = active(m); S.ui.last = { id: m.id, ok }; S.log.unshift({ id: m.id, t: Date.now(), ok, out: false }); if (ok) m.visits++; else App.notify(`${m.name} intentó ingresar con membresía vencida`, "bad", "alert"); }
  App.save(); App.patch("#gres", resHTML(S)); App.patch("#glog", logHTML(S));
  if (S.ui.last?.ok) setTimeout(() => FX.burst(document.querySelector("#gres .res .ic"), ["#22c55e", "#a3e635", "#fff", "var(--a)"], 26), 250);
  if (innerWidth < 860) document.getElementById("gres")?.scrollIntoView({ behavior: "smooth", block: "center" });
  document.querySelector(".inside").innerHTML = `<i></i>${inside(S).length} personas entrenando ahora`;
  clearTimeout(S.ui.tm); S.ui.tm = setTimeout(() => { S.ui.last = null; App.patch("#gres", resHTML(S)); }, 6000);
}
const actions = {
  check(S, d, f) { f.reset(); admit(S, S.members.find(m => m.code === d.code.trim())); },
  scan(S, el) { const pool = S.members.filter(m => el.dataset.v === "ok" ? active(m) : !active(m)); App.patch("#gres", `<div class="scanbox"><div class="beam"></div></div>`); setTimeout(() => admit(S, pool[Math.floor(Math.random() * pool.length)]), 700); },
  renew(S, el) { renewModal(S, M(S, el.dataset.id)); },
  doRenew(S, d) {
    const m = M(S, d.id), p = plan(d.plan); m.plan = p.id; m.until = Math.max(m.until, U.day(0)) + p.days * 864e5;
    S.pays.unshift({ id: m.id, plan: p.id, amount: p.price, t: Date.now(), met: d.met }); UI.close();
    if (S.ui.last?.id === m.id) S.ui.last = { id: m.id, ok: true };
    App.update(); App.notify(`${m.name} renovó: ${p.name} (${U.bs(p.price)})`, "ok", "cash");
  },
  remind(S, el) { const m = M(S, el.dataset.id); UI.toast(`Recordatorio enviado a ${m.name.split(" ")[0]} por WhatsApp`, "ok", "msg"); },
  remindAll(S) { const n = S.members.filter(m => daysLeft(m) >= 0 && daysLeft(m) <= 7).length; App.notify(`${n} recordatorios de renovación enviados`, "ok", "msg"); },
  f(S, el) { S.ui.f = el.dataset.v; App.render(); },
  q(S, el) { S.ui.q = el.value; App.patch("#mt", membersTable(S)); },
  member(S, el) {
    const m = M(S, el.dataset.id);
    UI.modal({ title: "Ficha del socio", body: `<div class="g g2" style="align-items:center"><div class="card-qr"><b style="font-size:18px">IRON GYM</b><div class="q">${UI.qr(m.code, 150)}</div><b>${m.name}</b><p class="small" style="opacity:.85">Código ${m.code}</p></div>
      <div class="list"><div class="li"><span class="grow muted">Plan</span><b>${plan(m.plan).name}</b></div><div class="li"><span class="grow muted">Vence</span>${stBadge(m)}</div><div class="li"><span class="grow muted">Socio desde</span><b>${U.date(m.since, { month: "short", year: "numeric" })}</b></div><div class="li"><span class="grow muted">Visitas este mes</span><b>${m.visits}</b></div><div class="li"><span class="grow muted">Celular</span><b>${m.tel}</b></div></div></div>
      <p class="small muted mt">El socio recibe este QR en su celular y lo muestra en la entrada.</p>`,
      foot: `<button class="btn ghost" data-act="remind" data-id="${m.id}">${UI.icon("send", "sm")}Enviar QR</button><button class="btn" data-act="renew" data-id="${m.id}">${UI.icon("refresh", "sm")}Renovar</button>` });
  },
  newM() {
    UI.modal({ title: "Nuevo socio", body: `<form id="nm" data-submit="saveM" class="form"><label class="fld full"><span>Nombre completo</span><input class="in" name="name" required></label><label class="fld"><span>Celular</span><input class="in" name="tel" inputmode="tel"></label><label class="fld"><span>Plan</span><select class="in" name="plan">${PLANS.map(p => `<option value="${p.id}" ${p.id === "mes" ? "selected" : ""}>${p.name} · ${U.bs(p.price)}</option>`).join("")}</select></label><label class="fld full"><span>Método de pago</span><select class="in" name="met"><option>QR</option><option>Efectivo</option><option>Tarjeta</option></select></label></form>`,
      foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="nm">${UI.icon("check", "sm")}Registrar y cobrar</button>` });
  },
  saveM(S, d) {
    const p = plan(d.plan), code = String(1001 + S.members.length), m = { id: "M" + (101 + S.members.length), code, name: d.name, plan: p.id, until: U.day(p.days), tel: d.tel || "—", visits: 0, since: Date.now() };
    S.members.unshift(m); S.pays.unshift({ id: m.id, plan: p.id, amount: p.price, t: Date.now(), met: d.met }); UI.close(); App.update();
    App.notify(`Nuevo socio: ${m.name} · código ${code}`, "ok", "user"); actions.member(S, { dataset: { id: m.id } });
  },
};
function renewModal(S, m) {
  UI.modal({ title: "Renovar membresía", body: `<form id="rf" data-submit="doRenew" class="form"><input type="hidden" name="id" value="${m.id}"><p class="full">${UI.person(m.name, "Código " + m.code)}</p>
    <label class="fld full"><span>Plan</span><select class="in" name="plan">${PLANS.map(p => `<option value="${p.id}" ${p.id === m.plan ? "selected" : ""}>${p.name} · ${U.bs(p.price)}</option>`).join("")}</select></label>
    <label class="fld full"><span>Método de pago</span><select class="in" name="met"><option>QR</option><option>Efectivo</option><option>Tarjeta</option></select></label></form>`,
    foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="rf">${UI.icon("check", "sm")}Cobrar y renovar</button>` });
}

App.init({
  id: "gym", name: "GymAccess", biz: "Iron Gym", kind: "sistema para gimnasios", logo: "dumbbell",
  a: "#e11d2e", a2: "#f97316", user: ["Kevin Rocha", "Recepción"], mode: "dark",
  pals: [["Volt", "#84cc16", "#22c55e"], ["Eléctrico", "#2563eb", "#06b6d4"], ["Naranja", "#f97316", "#facc15"], ["Morado", "#9333ea", "#db2777"]],
  fonts: [["Barlow"], ["Archivo", "Archivo:wght@400;500;600;700;800"], ["Kanit", "Kanit:wght@400;500;600;700"]],
  layout: (c, B) => `<header class="gy-h"><div class="gy-in"><div class="gy-logo">${B.logo()}IRON<i>GYM</i></div>${B.nav("gy-nav")}<div class="sp"></div>${B.cust()}${B.bell()}${B.me()}</div></header>
    <div class="gy-t">${B.title()}<span>${c.name} · ${B.date}</span></div>${B.view()}${B.tabbar()}`,
  seed, actions,
  nav: [
    { id: "acceso", label: "Acceso", ic: "scan", title: "Recepción", view: vAcceso },
    { id: "socios", label: "Socios", ic: "users", view: vSocios, count: S => S.members.filter(m => !active(m)).length },
    { id: "planes", label: "Pagos", title: "Planes y pagos", ic: "cash", view: vPlanes },
    { id: "inicio", label: "Resumen", ic: "chart", title: "Resumen del gimnasio", view: vInicio },
  ],
});
