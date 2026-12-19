/* EduControl · Gestión académica: inscripciones, pensiones, notas y portal para padres */
const MESES = ["Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov"];
const CURSOS = ["1ro Sec. A", "2do Sec. A", "3ro Sec. B", "4to Sec. A", "5to Sec. A", "6to Sec. A"];
const MATERIAS = ["Matemática", "Lenguaje", "Ciencias Naturales", "Ciencias Sociales", "Inglés", "Física"];
const PENSION = 350;
const NOMBRES = ["Valentina", "Mateo", "Camila", "Santiago", "Luciana", "Sebastián", "Isabella", "Diego", "Mariana", "Joaquín", "Daniela", "Nicolás", "Sofía", "Thiago", "Antonella", "Gabriel", "Fernanda", "Adrián", "Renata", "Emiliano"];
const APELLIDOS = ["Quispe", "Mamani", "Choque", "Flores", "Gutiérrez", "Vargas", "Rojas", "Condori", "Mendoza", "Torrez", "Calle", "Ticona", "Salazar", "Aguilar", "Paredes"];
const TUTORES = ["Rosa", "Juan", "Carmen", "Luis", "Patricia", "Jorge", "Elena", "Marco", "Silvia", "Ramiro"];

// Meses que ya vencieron en la gestión actual (de febrero a noviembre)
const dueCount = () => { const m = new Date().getMonth(); return Math.max(0, Math.min(10, m - 1 + (new Date().getDate() >= 10 ? 1 : 0))); };

function seed() {
  const r = U.rng(5), students = [], due = dueCount();
  CURSOS.forEach((c, ci) => {
    for (let k = 0; k < 8; k++) {
      const nom = NOMBRES[Math.floor(r() * NOMBRES.length)], ap = APELLIDOS[Math.floor(r() * APELLIDOS.length)] + " " + APELLIDOS[Math.floor(r() * APELLIDOS.length)];
      const moroso = r() < .22, paid = MESES.map((_, i) => i < due ? !(moroso && i >= due - 1 - Math.floor(r() * 3)) : r() < .08);
      const nivel = 50 + r() * 40, notas = {};
      MATERIAS.forEach(m => { notas[m] = [0, 1, 2].map(t => t < 2 || due >= 8 ? Math.round(Math.min(100, Math.max(30, nivel + (r() - .5) * 26))) : null); });
      students.push({ id: "E" + (100 + students.length), name: nom + " " + ap, curso: c, ci: String(6000000 + Math.floor(r() * 3000000)), tutor: TUTORES[Math.floor(r() * TUTORES.length)] + " " + ap.split(" ")[0], cel: "7" + Math.floor(1000000 + r() * 8999999), paid, notas, beca: r() < .1 ? 25 : 0 });
    }
  });
  const pays = [];
  students.forEach(s => s.paid.forEach((p, i) => { if (p && i >= due - 2) pays.push({ id: U.uid(), sid: s.id, mes: i, monto: fee(s), t: Date.now() - Math.floor(r() * 25) * 864e5 - Math.floor(r() * 8) * 3600e3, met: r() < .6 ? "QR" : "Efectivo" }); }));
  pays.sort((a, b) => b.t - a.t);
  return { students, pays, notifs: [], kid: students[3].id };
}
const fee = s => PENSION * (1 - (s.beca || 0) / 100);
const debt = s => s.paid.filter((p, i) => !p && i < dueCount()).length;
const avg = arr => { const v = arr.filter(x => x != null); return v.length ? Math.round(U.sum(v) / v.length) : null; };
const prom = s => avg(MATERIAS.map(m => avg(s.notas[m])));
const ST = (S, id) => S.students.find(s => s.id === id);

/* ---------- Vistas ---------- */
function vInicio(S) {
  const due = dueCount(), mor = S.students.filter(debt), tot = S.students.length;
  const alDia = tot - mor.length;
  const porMes = MESES.map((m, i) => ({ l: m, v: Math.round(U.sum(S.students.filter(s => s.paid[i]), fee)) }));
  const deuda = U.sum(S.students, s => debt(s) * fee(s));
  return `
    ${UI.tip(`<b>Prueba:</b> en <a href="#pensiones" class="b" style="color:var(--a)">Pensiones</a> toca un mes en rojo para cobrarlo, o usa “Solo morosos” para ver quién debe en un clic.`)}
    ${UI.kpis([
      { label: "Estudiantes inscritos", value: tot, delta: CURSOS.length + " cursos", tone: "neu", ic: "users" },
      { label: "Pensiones al día", value: U.pct(alDia, tot) + "%", delta: alDia + " de " + tot + " estudiantes", tone: "neu", ic: "check" },
      { label: "Recaudado en la gestión", value: U.bs(U.sum(porMes, m => m.v)), ic: "cash" },
      { label: "Por cobrar", value: U.bs(deuda), delta: mor.length + " estudiantes con deuda", tone: "neg", ic: "alert", color: "#dc2626" },
    ])}
    <div class="g g21">
      ${UI.card("Recaudación por mes", UI.bars(porMes, { h: 240, fmt: v => U.bs(v), hi: Math.min(due - 1, 9) }), { sub: "Pensión mensual: " + U.bs(PENSION) })}
      ${UI.card("Estado de pagos", UI.donut([{ l: "Al día", v: alDia, c: "#22c55e" }, { l: "Deben 1 mes", v: mor.filter(s => debt(s) === 1).length, c: "#f59e0b" }, { l: "Deben 2 o más", v: mor.filter(s => debt(s) > 1).length, c: "#ef4444" }], { center: U.pct(alDia, tot) + "%", sub: "al día" }))}
    </div>
    <div class="g g2">
      ${UI.card("Últimos pagos", `<div class="list">${S.pays.slice(0, 6).map(p => { const s = ST(S, p.sid); return `<div class="li">${UI.av(s.name)}<div class="grow"><b>${U.esc(s.name)}</b><small>${s.curso} · Pensión ${MESES[p.mes]} · ${U.ago(p.t)}</small></div><b>${U.bs(p.monto)}</b></div>`; }).join("")}</div>`)}
      ${UI.card("Promedio por curso", `<div class="list">${CURSOS.map(c => { const v = avg(S.students.filter(s => s.curso === c).map(prom)); return `<div class="li"><div class="grow"><b>${c}</b>${UI.prog(v, v < 60 ? "#f59e0b" : null)}</div><b>${v}/100</b></div>`; }).join("")}</div>`)}
    </div>`;
}

function vEst(S) {
  const c = S.ui.c || "Todos", q = S.ui.q || "";
  return `<div class="card p0">
    <div class="card-h" style="flex-wrap:wrap"><div><h3>Estudiantes</h3><div class="muted">${S.students.length} inscritos en la gestión ${new Date().getFullYear()}</div></div><div class="sp"></div>
      <div style="width:250px;max-width:100%">${UI.search("q", "Nombre o CI…", q)}</div><button class="btn" data-act="newSt">${UI.icon("plus", "sm")}Inscribir</button></div>
    <div style="padding:0 20px 14px" class="hscroll">${UI.chips([["Todos", "Todos"], ...CURSOS.map(x => [x, x])], c, "curso")}</div>
    <div id="et">${estTable(S)}</div></div>`;
}
function estTable(S) {
  const c = S.ui.c || "Todos", q = S.ui.q || "";
  const rows = S.students.filter(s => (c === "Todos" || s.curso === c) && U.match(q, s.name, s.ci));
  return UI.table([
    { l: "Estudiante", f: s => UI.person(s.name, "CI " + s.ci) },
    { l: "Curso", f: s => UI.badge(s.curso, "a") },
    { l: "Tutor", f: s => `${U.esc(s.tutor)}<br><small class="muted">${s.cel}</small>`, cls: "hide-sm" },
    { l: "Promedio", f: s => { const p = prom(s); return `<b style="color:${p < 51 ? "#b91c1c" : "inherit"}">${p}</b>`; } },
    { l: "Pensiones", f: s => debt(s) ? UI.badge("Debe " + debt(s) + (debt(s) > 1 ? " meses" : " mes"), "bad") : UI.badge("Al día", "ok") },
  ], rows, { click: "ficha" });
}

function vPens(S) {
  const c = S.ui.pc || CURSOS[0], only = S.ui.mor, due = dueCount();
  let rows = S.students.filter(s => (c === "Todos" || s.curso === c));
  if (only) rows = rows.filter(debt);
  const mor = S.students.filter(debt);
  return `
    ${UI.kpis([
      { label: "Pensión mensual", value: U.bs(PENSION), ic: "tag" },
      { label: "Cobrado este mes", value: U.bs(U.sum(S.students.filter(s => s.paid[Math.max(0, due - 1)]), fee)), ic: "cash" },
      { label: "Morosos", value: mor.length, delta: "de " + S.students.length + " estudiantes", tone: "neg", ic: "alert", color: "#dc2626" },
      { label: "Deuda total", value: U.bs(U.sum(S.students, s => debt(s) * fee(s))), ic: "receipt" },
    ])}
    <div class="card p0">
      <div class="card-h" style="flex-wrap:wrap"><h3>Control de pensiones</h3><div class="sp"></div>
        <button class="btn ${only ? "" : "ghost"}" data-act="mor">${UI.icon("alert", "sm")}${only ? "Mostrando morosos" : "Solo morosos"}</button>
        ${only ? `<button class="btn soft" data-act="remind">${UI.icon("msg", "sm")}Recordar a ${rows.length} tutores</button>` : ""}</div>
      <div style="padding:0 20px 14px" class="hscroll">${UI.chips([["Todos", "Todos"], ...CURSOS.map(x => [x, x])], c, "pc")}</div>
      <div class="tbl-w"><table class="tbl pgrid"><thead><tr><th>Estudiante</th>${MESES.map(m => `<th class="m" style="text-align:center">${m}</th>`).join("")}<th class="right">Deuda</th></tr></thead>
      <tbody>${rows.map(s => `<tr><td>${UI.person(s.name, s.curso + (s.beca ? " · Beca " + s.beca + "%" : ""))}</td>${s.paid.map((p, i) => `<td class="m">${p ? `<span class="mo p" title="Pagado">✓</span>` : i < due ? `<button class="mo d" data-act="cobrar" data-id="${s.id}" data-m="${i}" title="Cobrar ${MESES[i]}">!</button>` : `<span class="mo f">·</span>`}</td>`).join("")}<td class="right"><b style="color:${debt(s) ? "#b91c1c" : "#15803d"}">${U.bs(debt(s) * fee(s))}</b></td></tr>`).join("") || `<tr><td colspan="12">${UI.empty("Nadie debe en este curso 🎉", "✅")}</td></tr>`}</tbody></table></div>
      <div class="row small muted" style="padding:14px 20px;gap:16px"><span><span class="mo p" style="width:20px;height:18px">✓</span> Pagado</span><span><span class="mo d" style="width:20px;height:18px">!</span> Vencido (toca para cobrar)</span><span><span class="mo f" style="width:20px;height:18px">·</span> Aún no vence</span></div>
    </div>`;
}

function vNotas(S) {
  const c = S.ui.nc || CURSOS[0], m = S.ui.nm || MATERIAS[0];
  const rows = S.students.filter(s => s.curso === c);
  const prs = rows.map(s => avg(s.notas[m]));
  return `
    <div class="card" style="padding:16px"><div class="row wrap" style="gap:14px">
      <label class="fld" style="min-width:180px"><span>Curso</span><select class="in" data-ch="nc">${CURSOS.map(x => `<option ${x === c ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      <label class="fld" style="min-width:200px"><span>Materia</span><select class="in" data-ch="nm">${MATERIAS.map(x => `<option ${x === m ? "selected" : ""}>${x}</option>`).join("")}</select></label>
      <div class="sp"></div><div class="row" style="gap:18px"><div><small class="muted">Promedio del curso</small><br><b style="font-size:22px">${avg(prs)}</b></div><div><small class="muted">Reprobados</small><br><b style="font-size:22px;color:var(--c-bad)">${prs.filter(p => p < 51).length}</b></div></div></div></div>
    ${UI.tip("Edita una nota y el promedio y el estado se recalculan solos. La nota mínima de aprobación es <b>51</b>.")}
    <div class="card p0"><div class="tbl-w"><table class="tbl"><thead><tr><th>Estudiante</th><th style="text-align:center">1er Trim.</th><th style="text-align:center">2do Trim.</th><th style="text-align:center">3er Trim.</th><th style="text-align:center">Promedio</th><th>Estado</th></tr></thead>
    <tbody>${rows.map(s => { const n = s.notas[m], p = avg(n); return `<tr><td>${UI.person(s.name, "CI " + s.ci)}</td>${n.map((v, t) => `<td style="text-align:center"><input class="in nin ${v != null && v < 51 ? "low" : ""}" type="number" min="0" max="100" value="${v ?? ""}" placeholder="–" data-ch="nota" data-id="${s.id}" data-t="${t}"></td>`).join("")}<td style="text-align:center"><b style="font-size:16px">${p ?? "–"}</b></td><td>${p == null ? "" : p >= 51 ? UI.badge("Aprobado", "ok") : UI.badge("Reprobado", "bad")}</td></tr>`; }).join("")}</tbody></table></div></div>`;
}

/* Credencial 3D: frente con datos y holograma, reverso con el QR de portería */
function idCard(s) {
  const d = debt(s), y = new Date().getFullYear();
  return `<div class="idc-w" data-tilt="16"><div class="idc" data-act="flip">
    <div class="idc-f shine holo"><div class="idc-top"><span class="idc-sh">${UI.icon("cap")}</span><div><b>U.E. San Andrés</b><small>Credencial estudiantil · Gestión ${y}</small></div></div>
      <div class="idc-m">${UI.av(s.name, "lg")}<div><b>${U.esc(s.name)}</b><small>${s.curso}</small><small>CI ${s.ci}</small></div></div>
      <div class="idc-b"><span>COD. ${s.id}</span><span class="st ${d ? "bad" : "ok"}">${d ? "Pensión pendiente" : "Habilitado"}</span></div></div>
    <div class="idc-k"><div class="qrw">${UI.qr("est-" + s.id, 112)}</div><div><b>Escanear en portería</b><small>Marca la asistencia y avisa al tutor que su hijo llegó.</small><small class="mt">Tutor: ${U.esc(s.tutor)}</small></div></div>
  </div></div>`;
}
function vPadres(S) {
  const s = ST(S, S.kid), d = debt(s), due = dueCount();
  const phone = `<div class="pp-h"><small>Hola, ${U.esc(s.tutor.split(" ")[0])} 👋</small><div class="row mt">${UI.av(s.name, "lg")}<div><b style="font-size:17px">${U.esc(s.name)}</b><br><small>${s.curso} · U.E. San Andrés</small></div></div></div>
    <div class="pp-c" style="${d ? "border-color:var(--t-bad-b);background:var(--t-bad)" : "border-color:var(--t-ok-b);background:var(--t-ok)"}"><h5>${d ? "⚠️ Pensiones pendientes" : "✅ Pensiones al día"}</h5><b style="font-size:22px">${U.bs(d * fee(s))}</b>${d ? `<button class="btn block mt" data-act="padPay">${UI.icon("qr", "sm")}Pagar con QR</button>` : ""}</div>
    <div class="pp-c"><h5>Pensiones ${new Date().getFullYear()}</h5><div class="mini-m">${MESES.map((m, i) => `<span style="background:${s.paid[i] ? "var(--t-ok2);color:var(--c-ok)" : i < due ? "var(--t-bad2);color:var(--c-bad)" : "var(--hover);color:var(--muted2)"}">${m}</span>`).join("")}</div></div>
    <div class="pp-c"><h5>Notas · Promedio ${prom(s)}</h5>${MATERIAS.map(m => { const p = avg(s.notas[m]); return `<div class="row" style="padding:6px 0;border-bottom:1px solid var(--hover)"><span class="small" style="flex:1">${m}</span>${UI.prog(p, p < 51 ? "#ef4444" : null).replace('class="prog"', 'class="prog" style="width:90px"')}<b class="small" style="width:28px;text-align:right">${p}</b></div>`; }).join("")}</div>
    <div class="pp-c"><h5>📢 Comunicados</h5><p class="small"><b>Reunión de padres</b> · viernes 19:00</p><p class="small muted">Entrega de libretas del 3er trimestre.</p></div><div style="height:10px"></div>`;
  return `<div class="g g12" style="align-items:start"><div class="col">
      ${UI.card("App para padres de familia", `<p class="muted">Cada tutor ve en su celular las pensiones, notas y comunicados de su hijo. Menos llamadas a secretaría y pagos más puntuales.</p>
        <label class="fld mt"><span>Ver como el tutor de…</span><select class="in" data-ch="kid">${S.students.slice(0, 24).map(x => `<option value="${x.id}" ${x.id === s.id ? "selected" : ""}>${U.esc(x.name)} (${x.curso})</option>`).join("")}</select></label>`)}
      ${UI.card("Credencial digital del estudiante", idCard(s), { sub: "Pasa el mouse para inclinarla y tócala para girarla" })}
      ${UI.tip("Elige un estudiante con deuda y paga desde la app del tutor: el pago aparece al instante en el panel de pensiones.")}
    </div>${UI.phone(phone)}</div>`;
}

/* ---------- Acciones ---------- */
function receipt(S, s, meses, met) {
  const monto = meses.length * fee(s);
  meses.forEach(i => { s.paid[i] = true; S.pays.unshift({ id: U.uid(), sid: s.id, mes: i, monto: fee(s), t: Date.now(), met }); });
  App.save(); App.render(); setTimeout(() => FX.burst(document.querySelector(".modal .rec"), ["#facc15", "var(--a)", "#22c55e", "#fff"], 24), 250);
  UI.modal({ title: "Pago registrado", body: `<div class="rec"><div style="text-align:center;margin-bottom:10px"><b>U.E. SAN ANDRÉS</b><br><small class="muted">Recibo N° ${1000 + S.pays.length}</small></div>
    <div class="r"><span class="muted">Estudiante</span><b>${U.esc(s.name)}</b></div><div class="r"><span class="muted">Curso</span><span>${s.curso}</span></div>
    <div class="r"><span class="muted">Concepto</span><span>Pensión ${meses.map(i => MESES[i]).join(", ")}</span></div><div class="r"><span class="muted">Método</span><span>${met}</span></div>
    <div class="r" style="border-top:1px dashed var(--line);margin-top:8px;padding-top:10px"><b>Total</b><b style="font-size:20px">${U.bs(monto)}</b></div></div>
    <p class="small muted mt">📲 Se envió el comprobante por WhatsApp al tutor (${s.cel}).</p>`, foot: `${UI.btn("Imprimir", "print", { tone: "ghost", ic: "printer" })}${UI.btn("Listo", "close")}` });
  App.notify(`Pago de ${U.bs(monto)} · ${s.name}`, "ok", "cash");
}
const actions = {
  flip(S, el) { el.classList.toggle("flipped"); },
  q(S, el) { S.ui.q = el.value; App.patch("#et", estTable(S)); },
  curso(S, el) { S.ui.c = el.dataset.v; App.render(); },
  pc(S, el) { S.ui.pc = el.dataset.v; App.render(); },
  mor(S) { S.ui.mor = !S.ui.mor; if (S.ui.mor) S.ui.pc = "Todos"; App.render(); },
  remind(S) {
    const n = S.students.filter(debt).length;
    UI.modal({ title: "Recordatorio a tutores", body: `<p class="muted small">Se enviará este mensaje por WhatsApp a ${n} tutores:</p><div class="tip mt" style="border-style:solid;background:var(--t-ok);border-color:var(--t-ok-b);align-items:flex-start">${UI.icon("msg")}<div>Estimado(a) <b>{tutor}</b>, le recordamos que <b>{estudiante}</b> tiene pendiente la pensión de <b>{meses}</b> por <b>{monto}</b>. Puede pagar con QR desde la app. ¡Gracias! — U.E. San Andrés</div></div>`,
      foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}${UI.btn("Enviar a " + n, "sendRem", { ic: "send" })}` });
  },
  sendRem(S) { UI.close(); App.notify(`Recordatorio enviado a ${S.students.filter(debt).length} tutores`, "ok", "send"); },
  cobrar(S, el) {
    const s = ST(S, el.dataset.id), pend = s.paid.map((p, i) => !p && i < dueCount() ? i : -1).filter(i => i >= 0);
    UI.modal({ title: "Cobrar pensión", body: `${UI.person(s.name, s.curso + " · Tutor: " + U.esc(s.tutor))}
      <p class="fld mt"><span>Meses a pagar</span></p><div class="chips" id="mm">${pend.map(i => `<button class="chip ${i === +el.dataset.m ? "on" : ""}" data-act="pickM" data-v="${i}">${MESES[i]} · ${U.bs(fee(s))}</button>`).join("")}</div>
      <label class="fld mt"><span>Método de pago</span><select class="in" id="met"><option>Efectivo</option><option>QR</option><option>Transferencia</option></select></label>`,
      foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn ok" data-act="doCobrar" data-id="${s.id}">${UI.icon("check", "sm")}Registrar pago</button>` });
  },
  pickM(S, el) { el.classList.toggle("on"); },
  doCobrar(S, el) {
    const s = ST(S, el.dataset.id), ms = [...document.querySelectorAll("#mm .chip.on")].map(b => +b.dataset.v);
    if (!ms.length) return UI.toast("Elige al menos un mes", "warn");
    receipt(S, s, ms, document.getElementById("met").value);
  },
  padPay(S) { const s = ST(S, S.kid); receipt(S, s, s.paid.map((p, i) => !p && i < dueCount() ? i : -1).filter(i => i >= 0), "QR (app de padres)"); },
  kid(S, el) { S.kid = el.value; App.update(); },
  nc(S, el) { S.ui.nc = el.value; App.render(); },
  nm(S, el) { S.ui.nm = el.value; App.render(); },
  nota(S, el) {
    const s = ST(S, el.dataset.id), m = S.ui.nm || MATERIAS[0], v = el.value === "" ? null : Math.max(0, Math.min(100, +el.value));
    s.notas[m][+el.dataset.t] = v; App.update(); UI.toast("Nota guardada · promedio actualizado", "ok");
  },
  ficha(S, el) {
    const s = ST(S, el.dataset.id), due = dueCount();
    UI.modal({ wide: true, title: "Ficha del estudiante", body: `<div class="row wrap" style="gap:16px">${UI.av(s.name, "lg")}<div style="flex:1"><b style="font-size:18px">${U.esc(s.name)}</b><br><span class="muted">${s.curso} · CI ${s.ci}${s.beca ? " · Beca " + s.beca + "%" : ""}</span></div>${debt(s) ? UI.badge("Debe " + U.bs(debt(s) * fee(s)), "bad") : UI.badge("Al día", "ok")}</div>
      <div class="g g2 mt"><div class="card" style="box-shadow:none"><h3 style="font-size:14px;margin-bottom:10px">Tutor</h3><p><b>${U.esc(s.tutor)}</b></p><p class="muted">📱 ${s.cel}</p></div>
      <div class="card" style="box-shadow:none"><h3 style="font-size:14px;margin-bottom:10px">Pensiones</h3><div class="mini-m">${MESES.map((m, i) => `<span style="background:${s.paid[i] ? "var(--t-ok2);color:var(--c-ok)" : i < due ? "var(--t-bad2);color:var(--c-bad)" : "var(--hover);color:var(--muted2)"}">${m}</span>`).join("")}</div></div></div>
      <div class="card mt" style="box-shadow:none"><h3 style="font-size:14px;margin-bottom:10px">Notas · promedio general ${prom(s)}</h3>${MATERIAS.map(m => { const p = avg(s.notas[m]); return `<div class="row" style="padding:5px 0"><span style="flex:1">${m}</span><span class="muted small">${s.notas[m].map(v => v ?? "–").join(" · ")}</span><b style="width:40px;text-align:right">${p}</b></div>`; }).join("")}</div>`,
      foot: `${UI.btn("Imprimir libreta", "print", { tone: "ghost", ic: "printer" })}${UI.btn("Cerrar", "close")}` });
  },
  newSt() {
    UI.modal({ title: "Inscribir estudiante", body: `<form id="sf" data-submit="saveSt" class="form">
      <label class="fld full"><span>Nombre completo</span><input class="in" name="name" required></label>
      <label class="fld"><span>CI</span><input class="in" name="ci" required></label>
      <label class="fld"><span>Curso</span><select class="in" name="curso">${CURSOS.map(c => `<option>${c}</option>`).join("")}</select></label>
      <label class="fld"><span>Tutor</span><input class="in" name="tutor" required></label>
      <label class="fld"><span>Celular del tutor</span><input class="in" name="cel" required></label>
      <label class="fld full"><span>Beca</span><select class="in" name="beca"><option value="0">Sin beca</option><option value="25">25%</option><option value="50">50%</option></select></label></form>`,
      foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="sf">${UI.icon("check", "sm")}Inscribir</button>` });
  },
  saveSt(S, d) {
    const notas = {}; MATERIAS.forEach(m => notas[m] = [null, null, null]);
    S.students.unshift({ id: "E" + (100 + S.students.length), name: d.name, ci: d.ci, curso: d.curso, tutor: d.tutor, cel: d.cel, beca: +d.beca, paid: MESES.map(() => false), notas });
    UI.close(); S.ui.c = "Todos"; App.update(); App.notify(`${d.name} inscrito en ${d.curso}`, "ok", "user");
  },
  print() { window.print(); },
};

App.init({
  id: "colegios", name: "EduControl", biz: "U.E. San Andrés", kind: "sistema para colegios", logo: "cap",
  a: "#1d4ed8", a2: "#3b82f6", user: ["Lic. Mónica Paz", "Secretaría"],
  pals: [["Granate", "#9f1239", "#be123c"], ["Verde", "#15803d", "#16a34a"], ["Púrpura", "#6d28d9", "#7c3aed"], ["Celeste", "#0284c7", "#0ea5e9"]],
  fonts: [["Lexend"], ["Nunito", "Nunito:wght@400;600;700;800"], ["Source Sans 3", "Source+Sans+3:wght@400;600;700"]],
  layout: (c, B) => `<header class="ed-h"><div class="ed-in">${B.logo()}<div class="ed-name"><small>Unidad Educativa</small><b>San Andrés</b><span>Gestión 2026 · ${c.name}</span></div><div class="sp"></div>${B.cust()}${B.bell()}${B.me()}</div>
    <div class="ed-tabs">${B.nav("ed-nav")}</div></header>
    <div class="ed-page"><div class="ed-title">${B.title()}<span>${B.date}</span></div>${B.view()}</div>${B.tabbar()}`,
  seed, actions,
  nav: [
    { id: "inicio", label: "Inicio", ic: "home", title: "Panel de dirección", view: vInicio },
    { id: "estudiantes", label: "Estudiantes", ic: "users", view: vEst },
    { id: "pensiones", label: "Pensiones", ic: "cash", view: vPens, count: S => S.students.filter(debt).length },
    { id: "notas", label: "Notas", ic: "book", title: "Registro de notas", view: vNotas },
    { id: "padres", label: "App de padres", short: "Padres", ic: "phone", view: vPadres },
  ],
});
