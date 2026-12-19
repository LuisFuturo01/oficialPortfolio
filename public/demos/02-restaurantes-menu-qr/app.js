/* MenúQR · Menú digital con QR, pedidos por mesa y cambios de precio al instante */
const CATS = ["Entradas", "Parrilla", "Platos típicos", "Bebidas", "Postres"];
const BG = { Entradas: "var(--t-warn)", Parrilla: "var(--t-bad)", "Platos típicos": "var(--t-warn)", Bebidas: "var(--t-info)", Postres: "var(--t-pink)" };
const DISHES = [
  ["🥟", "Salteñas de carne (2 u.)", "Entradas", 16, "Jugosas, horneadas cada mañana."],
  ["🧀", "Tequeños con llajua", "Entradas", 22, "8 unidades con queso derretido y llajua de la casa."],
  ["🥗", "Ensalada de la huerta", "Entradas", 25, "Lechugas, tomate, palta y vinagreta de limón."],
  ["🥩", "Bife de chorizo 400 g", "Parrilla", 85, "Con papas rústicas y ensalada. Término a elección."],
  ["🍖", "Costilla de cerdo BBQ", "Parrilla", 68, "Cocción lenta, salsa BBQ ahumada y yuca frita."],
  ["🌭", "Parrillada para 2", "Parrilla", 150, "Chorizo, chinchulín, pollo, carne y guarniciones."],
  ["🍗", "Pollo a la brasa (1/4)", "Parrilla", 38, "Marinado 24 h, con papas y ensalada."],
  ["🍲", "Silpancho cochabambino", "Platos típicos", 35, "Carne apanada, arroz, papa, huevo y sarza."],
  ["🌶️", "Picante de pollo", "Platos típicos", 40, "Ají colorado, chuño phuti y arroz."],
  ["🫓", "Pique macho", "Platos típicos", 55, "Para compartir: carne, salchicha, papas, locoto y huevo."],
  ["🥤", "Limonada frozen", "Bebidas", 14, "Con hierbabuena."],
  ["🍺", "Cerveza artesanal", "Bebidas", 25, "Rubia o roja, 500 ml."],
  ["🍹", "Chicha de maní", "Bebidas", 12, "Receta de la abuela."],
  ["☕", "Api con pastel", "Bebidas", 15, "Api morado caliente y pastel de queso."],
  ["🍮", "Flan casero", "Postres", 15, "Con dulce de leche."],
  ["🍨", "Helado de canela", "Postres", 14, "Con frutillas frescas."],
  ["🍰", "Torta de chocolate", "Postres", 20, "Húmeda, con ganache."],
].map(([em, name, cat, price, desc], i) => ({ id: "d" + i, em, name, cat, price, desc, on: i !== 5, views: 40 + ((i * 37) % 90) }));

function seed() {
  const o = (mesa, items, st, min) => ({ id: "P" + U.uid(), mesa, items, st, t: Date.now() - min * 60e3 });
  return {
    dishes: DISHES.map(d => ({ ...d })), cart: [], screen: "menu", tab: "Entradas", flash: null,
    orders: [
      o(3, [["d7", 2], ["d10", 2]], "nuevo", 2),
      o(7, [["d3", 1], ["d11", 2], ["d0", 1]], "cocina", 11),
      o(1, [["d9", 1], ["d12", 3]], "cocina", 18),
      o(5, [["d4", 1], ["d14", 2]], "servido", 35),
    ],
    scans: [32, 41, 38, 52, 61, 88, 74],
    notifs: [],
  };
}

const D = (S, id) => S.dishes.find(d => d.id === id);
/* Fotos libres de licencia (Unsplash) para cada plato; los que no tienen usan un ícono SVG */
const IMG = ["saltenas", "", "ensalada", "bife", "costilla", "parrillada", "pollo", "silpancho", "picante", "pique", "", "cerveza", "chicha", "api", "", "helado", "torta"];
const ph = (d, cls = "") => { const k = IMG[+String(d.id).slice(1)]; return /^d\d+$/.test(d.id) && k ? UI.thumb(d.em, d.name, { img: "../assets/img/food/" + k + ".jpg", cls }) : UI.thumb(d.em, d.name, { cls }); };
const foodImg = d => { const k = IMG[+String(d.id).slice(1)]; return /^d\d+$/.test(d.id) && k ? "../assets/img/food/" + k + ".jpg" : ""; };
const HOT = d => d.cat === "Parrilla" || d.cat === "Platos típicos" || d.id === "d0";
/* Plato de porcelana con la comida encima (se usa en el menú, la ficha 3D y la vitrina) */
const plate = (d, cls = "") => { const u = foodImg(d); return `<div class="plate ${cls}">${u ? `<div class="food" style="background-image:url(${u})"></div>` : UI.thumb(d.em, d.name, { cls: "food" })}</div>`; };
const ings = d => d.desc.split(/[,.;:]|\by\b|\bcon\b|\bde la\b/i).map(s => s.trim()).filter(s => s.length > 2 && s.length < 24).slice(0, 4).map(s => s[0].toUpperCase() + s.slice(1));
const cartN = S => U.sum(S.cart, c => c[1]);
const cartT = S => U.sum(S.cart, ([id, q]) => D(S, id).price * q);
const ordT = (S, o) => U.sum(o.items, ([id, q]) => (D(S, id)?.price || 0) * q);
const MESA = 4;

/* ---------- Menú del cliente (teléfono) ---------- */
function menuHTML(S) {
  if (S.screen === "cart") return cartSheet(S);
  if (S.screen === "dish") return dishSheet(S);
  if (S.screen === "sent") return `<div class="sheet" style="text-align:center;padding-top:110px"><div class="okc">${UI.icon("check", "xl")}</div><h3>¡Pedido enviado!</h3><p class="muted small">Tu pedido llegó a la cocina. Mesa ${MESA}.<br>Te avisaremos cuando esté listo.</p><button class="btn mt" data-act="scr" data-v="menu">Volver al menú</button></div>`;
  return `
    <div class="mq-cover"></div>
    <div class="mq-head"><div class="lg">${UI.icon("flame", "lg")}</div><h2>La Cantera Grill</h2><p>Parrilla y comida boliviana · Sopocachi</p>
      <div class="row mt" style="gap:8px">${UI.badge("● Abierto", "ok")}${UI.badge("Mesa " + MESA, "a")}<span class="badge warn">${UI.icon("star", "emo")} 4,8</span></div></div>
    <div class="mq-tabs">${CATS.map(c => `<button class="${S.tab === c ? "on" : ""}" data-act="tab" data-v="${c}">${c}</button>`).join("")}</div>
    ${CATS.map(c => `<div class="mq-sec" id="sec-${c.replace(/\W/g, "")}"><h4>${c}</h4>${S.dishes.filter(d => d.cat === c).map(d => `
      <div class="dish ${d.on ? "" : "off"} ${S.flash === d.id ? "flash" : ""}"><button class="ph" data-act="dish" data-id="${d.id}" aria-label="Ver ${U.esc(d.name)} en 3D">${plate(d, "sm")}<span class="p3">3D</span></button>
        <div class="t"><b>${U.esc(d.name)}</b><small>${U.esc(d.desc)}</small><div class="pr">${U.bs(d.price)}${d.old ? `<s>${U.bs(d.old)}</s>` : ""}</div></div>
        ${d.on ? `<button class="add" data-act="cadd" data-id="${d.id}" aria-label="Agregar">${UI.icon("plus", "sm")}</button>` : ""}</div>`).join("")}</div>`).join("")}
    ${S.cart.length ? `<div class="mq-bar"><span class="cnt">${cartN(S)}</span><div style="flex:1"><small style="opacity:.7">Tu pedido</small><br><b>${U.bs(cartT(S))}</b></div><button class="btn sm" data-act="scr" data-v="cart">Ver pedido</button></div>` : `<div style="height:20px"></div>`}`;
}
function cartSheet(S) {
  return `<div class="sheet" style="padding-top:56px"><button class="btn sm ghost" data-act="scr" data-v="menu">${UI.icon("left", "sm")}Menú</button>
    <h3 class="mt">Tu pedido · Mesa ${MESA}</h3>
    ${S.cart.map(([id, q]) => { const d = D(S, id); return `<div class="dish"><div class="ph" style="width:52px;height:52px">${ph(d)}</div><div class="t"><b>${U.esc(d.name)}</b><div class="pr">${U.bs(d.price * q)}</div></div>${UI.qty("cqty", id, q)}</div>`; }).join("")}
    <label class="fld mt"><span>Nota para la cocina</span><input class="in" id="nota" placeholder="Ej. carne tres cuartos, sin cebolla"></label>
    <div class="row" style="justify-content:space-between;margin:18px 0 12px"><span class="muted b">Total</span><b style="font-size:24px">${U.bs(cartT(S))}</b></div>
    <button class="btn lg block" data-act="send">${UI.icon("send", "sm")}Enviar pedido a cocina</button></div>`;
}
/* Ficha del plato en 3D: el plato cae girando, sale vapor y se inclina con el dedo o el mouse */
function dishSheet(S) {
  const d = D(S, S.sel); if (!d) { S.screen = "menu"; return menuHTML(S); }
  const n = cartN(S), q = S.cart.find(c => c[0] === d.id)?.[1] || 0, pos = [[4, 14], [66, 8], [72, 66], [2, 70]];
  return `<div class="dsh">
    <div class="dsh-st" data-tilt="22">
      <div class="dsh-top"><button class="dsh-b" data-act="scr" data-v="menu" aria-label="Volver">${UI.icon("left")}</button><span>${d.cat}</span>
        <button class="dsh-b dsh-cart" data-act="${n ? "scr" : "noop"}" data-v="cart" aria-label="Tu pedido">${UI.icon("bag")}${n ? `<i>${n}</i>` : ""}</button></div>
      ${HOT(d) ? `<div class="steam"><i></i><i></i><i></i><i></i></div>` : ""}
      <div class="dsh-pl">${plate(d, "lg spin")}</div><div class="dsh-sh"></div>
      ${ings(d).map((t, i) => `<span class="orb" style="--k:${i};left:${pos[i][0]}%;top:${pos[i][1] + 14}%">${U.esc(t)}</span>`).join("")}
    </div>
    <div class="dsh-in">
      <div class="row" style="gap:6px;flex-wrap:wrap"><span class="badge warn">${UI.icon("star", "emo")} 4,${9 - (+d.id.slice(1) || 0) % 3}</span><span class="badge">${UI.icon("clock", "emo")} ${HOT(d) ? "15–20 min" : "5 min"}</span>${d.views > 90 ? `<span class="badge bad">${UI.icon("flame", "emo")} Lo más pedido</span>` : ""}</div>
      <h3>${U.esc(d.name)}</h3><p>${U.esc(d.desc)}</p>
      <div class="dsh-f"><div><small>Precio</small><b>${U.bs(d.price)}</b></div>
        ${d.on ? `<button class="btn lg" data-act="cadd" data-id="${d.id}" data-from=".dsh-pl .plate">${UI.icon("plus", "sm")}Agregar${q ? ` (${q})` : ""}</button>` : UI.badge("Agotado hoy", "bad")}</div>
    </div></div>`;
}
function paintPhone(S) { App.save(); App.patch("#mq", menuHTML(S)); }

/* ---------- Vitrina 3D: mesa giratoria con los platos estrella ---------- */
const STAR = ["d3", "d9", "d7", "d4", "d8", "d6", "d16", "d0"];
const VIT = S => STAR.map(id => D(S, id)).filter(d => d && d.on && foodImg(d));
const vidx = S => { const n = VIT(S).length; return (((S.ui.vi || 0) % n) + n) % n; };
function vinfo(S, d) {
  const L = VIT(S), i = L.indexOf(d);
  return `<span class="k" style="--i:0">${d.cat} · ${i + 1} de ${L.length}</span>
    <h2 style="--i:1">${U.esc(d.name)}</h2><p style="--i:2">${U.esc(d.desc)}</p>
    <div class="vit-ch" style="--i:3"><span>${UI.icon("clock", "sm")}${HOT(d) ? "15–20 min" : "5 min"}</span><span>${UI.icon("star", "sm")}4,${9 - (+d.id.slice(1)) % 3}</span>${d.views > 90 ? `<span>${UI.icon("flame", "sm")}Lo más pedido</span>` : `<span>${UI.icon("eye", "sm")}${d.views} vistas hoy</span>`}</div>
    <div class="vit-p" style="--i:4"><b data-count>${U.bs(d.price)}</b>${d.old ? `<s>${U.bs(d.old)}</s>` : ""}</div>
    <div class="row" style="--i:5;gap:10px;flex-wrap:wrap"><button class="btn lg" data-act="vadd">${UI.icon("plus", "sm")}Pedir para la mesa ${MESA}</button><a class="btn lg ghost vit-gh" href="#cliente">${UI.icon("phone", "sm")}Ver en el celular</a></div>`;
}
function vVitrina(S) {
  const L = VIT(S), n = L.length, i = vidx(S);
  if (!n) return UI.empty("Activa algún plato con foto para verlo en la vitrina", "utensils");
  return `<section class="vit">
    <div class="vit-l" id="vinfo">${vinfo(S, L[i])}</div>
    <div class="vit-stage" id="vstage">
      <div class="vit-disc" id="disc" style="--n:${n};--rot:${-(S.ui.vi || 0) * 360 / n}deg">
        <div class="vit-edge"></div><div class="vit-wood"></div>
        ${L.map((d, k) => `<div class="vit-it ${k === i ? "front" : ""}" style="--k:${k}" data-act="vgo" data-k="${k}" title="${U.esc(d.name)}">${plate(d, "md")}</div>`).join("")}
      </div>
      <div class="steam big"><i></i><i></i><i></i><i></i><i></i></div>
    </div>
    <div class="vit-ctrl"><button data-act="vstep" data-d="-1" aria-label="Anterior">${UI.icon("left")}</button>
      <div class="vit-dots">${L.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</div>
      <button data-act="vstep" data-d="1" aria-label="Siguiente">${UI.icon("right")}</button>
      <button data-act="vplay" aria-label="Pausar o reanudar" id="vplay">${UI.icon(S.ui.vpause ? "play" : "pause")}</button></div>
    <span class="vit-hint">${UI.icon("sparkles", "sm")}Arrastra la mesa o toca un plato</span>
  </section>
  <div class="g g3">${[["monitor", "Para la TV de tu local", "Ponla en una pantalla y tus platos giran solos todo el día. Nadie pasa sin mirar."], ["zap", "Siempre al día", "Si cambias un precio o un plato se agota, la vitrina se actualiza al instante."], ["trend", "Vende más lo que quieras", "Elige qué platos se muestran: los de más ganancia o el plato del día."]].map(([ic, t, s]) => `<div class="card vit-card">${UI.icon(ic)}<div><b>${t}</b><p class="small muted">${s}</p></div></div>`).join("")}</div>`;
}
function spin(S) {
  const L = VIT(S), n = L.length, i = vidx(S), disc = document.getElementById("disc"); if (!disc) return;
  disc.style.setProperty("--rot", (-(S.ui.vi || 0) * 360 / n) + "deg");
  disc.querySelectorAll(".vit-it").forEach((e, k) => e.classList.toggle("front", k === i));
  document.querySelectorAll(".vit-dots i").forEach((e, k) => e.classList.toggle("on", k === i));
  const inf = document.getElementById("vinfo"); inf.innerHTML = vinfo(S, L[i]); inf.classList.remove("swap"); void inf.offsetWidth; inf.classList.add("swap");
  FX.count(inf.querySelectorAll("[data-count]"), 650);
}
/* Arrastrar la mesa giratoria con el mouse o el dedo */
let dragX = null, dragged = false;
document.addEventListener("pointerdown", e => { if (e.target.closest("#vstage")) { dragX = e.clientX; dragged = false; } });
document.addEventListener("pointerup", e => { if (dragX === null) return; const dx = e.clientX - dragX; dragX = null; if (Math.abs(dx) > 40) { dragged = true; App.S.ui.vi = (App.S.ui.vi || 0) + (dx < 0 ? 1 : -1) * (Math.abs(dx) > 220 ? 2 : 1); spin(App.S); } });

/* ---------- Vistas ---------- */
function vCliente(S) {
  return `<div class="g g12" style="align-items:start">
    <div class="col">
      ${UI.card("Así lo ve tu cliente", `<p class="muted">Escanea el QR de su mesa y ve tu menú en el celular, sin descargar nada. Puede pedir directo a cocina o solo mirar.</p>
        <div class="list mt">${[["qr", "Un QR por mesa", "El pedido llega con el número de mesa."], ["zap", "Cambios al instante", "Sube un precio o marca un plato agotado y se actualiza en todos los celulares."], ["chart", "Sabes qué miran", "Estadísticas de los platos más vistos y pedidos."]].map(([ic, t, d]) => `<div class="li"><span class="av sq" style="background:var(--soft);color:var(--a)">${UI.icon(ic, "sm")}</span><div class="grow"><b>${t}</b><small>${d}</small></div></div>`).join("")}</div>`)}
      ${UI.tip(`<b>Pruébalo:</b> agrega platos en el celular y envía el pedido. Luego mira la pestaña <a href="#pedidos" class="b" style="color:var(--a)">Pedidos</a>.`)}
      <div class="card qrc">${UI.qr("mesa-" + MESA, 150)}<b>Mesa ${MESA}</b><p class="small muted">cantera.menu/mesa-${MESA}</p></div>
    </div>
    ${UI.phone(menuHTML(S), "mq")}
  </div>`;
}
function vEditar(S) {
  const q = S.ui.q || "";
  return `<div class="g g21" style="align-items:start">
    <div class="card p0"><div class="card-h" style="flex-wrap:wrap"><div><h3>Tu menú</h3><div class="muted">Cambia un precio y míralo en el celular de la derecha</div></div><div class="sp"></div><button class="btn" data-act="newDish">${UI.icon("plus", "sm")}Nuevo plato</button></div>
      <div style="padding:0 20px">${UI.search("q", "Buscar plato…", q)}</div>
      <div id="mlist" style="padding:8px 20px 10px">${listHTML(S)}</div></div>
    <div class="stick hide-sm">${UI.phone(menuHTML(S), "mq")}</div>
  </div>`;
}
function listHTML(S) {
  const q = S.ui.q || "";
  return CATS.map(c => {
    const ds = S.dishes.filter(d => d.cat === c && U.match(q, d.name));
    return ds.length ? `<div class="nav-t" style="padding:16px 0 4px">${c.toUpperCase()}</div>${ds.map(d => `
      <div class="mrow">${ph(d)}<div class="grow"><b>${U.esc(d.name)}</b><small class="muted">${d.on ? "Disponible" : "Agotado"}</small></div>
      <label class="row small muted hide-sm" style="gap:6px">Bs<input class="in pin" type="number" value="${d.price}" data-ch="price" data-id="${d.id}"></label>
      ${UI.switch(d.on, "toggle", d.id)}<button class="btn sm ghost icon" data-act="editDish" data-id="${d.id}">${UI.icon("edit", "sm")}</button></div>`).join("")}` : "";
  }).join("") || UI.empty("Sin platos con ese nombre");
}
/* Temporizador de cocina: el anillo se llena hacia los 20 minutos y cambia de color */
const tmr = o => { const m = Math.max(0, Math.round((Date.now() - o.t) / 60e3)), p = Math.min(100, m / 20 * 100); return `<span class="tmr ${p >= 75 ? "late" : p >= 45 ? "mid" : ""}" style="--p:${p}" title="${m} min desde el pedido"><i>${m}'</i></span>`; };
function vPedidos(S) {
  const col = (st, t, ic, next, nl) => {
    const os = S.orders.filter(o => o.st === st);
    return `<div class="kcol"><h4>${UI.icon(ic, "sm")}${t}<span class="badge">${os.length}</span></h4>${os.map(o => `
      <div class="order ${Date.now() - o.t < 9000 ? "new" : ""}" data-oid="${o.id}"><div class="row"><b style="font-size:16px">Mesa ${o.mesa}</b>${st === "servido" ? `<span class="small muted">${U.ago(o.t)}</span>` : tmr(o)}</div>
      <ul>${o.items.map(([id, q]) => `<li>${q} × ${U.esc(D(S, id)?.name || "")}</li>`).join("")}</ul>${o.nota ? `<p class="small" style="background:var(--t-warn);border-radius:8px;padding:6px 8px;margin-bottom:10px">${UI.icon("edit", "emo")} ${U.esc(o.nota)}</p>` : ""}
      <div class="row"><b>${U.bs(ordT(S, o))}</b>${next ? `<button class="btn sm" data-act="adv" data-id="${o.id}" data-v="${next}">${nl}</button>` : UI.badge("Servido", "ok")}</div></div>`).join("") || `<p class="small muted" style="padding:10px 6px">Sin pedidos</p>`}</div>`;
  };
  return `${UI.kpis([
    { label: "Pedidos de hoy", value: S.orders.length + 38, ic: "receipt" },
    { label: "Vendido hoy", value: U.bs(U.sum(S.orders, o => ordT(S, o)) + 3240), ic: "cash" },
    { label: "En cocina", value: S.orders.filter(o => o.st === "cocina").length, ic: "utensils" },
    { label: "Tiempo promedio", value: "14 min", delta: "▼ 3 min vs. ayer", ic: "clock" },
  ])}
  <div class="kan">${col("nuevo", "Nuevos", "bell", "cocina", "A cocina")}${col("cocina", "En cocina", "utensils", "servido", "Servir")}${col("servido", "Servidos", "check")}</div>`;
}
function vQR(S) {
  const top = [...S.dishes].sort((a, b) => b.views - a.views).slice(0, 6);
  return `<div class="g g2">
    ${UI.card("Escaneos del menú", UI.bars(S.scans.map((v, i) => ({ l: U.DAYS[new Date(U.day(i - 6)).getDay()], v })), { h: 220 }), { sub: "Últimos 7 días · " + U.sum(S.scans) + " escaneos" })}
    ${UI.card("Platos más vistos", `<div class="list">${top.map(d => `<div class="li">${ph(d)}<div class="grow"><b>${U.esc(d.name)}</b>${UI.prog(d.views / top[0].views * 100)}</div><b>${d.views}</b></div>`).join("")}</div>`)}
  </div>
  ${UI.card("Códigos QR de tus mesas", `<div class="g g4">${[...Array(8)].map((_, i) => `<div class="card qrc" style="box-shadow:none">${UI.qr("mesa-" + (i + 1), 120)}<b>Mesa ${i + 1}</b><p class="small muted">cantera.menu/mesa-${i + 1}</p></div>`).join("")}</div>`, { act: `<button class="btn ghost" data-act="print">${UI.icon("printer", "sm")}Imprimir todos</button>` })}`;
}

/* ---------- Acciones ---------- */
const actions = {
  tab(S, el) { S.tab = el.dataset.v; document.querySelectorAll(".mq-tabs button").forEach(b => b.classList.toggle("on", b === el)); const sec = document.getElementById("sec-" + S.tab.replace(/\W/g, "")), box = document.getElementById("mq"); if (sec && box) box.scrollTo({ top: sec.offsetTop - 60, behavior: "smooth" }); },
  cadd(S, el) {
    const src = el.dataset.from ? document.querySelector(el.dataset.from) : el.closest(".dish")?.querySelector(".plate"), r = src?.getBoundingClientRect(), html = src?.outerHTML || "";
    const c = S.cart.find(x => x[0] === el.dataset.id); if (c) c[1]++; else S.cart.push([el.dataset.id, 1]);
    if (S.screen === "dish") { /* en la ficha 3D solo se actualiza el contador, sin volver a dibujar el plato */
      App.save(); const cb = document.querySelector("#mq .dsh-cart"); cb.dataset.act = "scr"; cb.innerHTML = UI.icon("bag") + `<i>${cartN(S)}</i>`;
      el.innerHTML = UI.icon("plus", "sm") + `Agregar (${S.cart.find(x => x[0] === el.dataset.id)[1]})`;
    } else { const y = document.getElementById("mq").scrollTop; paintPhone(S); document.getElementById("mq").scrollTop = y; }
    if (r) FX.fly({ getBoundingClientRect: () => r }, document.querySelector("#mq .mq-bar .cnt, #mq .dsh-cart"), html);
  },
  dish(S, el) { S.sel = el.dataset.id; S.screen = "dish"; paintPhone(S); document.getElementById("mq").scrollTop = 0; },
  noop() { UI.toast("Agrega un plato para armar tu pedido", "", "bag"); },
  vstep(S, el) { S.ui.vi = (S.ui.vi || 0) + +el.dataset.d; spin(S); },
  vgo(S, el) { if (dragged) { dragged = false; return; } const n = VIT(S).length; let d = (+el.dataset.k - vidx(S) + n) % n; if (d > n / 2) d -= n; if (!d) return actions.vadd(S); S.ui.vi = (S.ui.vi || 0) + d; spin(S); },
  vplay(S, el) { S.ui.vpause = !S.ui.vpause; el.innerHTML = UI.icon(S.ui.vpause ? "play" : "pause"); UI.toast(S.ui.vpause ? "Vitrina en pausa" : "La vitrina vuelve a girar", "", S.ui.vpause ? "pause" : "play"); },
  vadd(S) {
    const d = VIT(S)[vidx(S)], src = document.querySelector(".vit-it.front .plate");
    const c = S.cart.find(x => x[0] === d.id); if (c) c[1]++; else S.cart.push([d.id, 1]); App.save();
    FX.fly(src, document.querySelector(`#nav a[href="#cliente"], #tabbar a[href="#cliente"]`), src?.outerHTML || "", () => UI.toast(`${d.name} agregado al pedido de la mesa ${MESA}. Míralo en el celular.`, "ok", "bag"));
  },
  cqty(S, el) { const c = S.cart.find(x => x[0] === el.dataset.id); c[1] += +el.dataset.d; if (c[1] <= 0) S.cart = S.cart.filter(x => x !== c); if (!S.cart.length) S.screen = "menu"; paintPhone(S); },
  scr(S, el) { S.screen = el.dataset.v; paintPhone(S); document.getElementById("mq").scrollTop = 0; },
  send(S) {
    setTimeout(() => FX.burst(document.querySelector("#mq .okc")), 60);
    S.orders.unshift({ id: "P" + U.uid(), mesa: MESA, items: S.cart.map(c => [...c]), st: "nuevo", t: Date.now(), nota: document.getElementById("nota")?.value || "" });
    S.cart = []; S.screen = "sent"; paintPhone(S); App.paintChrome();
    App.notify(`Nuevo pedido de la mesa ${MESA}`, "ok", "utensils");
  },
  adv(S, el) {
    const o = S.orders.find(x => x.id === el.dataset.id), card = el.closest(".order"); o.st = el.dataset.v;
    const go = () => { App.update(); const n = document.querySelector(`.order[data-oid="${o.id}"]`); n?.classList.add("new"); if (o.st === "servido") FX.burst(n, ["#22c55e", "#86efac", "var(--a)"]); };
    if (card) card.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(60px) rotate(3deg)", opacity: 0 }], { duration: 260, easing: "ease-in" }).onfinish = go; else go();
  },
  q(S, el) { S.ui.q = el.value; App.patch("#mlist", listHTML(S)); },
  price(S, el) {
    const d = D(S, el.dataset.id), v = +el.value; if (!v || v === d.price) return;
    d.old = v < d.price ? d.price : null; d.price = v; S.flash = d.id; S.tab = d.cat;
    App.save(); App.patch("#mq", menuHTML(S));
    const sec = document.getElementById("sec-" + d.cat.replace(/\W/g, "")); if (sec) document.getElementById("mq").scrollTop = sec.offsetTop - 60;
    UI.toast(`${d.name}: ahora ${U.bs(v)}. Ya se ve en el menú de tus clientes.`, "ok", "zap");
    setTimeout(() => { S.flash = null; }, 1300);
  },
  toggle(S, el) { const d = D(S, el.dataset.id); d.on = !d.on; S.cart = S.cart.filter(c => D(S, c[0]).on); App.save(); App.patch("#mlist", listHTML(S)); App.patch("#mq", menuHTML(S)); UI.toast(d.on ? d.name + " disponible otra vez" : d.name + " marcado como agotado", d.on ? "ok" : "warn"); },
  newDish(S) { dishForm({ em: "utensils", name: "", cat: "Platos típicos", price: "", desc: "" }); },
  editDish(S, el) { dishForm(D(S, el.dataset.id)); },
  saveDish(S, d) {
    const x = S.dishes.find(z => z.id === d.id), v = { em: d.em, name: d.name, cat: d.cat, price: +d.price, desc: d.desc };
    if (x) Object.assign(x, v); else S.dishes.push({ id: "d" + U.uid(), ...v, on: true, views: 0 });
    UI.close(); App.update(); UI.toast("Plato guardado y publicado", "ok");
  },
  print() { window.print(); },
};
function dishForm(d) {
  UI.modal({ title: d.id ? "Editar plato" : "Nuevo plato", body: `<form id="df" data-submit="saveDish" class="form"><input type="hidden" name="id" value="${d.id || ""}">
    <label class="fld full"><span>Nombre</span><input class="in" name="name" value="${U.esc(d.name)}" required></label>
    <input type="hidden" name="em" value="${d.em}">
    <label class="fld"><span>Categoría</span><select class="in" name="cat">${CATS.map(c => `<option ${c === d.cat ? "selected" : ""}>${c}</option>`).join("")}</select></label>
    <label class="fld"><span>Precio (Bs)</span><input class="in" name="price" type="number" value="${d.price}" required></label>
    <label class="fld full"><span>Descripción</span><textarea class="in" name="desc">${U.esc(d.desc)}</textarea></label></form>`,
    foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="df">${UI.icon("check", "sm")}Guardar</button>` });
}

App.init({
  id: "menuqr", name: "MenúQR", biz: "La Cantera Grill", kind: "menú digital con QR", logo: "flame",
  a: "#c2410c", a2: "#ea580c", user: ["Diego Arce", "Administrador"],
  pals: [["Oliva", "#4d7c0f", "#65a30d"], ["Vino", "#9f1239", "#be123c"], ["Mostaza", "#b45309", "#d97706"], ["Noche", "#1e3a8a", "#334155"]],
  fonts: [["DM Sans"], ["Lora", "Lora:wght@400;500;600;700"], ["Work Sans", "Work+Sans:wght@400;500;600;700"]],
  layout: (c, B) => `<header class="rq-hero"><div class="rq-bar"><div class="rq-logo">${B.logo()}<div><b>La Cantera</b><small>Grill · Cocina boliviana</small></div></div><div class="sp"></div>${B.cust()}${B.bell()}${B.me()}</div>
    <div class="rq-head"><span class="rq-kick">${c.name} · Panel del restaurante</span>${B.title()}<p>${B.date}</p></div></header>
    <div class="rq-navw">${B.nav("rq-nav")}</div>${B.view()}${B.tabbar()}`,
  seed, actions,
  nav: [
    { id: "vitrina", label: "Vitrina 3D", short: "Vitrina", ic: "sparkles", title: "Tu carta en 3D", view: vVitrina, after: S => { clearInterval(window.__vt); window.__vt = setInterval(() => { if (!document.getElementById("disc") || S !== App.S || S.ui.vpause || document.hidden || document.querySelector(".vit-stage:hover")) return; S.ui.vi = (S.ui.vi || 0) + 1; spin(S); }, 4200); } },
    { id: "cliente", label: "Menú del cliente", short: "Menú", ic: "phone", title: "Vista del cliente", view: vCliente },
    { id: "editar", label: "Editar menú", short: "Editar", ic: "edit", view: vEditar },
    { id: "pedidos", label: "Pedidos", ic: "utensils", title: "Pedidos por mesa", view: vPedidos, count: S => S.orders.filter(o => o.st === "nuevo").length },
    { id: "qr", label: "QR y estadísticas", short: "QR", ic: "qr", view: vQR },
  ],
});
