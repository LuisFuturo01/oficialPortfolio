/* Kira Store · Tienda online para marcas de ropa con pedidos a WhatsApp */
const SIZES = ["S", "M", "L", "XL"];
const COLORS = { Negro: "#111827", Blanco: "#f9fafb", Rosa: "#f9a8d4", Beige: "#e7d3b5", Azul: "#3b5bdb", Verde: "#86b38a", Vino: "#7f1d1d" };
const CATS = ["Todo", "Vestidos", "Poleras", "Pantalones", "Abrigos"];
const ITEMS = [
  ["👗", "Vestido midi Lía", "Vestidos", 189, 229, ["Negro", "Rosa", "Vino"], "var(--t-pink)", "Nuevo"],
  ["👗", "Vestido lino Sol", "Vestidos", 165, 0, ["Beige", "Blanco"], "var(--t-warn2)", ""],
  ["👚", "Blusa satinada Mía", "Poleras", 95, 0, ["Blanco", "Rosa", "Negro"], "var(--t-pink)", "Top ventas"],
  ["👕", "Polera oversize Kira", "Poleras", 79, 99, ["Negro", "Blanco", "Verde"], "var(--t-info)", "-20%"],
  ["👖", "Jean mom fit", "Pantalones", 149, 0, ["Azul", "Negro"], "var(--t-info)", ""],
  ["👖", "Pantalón palazzo", "Pantalones", 135, 0, ["Beige", "Negro", "Verde"], "var(--t-ok)", "Nuevo"],
  ["🧥", "Chamarra puffer", "Abrigos", 299, 349, ["Negro", "Beige"], "var(--hover)", "-15%"],
  ["🧥", "Blazer oversize", "Abrigos", 239, 0, ["Negro", "Beige", "Vino"], "var(--t-pink)", ""],
].map(([em, name, cat, price, old, colors, bg, tag], i) => ({ id: "k" + i, em, name, cat, price, old, colors, bg, tag, on: true }));

function seed() {
  const r = U.rng(21), stock = {};
  ITEMS.forEach(p => p.colors.forEach(c => SIZES.forEach(s => { stock[p.id + "|" + c + "|" + s] = r() < .12 ? 0 : 1 + Math.floor(r() * 9); })));
  const names = ["Andrea Vaca", "Paola Rivero", "Natalia Suárez", "Gabriela Ortiz", "Fernanda Arce", "Carla Justiniano"];
  const orders = [...Array(7)].map((_, i) => {
    const p = ITEMS[Math.floor(r() * ITEMS.length)], c = p.colors[0], s = SIZES[1 + Math.floor(r() * 2)];
    return { id: "K-" + (2040 + i), client: names[i % names.length], cel: "7" + (6100000 + i * 13371), zona: ["Equipetrol", "Sopocachi", "Calacoto", "Miraflores"][i % 4], entrega: i % 3 ? "Delivery" : "Recojo en tienda", items: [{ pid: p.id, c, s, q: 1 }], total: p.price + (i % 3 ? 15 : 0), st: ["nuevo", "confirmado", "enviado", "entregado", "entregado", "entregado", "entregado"][i], t: Date.now() - i * 5.5 * 3600e3 };
  });
  return { products: ITEMS.map(p => ({ ...p })), stock, cart: [], orders, visits: [142, 168, 155, 190, 236, 288, 251], notifs: [] };
}
const PR = (S, id) => S.products.find(p => p.id === id);
/* Fotos libres de licencia (Unsplash) de cada prenda */
const PIC = { k0: "vestido1", k1: "vestido2", k2: "blusa", k3: "polera", k4: "jean", k5: "palazzo", k6: "puffer", k7: "blazer" };
const picUrl = p => PIC[p.id] ? "../assets/img/ropa/" + PIC[p.id] + ".jpg" : "";
const picBg = p => picUrl(p) ? `background:${p.bg} url(${picUrl(p)}) center/cover` : `background:${p.bg}`;
const mini = p => UI.thumb(p.em, p.name, { img: picUrl(p) });
const stk = (S, id, c, s) => S.stock[id + "|" + c + "|" + s] || 0;
const totalStock = (S, p) => U.sum(p.colors.flatMap(c => SIZES.map(s => stk(S, p.id, c, s))));
const cartT = S => U.sum(S.cart, l => PR(S, l.pid).price * l.q);
const STF = { nuevo: ["Nuevo", "info"], confirmado: ["Confirmado", "a"], enviado: ["En camino", "warn"], entregado: ["Entregado", "ok"] };
const NEXT = { nuevo: "confirmado", confirmado: "enviado", enviado: "entregado" };

/* ---------- Tienda (vista del cliente) ---------- */
function vTienda(S) {
  const cat = S.ui.cat || "Todo";
  const list = S.products.filter(p => p.on && (cat === "Todo" || p.cat === cat));
  return `${UI.tip(`Esta es <b>tu tienda online</b>, como la ven tus clientes. Elige una prenda, su talla y color, y haz un pedido: llegará a tu WhatsApp y a la pestaña <a href="#pedidos" class="b" style="color:var(--a)">Pedidos</a>.`)}
  <div class="shop">
    <div class="s-nav"><div class="lgo">kira<span>.</span>store</div><nav><span>Nuevo</span><span>Mujer</span><span>Ofertas</span><span>Contacto</span></nav><div class="sp"></div>
      <button class="ibtn bag" data-act="bag">${UI.icon("cart")}${S.cart.length ? `<span class="dot">${U.sum(S.cart, l => l.q)}</span>` : ""}</button></div>
    <div class="hero"><div style="position:relative;z-index:1"><span class="badge a">Colección verano</span><h2 class="mt">Nueva temporada,<br><em>tu estilo</em>.</h2><p>Envíos a toda la ciudad. Paga contra entrega o con QR.</p><button class="btn" data-act="cat" data-v="Vestidos">Ver vestidos ${UI.icon("right", "sm")}</button></div>
      <div class="cf" id="cf">${S.products.filter(p => p.on && picUrl(p)).map(p => `<button class="cf-it" data-act="open" data-id="${p.id}" style="background-image:url(${picUrl(p)})"><span>${U.esc(p.name)}<b>${U.bs(p.price)}</b></span></button>`).join("")}</div></div>
    <div class="s-body"><div class="hscroll">${UI.chips(CATS.map(c => [c, c]), cat, "cat")}</div>
      <div class="prods">${list.map(p => `<button class="prod" data-act="open" data-id="${p.id}" data-tilt="12"><div class="img shine" style="${picBg(p)}"><span class="qv">${UI.icon("eye", "sm")}Vista rápida</span>${p.tag ? `<span class="tg">${UI.badge(p.tag, p.tag.startsWith("-") ? "bad" : "a")}</span>` : ""}${picUrl(p) ? "" : UI.icon(UI.ic(p.em), "xl")}</div>
        <b>${U.esc(p.name)}</b><span class="pr">${U.bs(p.price)}${p.old ? `<s>${U.bs(p.old)}</s>` : ""}</span><div class="dots">${p.colors.map(c => `<i style="background:${COLORS[c]}"></i>`).join("")}</div></button>`).join("")}</div></div>
  </div>`;
}

/* Carrusel 3D de la colección (coverflow) en la portada de la tienda */
let cfI = 0;
function cfPaint() {
  const it = [...document.querySelectorAll("#cf .cf-it")], n = it.length; if (!n) return;
  it.forEach((e, k) => { let o = ((k - cfI) % n + n) % n; if (o > n / 2) o -= n; const a = Math.abs(o);
    e.style.transform = `translateX(${o * 58}%) translateZ(${-a * 140}px) rotateY(${-o * 38}deg) scale(${a ? .86 : 1})`; e.style.zIndex = 10 - a; e.style.opacity = a > 2 ? 0 : 1; e.classList.toggle("on", !a); });
}
function prodModal(S, id) {
  const p = PR(S, id), sel = S.ui.sel || (S.ui.sel = { c: p.colors[0], s: null, q: 1 });
  UI.modal({ wide: true, title: U.esc(p.name), body: `<div class="pm"><div class="img" style="${picBg(p)}">${picUrl(p) ? "" : UI.icon(UI.ic(p.em), "xl")}</div><div class="col" style="gap:16px">
    <div><b style="font-size:26px">${U.bs(p.price)}</b>${p.old ? ` <s class="muted">${U.bs(p.old)}</s>` : ""}<p class="muted small mt">Tela suave y de caída perfecta. Hecho en Bolivia. Cambios dentro de los 7 días.</p></div>
    <div><div class="small b" style="margin-bottom:8px">Color: ${sel.c}</div><div class="opt">${p.colors.map(c => `<button class="sw ${c === sel.c ? "on" : ""}" style="background:${COLORS[c]}" data-act="selC" data-id="${p.id}" data-v="${c}" title="${c}"></button>`).join("")}</div></div>
    <div><div class="small b" style="margin-bottom:8px">Talla</div><div class="opt">${SIZES.map(s => { const n = stk(S, p.id, sel.c, s); return `<button class="${sel.s === s ? "on" : ""}" ${n ? "" : "disabled"} data-act="selS" data-id="${p.id}" data-v="${s}" title="${n ? n + " disponibles" : "Agotado"}">${s}</button>`; }).join("")}</div>
      ${sel.s ? `<p class="small mt" style="color:${stk(S, p.id, sel.c, sel.s) <= 2 ? "var(--c-warn)" : "var(--c-ok)"}">${stk(S, p.id, sel.c, sel.s) <= 2 ? "¡Quedan solo " + stk(S, p.id, sel.c, sel.s) + "!" : "✓ Disponible"}</p>` : `<p class="small muted mt">Las tallas tachadas están agotadas en este color.</p>`}</div>
    <button class="btn lg block" data-act="addBag" data-id="${p.id}" ${sel.s ? "" : "disabled"}>${UI.icon("cart", "sm")}Agregar a mi bolsa</button></div></div>` });
}
function bagModal(S) {
  if (!S.cart.length) return UI.modal({ title: "Tu bolsa", body: UI.empty("Tu bolsa está vacía", "bag") });
  UI.modal({ title: "Tu bolsa", body: `${S.cart.map((l, i) => { const p = PR(S, l.pid); return `<div class="li">${mini(p)}<div class="grow"><b>${U.esc(p.name)}</b><small>${l.c} · Talla ${l.s}</small></div>${UI.qty("bq", i, l.q)}<b style="width:70px;text-align:right">${U.bs(p.price * l.q)}</b></div>`; }).join("")}
    <form id="co" data-submit="order" class="form mt"><label class="fld"><span>Tu nombre</span><input class="in" name="client" required value="María López"></label><label class="fld"><span>Celular</span><input class="in" name="cel" required value="71234567"></label>
    <label class="fld"><span>Entrega</span><select class="in" name="entrega"><option>Delivery (Bs 15)</option><option>Recojo en tienda</option></select></label><label class="fld"><span>Zona</span><input class="in" name="zona" value="Sopocachi"></label></form>
    <div class="row" style="justify-content:space-between;margin-top:16px"><span class="muted b">Subtotal</span><b style="font-size:22px">${U.bs(cartT(S))}</b></div>`,
    foot: `<button class="btn lg block" form="co" style="background:#25d366;box-shadow:0 8px 20px rgba(37,211,102,.35)">${UI.icon("msg", "sm")}Enviar pedido por WhatsApp</button>` });
}

/* ---------- Admin ---------- */
function vInicio(S) {
  const vend = S.orders.filter(o => o.st !== "nuevo"), tot = U.sum(S.orders, o => o.total);
  const cnt = {}; S.orders.forEach(o => o.items.forEach(i => cnt[i.pid] = (cnt[i.pid] || 0) + i.q));
  const top = S.products.map(p => ({ p, n: (cnt[p.id] || 0) + (p.tag === "Top ventas" ? 9 : 3) })).sort((a, b) => b.n - a.n).slice(0, 5);
  return `${UI.kpis([
    { label: "Ventas de la semana", value: U.bs(tot + 4870), delta: "▲ 22% vs. semana pasada", ic: "cash" },
    { label: "Pedidos", value: S.orders.length + 31, delta: S.orders.filter(o => o.st === "nuevo").length + " por confirmar", tone: "neu", ic: "receipt" },
    { label: "Visitas a la tienda", value: U.num(U.sum(S.visits)), delta: "▲ 31%", ic: "eye" },
    { label: "Conversión", value: "3,6%", delta: "visitas que compran", tone: "neu", ic: "trend" },
  ])}
  <div class="g g21">${UI.card("Visitas a tu tienda", UI.area(S.visits, S.visits.map((_, i) => U.DAYS[new Date(U.day(i - 6)).getDay()])), { sub: "Últimos 7 días" })}
  ${UI.card("Lo más vendido", `<div class="list">${top.map(({ p, n }) => `<div class="li">${mini(p)}<div class="grow"><b>${U.esc(p.name)}</b><small>${n} vendidos</small></div><b>${U.bs(p.price)}</b></div>`).join("")}</div>`)}</div>`;
}
function vPedidos(S) {
  return `<div class="card p0"><div class="card-h"><div><h3>Pedidos</h3><div class="muted">Llegan desde tu tienda online y a tu WhatsApp</div></div></div>
  ${UI.table([
    { l: "Pedido", f: o => `<b>${o.id}</b><br><small class="muted">${U.ago(o.t)}</small>` },
    { l: "Cliente", f: o => UI.person(o.client, o.cel) },
    { l: "Productos", f: o => o.items.map(i => { const p = PR(S, i.pid); return `${U.esc(p.name)} <span class="muted small">(${i.c}, ${i.s}${i.q > 1 ? " ×" + i.q : ""})</span>`; }).join("<br>"), cls: "hide-sm" },
    { l: "Entrega", f: o => `${o.entrega}<br><small class="muted">${o.zona}</small>`, cls: "hide-sm" },
    { l: "Total", f: o => `<b>${U.bs(o.total)}</b>` },
    { l: "Estado", f: o => UI.badge(...STF[o.st]) },
    { l: "", f: o => NEXT[o.st] ? `<button class="btn sm" data-act="adv" data-id="${o.id}">${STF[NEXT[o.st]][0]}</button>` : "" },
  ], S.orders)}</div>`;
}
function vProd(S) {
  return `${UI.tip("El stock se controla por <b>talla y color</b>. Si una combinación llega a 0, en la tienda aparece tachada y nadie puede pedirla.")}
  <div class="card p0"><div class="card-h"><h3>Productos y stock por talla</h3></div><div class="tbl-w"><table class="tbl szt"><thead><tr><th>Producto</th><th>Color</th>${SIZES.map(s => `<th style="text-align:center">${s}</th>`).join("")}<th>Visible</th></tr></thead><tbody>
  ${S.products.map(p => p.colors.map((c, ci) => `<tr>${ci === 0 ? `<td rowspan="${p.colors.length}"><div class="cellp">${mini(p)}<div><b>${U.esc(p.name)}</b><small>${U.bs(p.price)} · ${totalStock(S, p)} u.</small></div></div></td>` : ""}
    <td><span class="row" style="gap:8px"><i style="width:14px;height:14px;border-radius:50%;background:${COLORS[c]};border:1px solid #ddd"></i>${c}</span></td>
    ${SIZES.map(s => { const n = stk(S, p.id, c, s); return `<td class="sz"><span class="qty"><button data-act="st" data-k="${p.id}|${c}|${s}" data-d="-1">${UI.icon("minus", "sm")}</button><span style="color:${n ? "inherit" : "#dc2626"}">${n}</span><button data-act="st" data-k="${p.id}|${c}|${s}" data-d="1">${UI.icon("plus", "sm")}</button></span></td>`; }).join("")}
    ${ci === 0 ? `<td rowspan="${p.colors.length}">${UI.switch(p.on, "vis", p.id)}</td>` : ""}</tr>`).join("")).join("")}
  </tbody></table></div></div>`;
}

/* ---------- Acciones ---------- */
const actions = {
  cat(S, el) { S.ui.cat = el.dataset.v; App.render(); },
  open(S, el) { S.ui.sel = null; prodModal(S, el.dataset.id); },
  selC(S, el) { S.ui.sel.c = el.dataset.v; S.ui.sel.s = null; prodModal(S, el.dataset.id); },
  selS(S, el) { S.ui.sel.s = el.dataset.v; prodModal(S, el.dataset.id); },
  addBag(S, el) {
    const { c, s } = S.ui.sel, l = S.cart.find(x => x.pid === el.dataset.id && x.c === c && x.s === s);
    if (l) l.q++; else S.cart.push({ pid: el.dataset.id, c, s, q: 1 });
    const src = document.querySelector(".modal .pm .img"), r = src?.getBoundingClientRect(), html = src ? `<div style="${src.getAttribute("style")};border-radius:50%"></div>` : "";
    UI.close(); App.update(); UI.toast("Agregado a tu bolsa", "ok", "cart");
    if (r) FX.fly({ getBoundingClientRect: () => r }, document.querySelector(".shop .bag"), html);
  },
  bag(S) { bagModal(S); },
  bq(S, el) { const l = S.cart[+el.dataset.id]; l.q += +el.dataset.d; if (l.q <= 0) S.cart.splice(+el.dataset.id, 1); App.update(); bagModal(S); },
  order(S, d) {
    const delivery = d.entrega.startsWith("Delivery"), o = { id: "K-" + (2040 + S.orders.length + 1), client: d.client, cel: d.cel, zona: d.zona, entrega: delivery ? "Delivery" : "Recojo en tienda", items: S.cart.map(x => ({ ...x })), total: cartT(S) + (delivery ? 15 : 0), st: "nuevo", t: Date.now() };
    S.orders.unshift(o); o.items.forEach(i => { const k = i.pid + "|" + i.c + "|" + i.s; S.stock[k] = Math.max(0, (S.stock[k] || 0) - i.q); });
    const msg = `🛍️ *Nuevo pedido ${o.id}*\n\n${o.items.map(i => `• ${i.q} × ${PR(S, i.pid).name} (${i.c}, talla ${i.s})`).join("\n")}\n\n👤 ${o.client} · ${o.cel}\n🚚 ${o.entrega}${delivery ? " · " + o.zona : ""}\n💰 Total: ${U.bs(o.total)}`;
    S.cart = []; App.update();
    UI.modal({ title: "¡Pedido enviado!", body: `<p class="muted small" style="margin-bottom:12px">Así te llega a tu WhatsApp, listo para confirmar:</p><div class="wa"><div class="h">${UI.icon("msg", "sm")}Kira Store · WhatsApp</div><div class="bub">${U.esc(msg).replace(/\*(.+?)\*/g, "<b>$1</b>")}</div></div>`, foot: `<a class="btn ghost" href="#pedidos" data-act="close">Ver en Pedidos</a>${UI.btn("Seguir comprando", "close")}` });
    App.notify(`Nuevo pedido ${o.id} de ${o.client} · ${U.bs(o.total)}`, "ok", "cart");
  },
  adv(S, el) { const o = S.orders.find(x => x.id === el.dataset.id); o.st = NEXT[o.st]; App.update(); UI.toast(`${o.id}: ${STF[o.st][0]} · se avisó a ${o.client.split(" ")[0]} por WhatsApp`, "ok", "msg"); },
  st(S, el) { S.stock[el.dataset.k] = Math.max(0, (S.stock[el.dataset.k] || 0) + +el.dataset.d); App.update(); },
  vis(S, el) { const p = PR(S, el.dataset.id); p.on = !p.on; App.update(); UI.toast(p.on ? "Ahora se ve en tu tienda" : "Oculto de tu tienda", p.on ? "ok" : "warn"); },
};

App.init({
  id: "ropa", name: "Kira Store", biz: "Tienda online de ropa", kind: "tienda online", logo: "hanger",
  a: "#c0265f", a2: "#e11d48", user: ["Kiara Méndez", "Dueña"],
  pals: [["Arena", "#a16207", "#ca8a04"], ["Salvia", "#4d7c5a", "#65a30d"], ["Azul", "#1e40af", "#2563eb"], ["Negro", "#111111", "#404040"]],
  fonts: [["Jost"], ["Montserrat", "Montserrat:wght@400;500;600;700"], ["Karla", "Karla:wght@400;500;600;700"]],
  layout: (c, B) => `<div class="kr-ann">Panel de <b>kira.store</b> · Envíos gratis en la ciudad desde Bs 200</div>
    <header class="kr-h"><div class="kr-in">${B.nav("kr-nav")}<div class="kr-logo">kira<i>.</i><small>Store · Panel</small></div><div class="kr-r">${B.cust()}${B.bell()}${B.me()}</div></div></header>
    <div class="kr-t">${B.title()}<span>${B.date}</span></div>${B.view()}${B.tabbar()}`,
  seed, actions,
  nav: [
    { id: "tienda", label: "Tienda online", short: "Tienda", ic: "store", title: "Tu tienda (vista del cliente)", view: vTienda, after: S => { cfPaint(); clearInterval(window.__cf); window.__cf = setInterval(() => { if (!document.getElementById("cf") || document.hidden || document.querySelector(".cf:hover")) return; cfI++; cfPaint(); }, 2600); } },
    { id: "inicio", label: "Resumen", ic: "chart", title: "Resumen de ventas", view: vInicio },
    { id: "pedidos", label: "Pedidos", ic: "receipt", view: vPedidos, count: S => S.orders.filter(o => o.st === "nuevo").length },
    { id: "productos", label: "Stock", title: "Productos y stock", ic: "shirt", view: vProd },
  ],
});
