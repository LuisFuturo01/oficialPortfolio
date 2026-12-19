/* Asistente IA · Atiende a tus clientes las 24 horas con la información de tu negocio */
const BIZ = "Óptica Visión Plus";
const KB = [
  ["Horario", "horario hora horas abren abierto cierran atienden domingo sabado feriado", "Atendemos de lunes a sábado de 9:00 a 20:00 y los domingos de 10:00 a 14:00. 🕘"],
  ["Ubicación", "donde ubicacion direccion sucursal queda llegar mapa", "Estamos en la Av. Arce #2510, Sopocachi, frente a la plaza Isabel la Católica. 📍 También tenemos sucursal en el Megacenter."],
  ["Precios de lentes", "precio precios cuesta cuanto vale lentes anteojos gafas montura monturas lunas costo", "Las monturas van desde Bs 180 y las lunas con tu medida desde Bs 250.\n🔥 Promo del mes: montura + lunas antirreflejo desde Bs 390."],
  ["Examen de la vista", "examen vista consulta medida medir optometra optometrista graduacion", "El examen de la vista es GRATIS si compras tus lentes con nosotros, o Bs 50 si solo es la consulta. Dura unos 20 minutos. ¿Quieres que te agende una cita? 👓"],
  ["Lentes de contacto", "contacto pupilentes lentillas", "Sí, tenemos lentes de contacto mensuales desde Bs 160 la caja y de colores desde Bs 220. Necesitas tu medida actualizada."],
  ["Formas de pago", "pago pagar qr tarjeta cuotas efectivo transferencia", "Aceptamos efectivo, QR y tarjetas. Con tarjeta puedes pagar en 3 cuotas sin interés. 💳"],
  ["Tiempo de entrega", "demora tarda tiempo listos cuando entregan dias", "Tus lentes están listos en 48 horas. Si son lunas especiales (progresivos), en 5 días hábiles."],
  ["Envíos", "envio envios delivery domicilio enviar mandan", "Hacemos envíos a domicilio en La Paz por Bs 15, ¡gratis en compras desde Bs 500! 🛵"],
].map(([t, k, a], i) => ({ id: "kb" + i, t, k, a, hits: [34, 21, 58, 27, 9, 14, 12, 8][i] }));

const SUG = ["¿Cuál es su horario?", "¿Cuánto cuestan los lentes?", "¿Dónde están?", "Quiero un examen de la vista", "¿Aceptan QR?"];
const BUY = /\b(quiero|agendar|agenda|cita|reservar|comprar|turno|me interesa)\b/;

function seed() {
  return {
    kb: KB.map(k => ({ ...k })),
    chat: [{ me: false, text: `¡Hola! 👋 Soy Ana, la asistente virtual de ${BIZ}. Puedo ayudarte con precios, horarios, citas y más. ¿En qué te ayudo?`, t: Date.now() }],
    log: [], flow: null,
    leads: [
      { id: "L1", name: "Carolina Ríos", need: "Examen de la vista", when: "Sábado por la mañana", st: "Nuevo", t: Date.now() - 50 * 60e3, canal: "Web" },
      { id: "L2", name: "Jorge Salinas", need: "Lentes progresivos", when: "Esta semana", st: "Contactado", t: Date.now() - 5 * 3600e3, canal: "WhatsApp" },
      { id: "L3", name: "Daniela Paz", need: "Lentes de contacto de color", when: "Mañana", st: "Vendido", t: Date.now() - 26 * 3600e3, canal: "Web" },
    ],
    convs: [
      { name: "Visitante #1842", last: "¿Hacen envíos a El Alto?", res: true, t: Date.now() - 12 * 60e3, n: 6 },
      { name: "Carolina Ríos", last: "Perfecto, el sábado a las 10", res: true, t: Date.now() - 50 * 60e3, n: 9 },
      { name: "Visitante #1839", last: "¿Tienen lentes para computadora?", res: false, t: Date.now() - 2 * 3600e3, n: 4 },
      { name: "Jorge Salinas", last: "Gracias, los paso a ver", res: true, t: Date.now() - 5 * 3600e3, n: 11 },
    ],
    hours: [2, 1, 0, 0, 0, 1, 3, 6, 11, 14, 12, 15, 18, 13, 12, 16, 19, 22, 25, 21, 16, 12, 8, 4],
    notifs: [],
  };
}

/* ---------- "Cerebro": entiende la pregunta y busca en la base de conocimiento ---------- */
function think(S, text) {
  const n = U.norm(text), words = n.replace(/[^a-z0-9ñ ]/g, " ").split(/\s+/).filter(w => w.length > 2 || w === "qr");
  if (S.flow === "name") return { kind: "flow", reply: `¡Mucho gusto, ${cap(text)}! 😊 ¿Qué día te queda mejor para venir? (por ejemplo: “sábado en la mañana”)`, set: { flow: "day", lname: cap(text) }, intent: "Captura de datos · nombre" };
  if (S.flow === "day") return { kind: "lead", reply: `¡Listo, ${S.lname}! ✅ Te reservé para ${text}. Una asesora te escribirá para confirmar la hora exacta. ¿Te ayudo con algo más?`, set: { flow: null }, intent: "Captura de datos · fecha", when: text };
  if (/^(hola|buenas|buen dia|buenos dias|buenas tardes|buenas noches|hey|que tal)/.test(n)) return { reply: "¡Hola! 😊 ¿En qué te puedo ayudar hoy? Puedo darte precios, horarios o agendarte una cita.", intent: "Saludo", conf: 99 };
  if (/(gracias|genial|perfecto|ok gracias)/.test(n)) return { reply: "¡Con gusto! Si necesitas algo más, aquí estoy las 24 horas. 💜", intent: "Agradecimiento", conf: 98 };
  if (BUY.test(n) && !/(precio|cuanto|cuesta|horario|donde|demora)/.test(n)) return { kind: "flow", reply: "¡Genial! Te ayudo a agendar tu cita 🗓️ ¿Cuál es tu nombre?", set: { flow: "name", lneed: /contacto/.test(n) ? "Lentes de contacto" : /examen|vista|medida/.test(n) ? "Examen de la vista" : "Compra de lentes" }, intent: "Intención de compra", conf: 94 };
  let best = null, bs = 0;
  S.kb.forEach(k => { const keys = U.norm(k.k).split(/\s+/); const s = words.filter(w => keys.some(kk => kk.startsWith(w) || w.startsWith(kk))).length; if (s > bs) { bs = s; best = k; } });
  if (best) return { reply: best.a, intent: "Pregunta frecuente", src: best, conf: Math.min(99, 72 + bs * 9 + Math.floor(Math.random() * 5)) };
  return { kind: "human", reply: "Buena pregunta 🤔 No tengo esa información todavía, así que se la pasé a una asesora. Te responderá en unos minutos por aquí o por WhatsApp.", intent: "Sin respuesta en la base", conf: 31 };
}
const cap = s => s.trim().split(/\s+/).slice(0, 3).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(" ");

/* ---------- Vistas ---------- */
const msgHTML = m => `<div class="msg ${m.me ? "me" : "bot"}">${U.esc(m.text)}<small>${U.time(m.t)}</small></div>`;
const chatBody = S => S.chat.map(msgHTML).join("") + (S.ui.typing ? `<div class="msg bot typing"><i></i><i></i><i></i></div>` : "");
const evHTML = e => `<div class="ev"><div class="q">“${U.esc(e.q)}”</div><div class="meta">${UI.badge(e.intent, e.kind === "human" ? "bad" : e.kind === "lead" ? "ok" : "a")}${e.src ? UI.badge("Fuente: " + e.src, "info") : ""}${UI.badge("analizado en " + e.ms + " ms")}</div>${e.conf ? `<div class="conf"><i style="width:${e.conf}%;${e.conf < 50 ? "background:#ef4444" : ""}"></i></div><small class="muted">Confianza ${e.conf}%</small>` : ""}</div>`;
function vChat(S) {
  return `<div class="g g2" style="align-items:start">
    <div class="chatw"><div class="ch-h"><div class="ava"><div class="ai-orb mini" id="orb2"><i></i><i></i><i></i><span></span></div></div><div style="flex:1"><b>Ana · Asistente virtual</b><br><small>${BIZ} · responde al instante</small></div><button class="ibtn" style="background:rgba(255,255,255,.15);border:0;color:#fff" data-act="restart" title="Nueva conversación">${UI.icon("refresh", "sm")}</button></div>
      <div class="ch-b" id="cb">${chatBody(S)}</div>
      <div class="sug">${SUG.map(s => `<button data-act="sug" data-v="${U.esc(s)}">${U.esc(s)}</button>`).join("")}</div>
      <form class="ch-f" data-submit="say"><input class="in" name="m" placeholder="Escribe tu mensaje…" autocomplete="off"><button class="btn">${UI.icon("send", "sm")}</button></form></div>
    <div class="col">
      ${UI.card(`${UI.icon("sparkles", "sm")} Lo que piensa el asistente`, `<div class="ai-core"><div class="ai-orb" id="orb"><i></i><i></i><i></i><span></span></div><div><b id="orbst">En espera</b><small class="muted">Entiende lo que escribe el cliente y busca la respuesta en tu información.</small></div></div><div class="brain" id="brain">${S.log.length ? S.log.map(evHTML).join("") : `<p class="muted small">Escríbele algo al asistente y aquí verás, en tiempo real, cómo entiende la pregunta y de dónde saca la respuesta.</p>`}</div>`, { sub: "Panel en vivo (solo lo ves tú)" })}
      ${UI.tip(`<b>Prueba:</b> pregúntale “¿abren el domingo?”, luego di “quiero una cita”. Después cambia el horario en <a href="#conocimiento" class="b" style="color:var(--a)">Conocimiento</a> y pregúntale otra vez.`)}
    </div></div>`;
}
function vKB(S) {
  return `${UI.tip("El asistente responde <b>solo con la información de tu negocio</b>. Edita una respuesta y al instante empieza a usarla.")}
  <div class="row"><div><b>${S.kb.length} temas</b> <span class="muted">en la base de conocimiento</span></div><div class="sp"></div><button class="btn" data-act="newKB">${UI.icon("plus", "sm")}Nuevo tema</button></div>
  <div class="g g2">${S.kb.map(k => `<div class="kb"><div class="row"><b style="font-size:15px">${U.esc(k.t)}</b><div class="sp"></div>${UI.badge(k.hits + " consultas", "a")}<button class="btn sm ghost icon" data-act="editKB" data-id="${k.id}">${UI.icon("edit", "sm")}</button></div>
    <p style="font-size:13.5px;white-space:pre-line">${U.esc(k.a)}</p><div class="kw">${k.k.split(" ").slice(0, 7).map(w => `<span class="badge">${w}</span>`).join("")}</div></div>`).join("")}</div>`;
}
function vLeads(S) {
  const ST = { Nuevo: "info", Contactado: "warn", Vendido: "ok" };
  return `<div class="g g2" style="align-items:start">
    ${UI.card("Clientes interesados", `<div class="list">${S.leads.map(l => `<div class="li">${UI.av(l.name)}<div class="grow"><b>${U.esc(l.name)}</b><small>${U.esc(l.need)} · ${U.esc(l.when)} · ${l.canal} · ${U.ago(l.t)}</small></div><button class="badge ${ST[l.st]}" style="border:0;cursor:pointer" data-act="leadSt" data-id="${l.id}">${l.st}</button></div>`).join("")}</div>`, { sub: "El asistente pide nombre y fecha y te los deja aquí" })}
    ${UI.card("Conversaciones recientes", `<div class="list">${S.convs.map(c => `<div class="li"><span class="av sq" style="background:var(--soft);color:var(--a)">${UI.icon("msg", "sm")}</span><div class="grow"><b>${U.esc(c.name)}</b><small>“${U.esc(c.last)}” · ${c.n} mensajes · ${U.ago(c.t)}</small></div>${c.res ? UI.badge("Resuelta por IA", "ok") : UI.badge("Pasó a humano", "warn")}</div>`).join("")}</div>`)}
  </div>`;
}
function vMet(S) {
  const tot = U.sum(S.hours), top = [...S.kb].sort((a, b) => b.hits - a.hits).slice(0, 5), cols = ["#8b5cf6", "#06b6d4", "#22c55e", "#f59e0b", "#ef4444"];
  return `${UI.kpis([
    { label: "Mensajes atendidos (7 días)", value: U.num(tot * 7), ic: "msg" },
    { label: "Resueltos sin humano", value: "87%", delta: "▲ 6 puntos", ic: "bot" },
    { label: "Tiempo de respuesta", value: "2 s", delta: "antes: 38 min", tone: "neu", ic: "zap" },
    { label: "Clientes captados", value: S.leads.length + 23, delta: "este mes", tone: "neu", ic: "users" },
  ])}
  <div class="g g21">${UI.card("¿A qué hora te escriben?", UI.bars(S.hours.map((v, i) => ({ l: i % 3 === 0 ? i + "h" : "", v })), { h: 220 }), { sub: "El 31% de los mensajes llega fuera de tu horario de atención" })}
  ${UI.card("Temas más consultados", UI.donut(top.map((k, i) => ({ l: k.t, v: k.hits, c: cols[i] })), { center: U.sum(top, k => k.hits), sub: "consultas" }))}</div>`;
}

/* ---------- Acciones ---------- */
function ask(S, text) {
  if (!text.trim() || S.ui.typing) return;
  S.chat.push({ me: true, text, t: Date.now() });
  S.ui.typing = true; paintChat(S); orbState(true, "Pensando…");
  const t0 = performance.now(), r = think(S, text), ms = Math.max(1, Math.round((performance.now() - t0) * 10) / 10);
  setTimeout(() => {
    S.ui.typing = false;
    S.chat.push({ me: false, text: r.reply, t: Date.now() });
    if (r.set) Object.assign(S, r.set);
    if (r.src) r.src.hits++;
    S.log.unshift({ q: text, intent: r.intent, src: r.src?.t, conf: r.conf, kind: r.kind, ms });
    S.log = S.log.slice(0, 20);
    if (r.kind === "lead") { S.leads.unshift({ id: "L" + U.uid(), name: S.lname, need: S.lneed || "Consulta", when: r.when, st: "Nuevo", t: Date.now(), canal: "Web" }); App.notify(`Nuevo cliente interesado: ${S.lname} (${r.when})`, "ok", "user"); }
    if (r.kind === "human") App.notify("Una pregunta necesita respuesta humana", "warn", "msg");
    paintChat(S); App.save(); typeLast(r.reply); orbState(false, r.conf ? `Respondió · confianza ${r.conf}%` : "Respondió");
  }, 700 + Math.min(1400, r.reply.length * 9));
}
/* El orbe acelera mientras "piensa" y la respuesta se escribe letra por letra, como una IA real */
function orbState(on, txt) { ["orb", "orb2"].forEach(id => document.getElementById(id)?.classList.toggle("think", on)); const t = document.getElementById("orbst"); if (t) t.textContent = txt; }
function typeLast(text) {
  const m = [...document.querySelectorAll("#cb .msg.bot")].pop(); if (!m || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sm = m.querySelector("small"), chars = Array.from(text), box = document.getElementById("cb");
  [...m.childNodes].forEach(n => n !== sm && n.remove()); const sp = document.createElement("span"); m.insertBefore(sp, sm); sm.style.opacity = 0; m.classList.add("streaming");
  let i = 0; const tick = setInterval(() => { if (!sp.isConnected) return clearInterval(tick); sp.append(chars.slice(i, i + 3).join("")); i += 3; box.scrollTop = box.scrollHeight; if (i >= chars.length) { clearInterval(tick); sm.style.opacity = ""; m.classList.remove("streaming"); } }, 18);
}
function paintChat(S) {
  App.patch("#cb", chatBody(S)); const b = document.getElementById("cb"); if (b) b.scrollTop = b.scrollHeight;
  App.patch("#brain", S.log.length ? S.log.map(evHTML).join("") : "");
}
const actions = {
  say(S, d, f) { f.reset(); ask(S, d.m); },
  sug(S, el) { ask(S, el.dataset.v); },
  restart(S) { S.chat = seed().chat; S.flow = null; S.log = []; App.update(); },
  editKB(S, el) { kbForm(S.kb.find(k => k.id === el.dataset.id)); },
  newKB() { kbForm({ t: "", k: "", a: "" }); },
  saveKB(S, d) { const k = S.kb.find(x => x.id === d.id), v = { t: d.t, k: U.norm(d.k), a: d.a }; if (k) Object.assign(k, v); else S.kb.push({ id: "kb" + U.uid(), hits: 0, ...v }); UI.close(); App.update(); UI.toast("El asistente ya usa esta información", "ok", "sparkles"); },
  leadSt(S, el) { const l = S.leads.find(x => x.id === el.dataset.id), o = ["Nuevo", "Contactado", "Vendido"]; l.st = o[(o.indexOf(l.st) + 1) % 3]; App.update(); },
};
function kbForm(k) {
  UI.modal({ title: k.id ? "Editar tema" : "Nuevo tema", body: `<form id="kf" data-submit="saveKB" class="col"><input type="hidden" name="id" value="${k.id || ""}">
    <label class="fld"><span>Tema</span><input class="in" name="t" value="${U.esc(k.t)}" required placeholder="Ej. Garantía"></label>
    <label class="fld"><span>Palabras con las que te preguntan</span><input class="in" name="k" value="${U.esc(k.k)}" required placeholder="garantia arreglo roto"></label>
    <label class="fld"><span>Respuesta del asistente</span><textarea class="in" name="a" rows="5" required>${U.esc(k.a)}</textarea></label></form>`,
    foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="kf">${UI.icon("check", "sm")}Guardar</button>` });
}

App.init({
  id: "asistente", name: "Asistente IA", biz: BIZ, kind: "asistente con IA", logo: "bot", version: 1,
  a: "#8b5cf6", a2: "#06b6d4", user: ["Lucía Ferrufino", "Gerente"], mode: "dark",
  pals: [["Aurora", "#22d3ee", "#a3e635"], ["Fuego", "#f97316", "#ec4899"], ["Menta", "#10b981", "#06b6d4"], ["Hielo", "#60a5fa", "#c084fc"]],
  fonts: [["Sora"], ["Manrope", "Manrope:wght@400;500;600;700"], ["Inter", "Inter:wght@400;500;600;700"]],
  layout: (c, B) => `<div class="ai-app"><aside class="ai-rail">${B.logo()}${B.nav("ai-nav")}${B.cust()}${B.bell()}</aside>
    <div class="ai-main"><header class="ai-top"><div class="grow"><small>${BIZ} · ${c.name}</small>${B.title()}</div><span class="ai-live"><i></i>Ana está en línea · responde al instante</span>${B.me()}</header>${B.view()}</div></div>${B.tabbar()}`,
  seed, actions,
  nav: [
    { id: "chat", label: "Probar", short: "Chat", ic: "msg", title: "Conversa con el asistente", view: vChat, after: S => { const b = document.getElementById("cb"); if (b) b.scrollTop = b.scrollHeight; } },
    { id: "conocimiento", label: "Conocimiento", ic: "book", title: "Lo que sabe el asistente", view: vKB },
    { id: "clientes", label: "Clientes", title: "Clientes y chats", ic: "users", view: vLeads, count: S => S.leads.filter(l => l.st === "Nuevo").length },
    { id: "metricas", label: "Métricas", ic: "chart", view: vMet },
  ],
});
