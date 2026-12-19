/* VentaFácil · Punto de venta e inventario para tiendas y minimarkets */
const PRODUCTS = [
  ["🥤", "Coca-Cola 2 L", "Bebidas", 15, 11.5, 24, 10, "7751"],
  ["💧", "Agua Vital 2 L", "Bebidas", 7, 4.8, 30, 12, "7752"],
  ["🧃", "Jugo Del Valle 1 L", "Bebidas", 10, 7.2, 8, 10, "7753"],
  ["🍺", "Cerveza Paceña 620 ml", "Bebidas", 14, 10.5, 48, 24, "7754"],
  ["🥛", "Leche PIL 1 L", "Lácteos", 7.5, 5.9, 18, 12, "7761"],
  ["🧀", "Queso Chaqueño 500 g", "Lácteos", 28, 21, 5, 6, "7762"],
  ["🍶", "Yogurt PIL 1 L", "Lácteos", 13, 9.8, 14, 8, "7763"],
  ["🍞", "Pan marraqueta (u.)", "Panadería", 0.5, 0.35, 120, 40, "7771"],
  ["🥐", "Pan de leche (6 u.)", "Panadería", 6, 4, 10, 6, "7772"],
  ["🍚", "Arroz Grano de Oro 1 kg", "Abarrotes", 9, 6.8, 40, 15, "7781"],
  ["🍝", "Fideo Lazzaroni 400 g", "Abarrotes", 6.5, 4.6, 36, 15, "7782"],
  ["🫙", "Aceite Fino 1 L", "Abarrotes", 18, 14.5, 3, 8, "7783"],
  ["🧂", "Azúcar Guabirá 1 kg", "Abarrotes", 8, 6.2, 22, 10, "7784"],
  ["🥫", "Atún Van Camp's", "Abarrotes", 12, 9, 16, 8, "7785"],
  ["☕", "Café Copacabana 200 g", "Abarrotes", 22, 16.5, 9, 5, "7786"],
  ["🍫", "Chocolate Para Ti", "Snacks", 5, 3.4, 40, 15, "7791"],
  ["🍪", "Galletas Mabel's", "Snacks", 3.5, 2.3, 60, 20, "7792"],
  ["🥔", "Papas Pringles", "Snacks", 19, 14, 7, 6, "7793"],
  ["🧻", "Papel higiénico Scott x4", "Limpieza", 14, 10.6, 20, 8, "7801"],
  ["🧼", "Detergente OMO 1 kg", "Limpieza", 24, 18.5, 2, 6, "7802"],
  ["🧴", "Lavavajilla Ola 500 ml", "Limpieza", 9, 6.5, 12, 6, "7803"],
  ["🥚", "Huevos (maple 30)", "Frescos", 32, 26, 6, 4, "7811"],
  ["🍌", "Plátano (docena)", "Frescos", 8, 5.5, 10, 5, "7812"],
  ["🍅", "Tomate (kg)", "Frescos", 9, 6, 14, 6, "7813"],
].map(([em, name, cat, price, cost, stock, min, code], i) => ({ id: "p" + i, em, name, cat, price, cost, stock, min, code }));

const METHODS = { efectivo: ["Efectivo", "cash"], qr: ["QR", "qr"], tarjeta: ["Tarjeta", "idcard"] };
const CLIENTS = ["Consumidor final", "Doña Rosa", "Juan Quispe", "Tienda La Esquina", "Marco Choque"];

function seed() {
  const r = U.rng(11), sales = [];
  for (let d = 6; d >= 0; d--) {
    const n = d === 0 ? 14 : 22 + Math.floor(r() * 18);
    for (let k = 0; k < n; k++) {
      const items = [], lines = 1 + Math.floor(r() * 4);
      for (let j = 0; j < lines; j++) {
        const p = PRODUCTS[Math.floor(r() * PRODUCTS.length)];
        const q = p.price < 2 ? 4 + Math.floor(r() * 8) : 1 + Math.floor(r() * 3);
        if (!items.find(x => x.pid === p.id)) items.push({ pid: p.id, name: p.name, em: p.em, qty: q, price: p.price, cost: p.cost });
      }
      const hour = d === 0 ? 7 + Math.floor(k / 14 * (new Date().getHours() - 7 || 1)) : 7 + Math.floor(r() * 14);
      const t = U.day(-d) + hour * 3600e3 + Math.floor(r() * 3600e3);
      sales.push({ id: "V" + String(1000 + sales.length), t: Math.min(t, Date.now() - 60e3 * (14 - k)), items, total: U.sum(items, i => i.qty * i.price), method: ["efectivo", "efectivo", "qr", "qr", "tarjeta"][Math.floor(r() * 5)], client: CLIENTS[Math.floor(r() * CLIENTS.length)] });
    }
  }
  sales.sort((a, b) => b.t - a.t);
  return {
    products: PRODUCTS.map(p => ({ ...p })), sales, cart: [],
    notifs: [{ id: "n1", text: "Detergente OMO 1 kg está por agotarse", tone: "warn", ic: "alert", t: Date.now() - 3600e3, read: false }],
  };
}

const lowStock = S => S.products.filter(p => p.stock <= p.min);
const todaySales = S => S.sales.filter(s => s.t >= U.day(0));
const profit = arr => U.sum(arr, s => U.sum(s.items, i => (i.price - i.cost) * i.qty));
const P = (S, id) => S.products.find(p => p.id === id);
const cartTotal = S => U.sum(S.cart, l => l.qty * P(S, l.pid).price);
const stockBadge = p => p.stock <= 0 ? UI.badge("Agotado", "bad") : p.stock <= p.min ? UI.badge("Quedan " + p.stock, "warn") : UI.badge(p.stock + " u.", "ok");

/* ---------- Vistas ---------- */
function vDash(S) {
  const hoy = todaySales(S), ayer = S.sales.filter(s => s.t >= U.day(-1) && s.t < Date.now() - 864e5);
  const tHoy = U.sum(hoy, s => s.total), tAyer = U.sum(ayer, s => s.total);
  const delta = tAyer ? Math.round((tHoy - tAyer) / tAyer * 100) : 0;
  const week = [...Array(7)].map((_, i) => { const d0 = U.day(i - 6), d1 = d0 + 864e5; return { l: U.DAYS[new Date(d0).getDay()], v: Math.round(U.sum(S.sales.filter(s => s.t >= d0 && s.t < d1), s => s.total)) }; });
  const top = {}; S.sales.forEach(s => s.items.forEach(i => { top[i.pid] = (top[i.pid] || 0) + i.qty * i.price; }));
  const topL = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5), topMax = topL[0]?.[1] || 1;
  const byM = Object.keys(METHODS).map((k, i) => ({ l: METHODS[k][0], v: Math.round(U.sum(hoy.filter(s => s.method === k), s => s.total)), c: ["#06b6d4", "#3b82f6", "#a855f7"][i] }));
  byM.forEach(m => m.fmt = U.bs(m.v));
  const low = lowStock(S);
  return `
    ${UI.tip(`<b>Prueba la caja:</b> ve a <a href="#caja" class="b" style="color:var(--a)">Caja</a>, agrega productos y cobra. Verás cómo bajan el stock y suben las ventas aquí.`)}
    ${UI.kpis([
      { label: "Ventas de hoy", value: U.bs(tHoy), delta: (delta >= 0 ? "▲ " : "▼ ") + Math.abs(delta) + "% vs. ayer", tone: delta < 0 ? "neg" : "", ic: "cash" },
      { label: "Tickets de hoy", value: hoy.length, delta: "Promedio " + U.bs(hoy.length ? tHoy / hoy.length : 0, 1), tone: "neu", ic: "receipt" },
      { label: "Ganancia de hoy", value: U.bs(profit(hoy)), delta: "Margen " + U.pct(profit(hoy), tHoy) + "%", tone: "neu", ic: "trend" },
      { label: "Por reponer", value: low.length, delta: low.length ? "Revisa tu inventario" : "Todo en orden", tone: low.length ? "neg" : "", ic: "alert", color: low.length ? "#dc2626" : null },
    ])}
    <div class="g g21">
      ${UI.card("Ventas de la semana", UI.bars(week, { h: 240, fmt: v => U.bs(v) }), { sub: "Total: " + U.bs(U.sum(week, w => w.v)) })}
      ${UI.card("Cobros de hoy", UI.donut(byM, { center: U.bs(tHoy), sub: "cobrado" }))}
    </div>
    <div class="g g2">
      ${UI.card("Productos más vendidos", `<div class="list">${topL.map(([pid, v]) => { const p = P(S, pid); return `<div class="li">${UI.thumb(p.em, p.name)}<div class="grow"><b>${U.esc(p.name)}</b>${UI.prog(v / topMax * 100)}</div><b class="nowrap">${U.bs(v)}</b></div>`; }).join("")}</div>`, { sub: "Últimos 7 días" })}
      ${UI.card("Alertas de stock", low.length ? `<div class="list">${low.map(p => `<div class="li">${UI.thumb(p.em, p.name)}<div class="grow"><b>${U.esc(p.name)}</b><small>Mínimo recomendado: ${p.min} u.</small></div>${stockBadge(p)}<button class="btn sm soft" data-act="restock" data-id="${p.id}">${UI.icon("plus", "sm")}Reponer</button></div>`).join("")}</div>` : UI.empty("Todo tu inventario está en orden", "✅"), { act: `<a class="btn sm ghost" href="#inventario">Ver inventario</a>` })}
    </div>`;
}

function gridHTML(S) {
  const q = S.ui.q || "", cat = S.ui.cat || "Todos";
  const list = S.products.filter(p => (cat === "Todos" || p.cat === cat) && U.match(q, p.name, p.code, p.cat));
  return list.length ? list.map(p => `<button class="pcard ${p.stock <= 0 ? "out" : ""}" data-act="add" data-id="${p.id}" data-tilt="16"><span class="st">${stockBadge(p)}</span>${UI.thumb(p.em, p.name, { cls: "em" })}<b>${U.esc(p.name)}</b><span class="pr">${U.bs(p.price, p.price % 1 ? 2 : 0)}</span></button>`).join("") : `<div style="grid-column:1/-1">${UI.empty("No encontré productos con “" + q + "”")}</div>`;
}
function cartHTML(S) {
  const tot = cartTotal(S), n = U.sum(S.cart, l => l.qty);
  return `
    <div class="card-h"><h3>Venta actual</h3><span class="badge a">${n} artículo${n === 1 ? "" : "s"}</span><div class="sp"></div>${S.cart.length ? `<button class="btn sm ghost" data-act="clear">${UI.icon("trash", "sm")}Vaciar</button>` : ""}</div>
    ${S.cart.length ? S.cart.map(l => { const p = P(S, l.pid); return `<div class="cl" data-pid="${p.id}">${UI.thumb(p.em, p.name, { cls: "em" })}<div class="grow"><b>${U.esc(p.name)}</b><small>${U.bs(p.price, 2)} c/u</small></div>${UI.qty("qty", p.id, l.qty)}<b class="nowrap" style="width:70px;text-align:right">${U.bs(p.price * l.qty, 2)}</b></div>`; }).join("") : UI.empty("Toca un producto o escanea su código para agregarlo", "🛒")}
    <div class="tot"><span class="muted b">Total</span><b>${U.bs(tot, 2)}</b></div>
    <button class="btn lg block" data-act="checkout" ${S.cart.length ? "" : "disabled"}>${UI.icon("cash")}Cobrar ${S.cart.length ? U.bs(tot, 2) : ""}</button>`;
}
function vCaja(S) {
  const cats = ["Todos", ...new Set(S.products.map(p => p.cat))];
  return `
    <div class="pos">
      <div class="col" style="gap:16px">
        <div class="card" style="padding:16px">
          <div class="scanrow">
            <div style="flex:1">${UI.search("q", "Buscar producto por nombre o código…", S.ui.q || "")}</div>
            <form data-submit="scan" class="hide-sm" style="display:flex;gap:8px"><label class="search">${UI.icon("scan")}<input class="in" name="code" placeholder="Código de barras" style="width:170px" autocomplete="off"></label><button class="btn ghost">Agregar</button></form>
          </div>
          <div class="hscroll mt">${UI.chips(cats.map(c => [c, c]), S.ui.cat || "Todos", "cat")}</div>
        </div>
        <div class="pgrid" id="grid">${gridHTML(S)}</div>
        <p class="small muted hide-sm">Tip: prueba escribir el código <b>7751</b> en “Código de barras” y presiona Enter, como si usaras un lector.</p>
      </div>
      <div class="card cart" id="cart">${cartHTML(S)}</div>
    </div>
    <div class="mbar" id="mbar">${mbarHTML(S)}</div>`;
}
const mbarHTML = S => S.cart.length ? `<div style="flex:1"><small style="opacity:.7">${U.sum(S.cart, l => l.qty)} artículos</small><br><b>${U.bs(cartTotal(S), 2)}</b></div><button class="btn" data-act="checkout">Cobrar</button>` : `<span style="opacity:.75">Toca un producto para empezar</span>`;
function refreshPOS(S) { App.save(); App.patch("#cart", cartHTML(S)); App.patch("#grid", gridHTML(S)); const m = document.getElementById("mbar"); if (m) m.innerHTML = mbarHTML(S); }

function vInv(S) {
  const f = S.ui.f || "todos", q = S.ui.iq || "";
  const rows = S.products.filter(p => (f === "todos" || (f === "bajo" ? p.stock <= p.min : p.cat === f)) && U.match(q, p.name, p.code));
  const valor = U.sum(S.products, p => p.stock * p.cost);
  return `
    ${UI.kpis([
      { label: "Productos", value: S.products.length, ic: "box" },
      { label: "Unidades en stock", value: U.num(U.sum(S.products, p => p.stock)), ic: "layers" },
      { label: "Valor del inventario", value: U.bs(valor), delta: "a precio de costo", tone: "neu", ic: "cash" },
      { label: "Por reponer", value: lowStock(S).length, ic: "alert", color: "#dc2626" },
    ])}
    <div class="card p0">
      <div class="card-h" style="flex-wrap:wrap"><h3>Inventario</h3><div class="sp"></div>
        <div style="width:260px;max-width:100%">${UI.search("iq", "Buscar…", q)}</div>
        <button class="btn" data-act="newProd">${UI.icon("plus", "sm")}Nuevo producto</button></div>
      <div style="padding:0 20px 14px" class="hscroll">${UI.chips([["todos", "Todos"], ["bajo", "⚠️ Stock bajo"], ...[...new Set(S.products.map(p => p.cat))].map(c => [c, c])], f, "invf")}</div>
      <div id="invt">${invTable(rows)}</div>
    </div>`;
}
const invTable = rows => UI.table([
  { l: "Producto", f: p => `<div class="cellp">${UI.thumb(p.em, p.name)}<div><b>${U.esc(p.name)}</b><small>Cód. ${p.code} · ${p.cat}</small></div></div>` },
  { l: "Costo", f: p => U.bs(p.cost, 2), cls: "hide-sm" },
  { l: "Precio", f: p => `<b>${U.bs(p.price, 2)}</b>` },
  { l: "Margen", f: p => UI.badge(Math.round((p.price - p.cost) / p.price * 100) + "%", "info"), cls: "hide-sm" },
  { l: "Stock", f: p => stockBadge(p) },
  { l: "", f: p => `<div class="row" style="justify-content:flex-end"><button class="btn sm soft" data-act="restock" data-id="${p.id}">${UI.icon("plus", "sm")}Stock</button><button class="btn sm ghost icon" data-act="editProd" data-id="${p.id}" title="Editar">${UI.icon("edit", "sm")}</button></div>` },
], rows);

function vVentas(S) {
  const f = S.ui.vf || "hoy";
  const from = { hoy: U.day(0), "7d": U.day(-6), todo: 0 }[f];
  const rows = S.sales.filter(s => s.t >= from);
  return `
    <div class="card p0">
      <div class="card-h" style="flex-wrap:wrap"><div><h3>Historial de ventas</h3><div class="muted">${rows.length} ventas · ${U.bs(U.sum(rows, s => s.total), 2)}</div></div><div class="sp"></div>${UI.tabs([["hoy", "Hoy"], ["7d", "7 días"], ["todo", "Todo"]], f, "vf")}</div>
      <div style="height:14px"></div>
      ${UI.table([
        { l: "N°", f: s => `<b>${s.id}</b>` },
        { l: "Fecha", f: s => `${U.date(s.t)} · ${U.time(s.t)}` },
        { l: "Cliente", f: s => U.esc(s.client), cls: "hide-sm" },
        { l: "Productos", f: s => `<span class="muted">${s.items.map(i => i.em).join(" ")}</span> ${U.sum(s.items, i => i.qty)} u.`, cls: "hide-sm" },
        { l: "Pago", f: s => UI.badge(METHODS[s.method][0], s.method === "qr" ? "info" : s.method === "tarjeta" ? "a" : "ok") },
        { l: "Total", f: s => `<b>${U.bs(s.total, 2)}</b>`, cls: "right" },
      ], rows.slice(0, 80), { click: "ticket" })}
    </div>`;
}

function ticketHTML(s) {
  return `<div class="ticket"><div style="text-align:center"><b>MINIMARKET DON PEPE</b><br>Av. 6 de Agosto #1234 · La Paz<br>Ticket ${s.id} · ${U.date(s.t, { day: "2-digit", month: "2-digit", year: "numeric" })} ${U.time(s.t)}</div><hr>
    ${s.items.map(i => `<div class="r"><span>${i.qty} x ${U.esc(i.name)}</span><span>${(i.qty * i.price).toFixed(2)}</span></div>`).join("")}<hr>
    <div class="r"><b>TOTAL Bs</b><b>${s.total.toFixed(2)}</b></div>${s.paid ? `<div class="r"><span>Recibido</span><span>${s.paid.toFixed(2)}</span></div><div class="r"><span>Cambio</span><span>${(s.paid - s.total).toFixed(2)}</span></div>` : ""}
    <div class="r"><span>Pago</span><span>${METHODS[s.method][0]}</span></div><hr><div style="text-align:center">¡Gracias por su compra!</div></div>`;
}

/* ---------- Acciones ---------- */
function addToCart(S, id, n = 1) {
  const p = P(S, id); if (!p) return;
  const l = S.cart.find(x => x.pid === id), cur = l ? l.qty : 0;
  if (cur + n > p.stock) return UI.toast("No hay más stock de " + p.name, "warn");
  if (l) l.qty += n; else S.cart.push({ pid: id, qty: n });
  if (l && l.qty <= 0) S.cart = S.cart.filter(x => x !== l);
}
const actions = {
  q(S, el) { S.ui.q = el.value; App.patch("#grid", gridHTML(S)); },
  cat(S, el) { S.ui.cat = el.dataset.v; App.render(); },
  add(S, el) {
    const src = el.querySelector(".em"), r = src?.getBoundingClientRect(), html = src?.outerHTML || "", n = S.cart.length;
    addToCart(S, el.dataset.id); refreshPOS(S);
    const to = matchMedia("(max-width: 920px)").matches ? document.querySelector("#mbar") : document.querySelector("#cart .badge.a");
    if (r) FX.fly({ getBoundingClientRect: () => r }, to, html, () => { const l = document.querySelector(`#cart .cl[data-pid="${el.dataset.id}"]`); l?.classList.remove("hit"); void l?.offsetWidth; l?.classList.add("hit"); });
  },
  qty(S, el) { addToCart(S, el.dataset.id, +el.dataset.d); refreshPOS(S); },
  clear(S) { S.cart = []; refreshPOS(S); },
  scan(S, d, f) {
    const p = S.products.find(x => x.code === d.code.trim());
    if (!p) return UI.toast("Código " + d.code + " no registrado", "bad");
    const beam = f.querySelector(".search"); beam?.classList.remove("beam"); void beam?.offsetWidth; beam?.classList.add("beam");
    addToCart(S, p.id); f.reset(); refreshPOS(S); UI.toast(p.em + " " + p.name + " agregado", "ok", "scan");
  },
  checkout(S) {
    const tot = cartTotal(S); S.ui.pay = S.ui.pay || "efectivo";
    UI.modal({
      title: "Cobrar " + U.bs(tot, 2), body: `
        <div class="pay">${Object.entries(METHODS).map(([k, [l, ic]]) => `<button data-act="payM" data-v="${k}" class="${S.ui.pay === k ? "on" : ""}">${UI.icon(ic, "lg")}${l}</button>`).join("")}</div>
        <div id="payx" class="mt">${payExtra(S, tot)}</div>
        <label class="fld mt"><span>Cliente</span><select class="in" id="cli">${CLIENTS.map(c => `<option>${c}</option>`).join("")}</select></label>`,
      foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}${UI.btn("Confirmar venta", "confirm", { tone: "ok", ic: "check" })}`,
    });
  },
  payM(S, el) { S.ui.pay = el.dataset.v; document.querySelectorAll(".pay button").forEach(b => b.classList.toggle("on", b === el)); document.getElementById("payx").innerHTML = payExtra(S, cartTotal(S)); },
  paid(S, el) { const tot = cartTotal(S), v = parseFloat(el.value) || 0; document.getElementById("chg").innerHTML = changeHTML(v, tot); },
  quick(S, el) { const i = document.getElementById("rec"); i.value = el.dataset.v; actions.paid(S, i); },
  confirm(S) {
    const tot = cartTotal(S), rec = parseFloat(document.getElementById("rec")?.value) || 0;
    if (S.ui.pay === "efectivo" && rec && rec < tot) return UI.toast("El monto recibido es menor al total", "bad");
    const sale = { id: "V" + (1000 + S.sales.length + 1), t: Date.now(), method: S.ui.pay, client: document.getElementById("cli").value, items: S.cart.map(l => { const p = P(S, l.pid); return { pid: p.id, name: p.name, em: p.em, qty: l.qty, price: p.price, cost: p.cost }; }), total: tot, paid: S.ui.pay === "efectivo" && rec ? rec : 0 };
    S.sales.unshift(sale);
    const warn = [];
    S.cart.forEach(l => { const p = P(S, l.pid), before = p.stock; p.stock -= l.qty; if (before > p.min && p.stock <= p.min) warn.push(p); });
    S.cart = [];
    App.save();
    UI.modal({ title: "¡Venta registrada!", body: `<div class="printer"><div class="slot"></div><div class="paper">${ticketHTML(sale)}</div></div>`, foot: `${UI.btn("Imprimir", "print", { tone: "ghost", ic: "printer" })}${UI.btn("Nueva venta", "close", { ic: "plus" })}` });
    App.render(); setTimeout(() => FX.burst(document.querySelector(".modal .printer .slot"), ["var(--a)", "var(--a2)", "#facc15", "#fff"], 26), 1500);
    warn.forEach(p => App.notify(`Stock bajo: ${p.name} (quedan ${p.stock})`, "warn", "alert"));
  },
  print() { window.print(); },
  ticket(S, el) { const s = S.sales.find(x => x.id === el.dataset.id); UI.modal({ title: "Venta " + s.id, body: ticketHTML(s), foot: UI.btn("Imprimir", "print", { tone: "ghost", ic: "printer" }) }); },
  restock(S, el) {
    const p = P(S, el.dataset.id);
    UI.modal({ title: "Ingreso de mercadería", body: `<form data-submit="doRestock" id="rf" class="form"><input type="hidden" name="id" value="${p.id}">
      <div class="full li" style="padding:0 0 8px">${UI.thumb(p.em, p.name)}<div class="grow"><b>${U.esc(p.name)}</b><small>Stock actual: ${p.stock} u.</small></div></div>
      <label class="fld"><span>Cantidad que ingresa</span><input class="in" name="qty" type="number" min="1" value="${Math.max(p.min * 2 - p.stock, 6)}" required></label>
      <label class="fld"><span>Costo unitario (Bs)</span><input class="in" name="cost" type="number" step="0.1" value="${p.cost}" required></label></form>`,
      foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="rf">${UI.icon("check", "sm")}Registrar ingreso</button>` });
  },
  doRestock(S, d) { const p = P(S, d.id); p.stock += +d.qty; p.cost = +d.cost; UI.close(); App.update(); UI.toast(`+${d.qty} ${p.name}`, "ok", "box"); },
  newProd(S) { prodForm({ em: "box", name: "", cat: "Abarrotes", price: "", cost: "", stock: 10, min: 5, code: String(7900 + S.products.length) }); },
  editProd(S, el) { prodForm(P(S, el.dataset.id)); },
  saveProd(S, d) {
    let p = S.products.find(x => x.id === d.id);
    const v = { em: d.em || "box", name: d.name, cat: d.cat, price: +d.price, cost: +d.cost, stock: +d.stock, min: +d.min, code: d.code };
    if (p) Object.assign(p, v); else S.products.unshift(p = { id: "p" + U.uid(), ...v });
    UI.close(); App.update(); UI.toast("Producto guardado", "ok");
  },
  iq(S, el) { S.ui.iq = el.value; const f = S.ui.f || "todos"; App.patch("#invt", invTable(S.products.filter(p => (f === "todos" || (f === "bajo" ? p.stock <= p.min : p.cat === f)) && U.match(el.value, p.name, p.code)))); },
  invf(S, el) { S.ui.f = el.dataset.v; App.render(); },
  vf(S, el) { S.ui.vf = el.dataset.v; App.render(); },
};
function payExtra(S, tot) {
  if (S.ui.pay === "qr") return `<div class="row" style="gap:16px;background:var(--card2);border-radius:14px;padding:16px"><div style="width:96px;height:96px;border-radius:10px;background:repeating-conic-gradient(#0f172a 0 25%,#fff 0 50%) 0 0/16px 16px;border:6px solid #fff;outline:1px solid var(--line)"></div><div><b>QR generado por ${U.bs(tot, 2)}</b><p class="small muted">El cliente escanea con su app de banco. Al confirmar, la venta queda registrada como pago QR.</p></div></div>`;
  if (S.ui.pay === "tarjeta") return `<p class="muted small">Pasa la tarjeta por el POS del banco y confirma la venta.</p>`;
  const sug = [...new Set([Math.ceil(tot), Math.ceil(tot / 10) * 10, Math.ceil(tot / 50) * 50, Math.ceil(tot / 100) * 100])].filter(v => v >= tot).slice(0, 4);
  return `<label class="fld"><span>Monto recibido</span><input class="in" id="rec" type="number" step="0.5" placeholder="${tot.toFixed(2)}" data-in="paid" style="font-size:20px;font-weight:700"></label>
    <div class="chips mt">${sug.map(v => `<button class="chip" data-act="quick" data-v="${v}">Bs ${v}</button>`).join("")}</div><div id="chg">${changeHTML(0, tot)}</div>`;
}
const changeHTML = (v, tot) => v >= tot ? `<div class="change"><span class="b">Cambio a devolver</span><b>${U.bs(v - tot, 2)}</b></div>` : v ? `<div class="change" style="background:var(--t-bad)"><span class="b">Falta</span><b style="color:var(--c-bad)">${U.bs(tot - v, 2)}</b></div>` : "";
function prodForm(p) {
  const cats = ["Bebidas", "Lácteos", "Panadería", "Abarrotes", "Snacks", "Limpieza", "Frescos"];
  UI.modal({ title: p.id ? "Editar producto" : "Nuevo producto", body: `<form data-submit="saveProd" id="pf" class="form"><input type="hidden" name="id" value="${p.id || ""}">
    <label class="fld full"><span>Nombre</span><input class="in" name="name" value="${U.esc(p.name)}" required placeholder="Ej. Galletas Oreo"></label>
    <input type="hidden" name="em" value="${p.em}">
    <label class="fld"><span>Categoría</span><select class="in" name="cat">${cats.map(c => `<option ${c === p.cat ? "selected" : ""}>${c}</option>`).join("")}</select></label>
    <label class="fld"><span>Costo (Bs)</span><input class="in" name="cost" type="number" step="0.1" value="${p.cost}" required></label>
    <label class="fld"><span>Precio de venta (Bs)</span><input class="in" name="price" type="number" step="0.1" value="${p.price}" required></label>
    <label class="fld"><span>Stock</span><input class="in" name="stock" type="number" value="${p.stock}"></label>
    <label class="fld"><span>Stock mínimo</span><input class="in" name="min" type="number" value="${p.min}"></label>
    <label class="fld full"><span>Código de barras</span><input class="in" name="code" value="${p.code}"></label></form>`,
    foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}<button class="btn" form="pf">${UI.icon("check", "sm")}Guardar</button>` });
}

/* Estructura propia: terminal de caja con navegación segmentada y reloj */
const clockHTML = () => `${U.time(Date.now())}<small>${U.DAYS[new Date().getDay()]} ${new Date().getDate()}</small>`;
setInterval(() => { const c = document.getElementById("clock"); if (c) c.innerHTML = clockHTML(); }, 20000);

App.init({
  id: "tiendas", name: "VentaFácil", biz: "Minimarket Don Pepe", kind: "sistema de ventas", logo: "store",
  a: "#a3e635", a2: "#22d3ee", user: ["Carla Mamani", "Cajera"], mode: "dark",
  pals: [["Cian", "#22d3ee", "#38bdf8"], ["Ámbar", "#fbbf24", "#f59e0b"], ["Rosa", "#f472b6", "#fb7185"], ["Blanco", "#e5e7eb", "#cbd5e1"]],
  fonts: [["Space Grotesk"], ["IBM Plex Sans", "IBM+Plex+Sans:wght@400;500;600;700"], ["Rubik", "Rubik:wght@400;500;600;700;800"]],
  layout: (c, B) => `<div class="pos-app">
    <header class="pos-top"><div class="pos-brand">${B.logo()}<div><b>${c.name}</b><small>${c.biz} · Caja 1</small></div></div>
      ${B.nav("pos-nav")}
      <div class="pos-right"><div class="clock" id="clock">${clockHTML()}</div>${B.cust()}${B.bell()}${B.me()}</div></header>
    <div class="pos-sub">${B.title()}<span class="d">${B.date}</span><span class="pos-st"><i></i>Caja abierta · Turno mañana · Bs 300 de fondo</span></div>
    ${B.view()}</div>${B.tabbar()}`,
  seed, actions,
  nav: [
    { id: "inicio", label: "Inicio", ic: "home", title: "Resumen del día", view: vDash },
    { id: "caja", label: "Caja", ic: "cart", title: "Caja · Nueva venta", view: vCaja, count: S => S.cart.length },
    { id: "inventario", label: "Inventario", ic: "box", view: vInv, count: S => lowStock(S).length },
    { id: "ventas", label: "Ventas", ic: "receipt", title: "Historial de ventas", view: vVentas },
  ],
});
