/* BordaCotiza · Cotizador de bordados: sube el logo, analiza colores y puntadas, y calcula el precio */
const PRENDAS = { "Solo bordado (prenda del cliente)": 0, "Polera algodón": 35, "Polo piqué": 55, "Gorra": 30, "Chamarra": 120, "Mandil": 40 };
const UBIC = ["Pecho izquierdo", "Espalda", "Manga", "Frente de gorra"];
const TIERS = [[1, 0], [12, 10], [50, 18], [100, 25]];
const THREADS = ["Madeira", "Isacord", "Robison-Anton"];

/* Logos de ejemplo dibujados en canvas */
const _logos = {};
function sampleLogo(k) { return _logos[k] = _logos[k] || drawLogo(k); }
function drawLogo(k) {
  const c = document.createElement("canvas"); c.width = c.height = 300; const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, 300, 300);
  if (k === 0) {
    g.fillStyle = "#6b3e26"; g.beginPath(); g.arc(150, 150, 110, 0, 7); g.fill();
    g.fillStyle = "#f4e1c1"; g.beginPath(); g.arc(150, 150, 88, 0, 7); g.fill();
    g.fillStyle = "#6b3e26"; g.beginPath(); g.ellipse(150, 135, 34, 46, .5, 0, 7); g.fill();
    g.strokeStyle = "#f4e1c1"; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 105); g.quadraticCurveTo(160, 135, 170, 168); g.stroke();
    g.fillStyle = "#1f7a3a"; g.beginPath(); g.roundRect(48, 196, 204, 44, 22); g.fill();
    g.fillStyle = "#fff"; g.font = "900 25px Segoe UI, sans-serif"; g.textAlign = "center"; g.fillText("CAFÉ ANDINO", 150, 227);
  } else if (k === 1) {
    const star = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); };
    star(150, 140, 120, "#1d4ed8"); star(150, 140, 78, "#facc15"); star(150, 140, 36, "#dc2626");
    g.fillStyle = "#1d4ed8"; g.font = "900 30px Segoe UI, sans-serif"; g.textAlign = "center"; g.fillText("ESTRELLA FC", 150, 285);
  } else {
    g.fillStyle = "#0f766e"; g.beginPath(); g.moveTo(60, 40); g.lineTo(240, 40); g.lineTo(240, 170); g.quadraticCurveTo(240, 240, 150, 275); g.quadraticCurveTo(60, 240, 60, 170); g.fill();
    g.fillStyle = "#fff"; g.font = "900 64px Segoe UI, sans-serif"; g.textAlign = "center"; g.fillText("T10", 150, 155);
    g.fillStyle = "#f97316"; g.fillRect(85, 185, 130, 16);
  }
  return c.toDataURL("image/png");
}
const SAMPLES = ["Café Andino", "Estrella FC", "Team 10"];

function seed() {
  const h = [["Colegio Don Bosco", "Polo piqué", 120, 14.5, "Aprobada"], ["Café Andino", "Mandil", 25, 18.2, "Enviada"], ["Club Estrella FC", "Polera algodón", 60, 21, "En producción"], ["Hotel Rosario", "Chamarra", 15, 19.8, "Entregada"], ["Ferretería El Constructor", "Gorra", 50, 11.4, "Enviada"]];
  return {
    rates: { mil: 1.3, color: 0.6, digit: 80, min: 8, density: 320 },
    cfg: { prenda: "Polo piqué", ubic: "Pecho izquierdo", w: 9, qty: 50, client: "" },
    img: null, an: null,
    quotes: h.map(([client, prenda, qty, unit, st], i) => ({ id: "C-" + (310 + i), client, prenda, qty, unit, total: unit * qty, st, t: Date.now() - (i * 1.7 + .3) * 864e5, stitches: 6000 + i * 1300, colors: 3 + (i % 3) })),
    notifs: [],
  };
}

/* ---------- Análisis de la imagen ---------- */
function analyze(src) {
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const N = 220, c = document.createElement("canvas"); c.width = c.height = N; const g = c.getContext("2d", { willReadFrequently: true });
      const s = Math.min(N / img.width, N / img.height), w = img.width * s, h = img.height * s;
      g.fillStyle = "#fff"; g.fillRect(0, 0, N, N); g.drawImage(img, (N - w) / 2, (N - h) / 2, w, h);
      const d = g.getImageData(0, 0, N, N).data, px = i => [d[i], d[i + 1], d[i + 2]];
      const corners = [0, (N - 1) * 4, (N * (N - 1)) * 4, (N * N - 1) * 4].map(px);
      const bg = corners[0], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      const buckets = {}; let fill = 0, minX = N, minY = N, maxX = 0, maxY = 0;
      const near = (i, j) => dist(px(i), px(j)) < 40;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = (y * N + x) * 4, p = px(i);
        if (d[i + 3] < 40 || dist(p, bg) < 46) continue;
        fill++; minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        // Solo píxeles "interiores": los bordes suavizados mezclan dos colores y no son hilos reales
        if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || !near(i, i - 4) || !near(i, i + 4) || !near(i, i - N * 4) || !near(i, i + N * 4)) continue;
        const k = p.map(v => Math.round(v / 32) * 32).join(",");
        buckets[k] = (buckets[k] || 0) + 1;
      }
      const solid = Object.values(buckets).reduce((a, b) => a + b, 0) || 1;
      let cols = Object.entries(buckets).map(([k, n]) => ({ rgb: k.split(",").map(Number), n })).sort((a, b) => b.n - a.n);
      const merged = [];
      cols.forEach(cl => { const m = merged.find(x => dist(x.rgb, cl.rgb) < 60); if (m) m.n += cl.n; else merged.push({ ...cl }); });
      const colors = merged.filter(m => m.n / solid > .02).slice(0, 8).map((m, i) => ({ hex: "#" + m.rgb.map(v => Math.min(255, v).toString(16).padStart(2, "0")).join(""), pct: Math.round(m.n / solid * 100), code: THREADS[i % 3] + " " + (1000 + ((m.rgb[0] * 7 + m.rgb[1] * 3 + m.rgb[2]) % 900)) }));
      const bw = Math.max(1, maxX - minX + 1), bh = Math.max(1, maxY - minY + 1);
      res({ coverage: fill / (bw * bh), ratio: bh / bw, colors });
    };
    img.src = src;
  });
}
function calc(S) {
  const { an, cfg, rates } = S; if (!an) return null;
  const w = +cfg.w, h = +(w * an.ratio).toFixed(1), area = w * h * an.coverage;
  const stitches = Math.round(area * rates.density / 100) * 100;
  const nc = an.colors.length, qty = Math.max(1, +cfg.qty || 1);
  const base = Math.max(rates.min, stitches / 1000 * rates.mil + nc * rates.color);
  const disc = [...TIERS].reverse().find(([q]) => qty >= q)[1];
  const bord = base * (1 - disc / 100), prenda = PRENDAS[cfg.prenda];
  const digit = qty >= 50 ? 0 : rates.digit;
  const unit = bord + prenda, total = unit * qty + digit;
  return { w, h, stitches, nc, base, disc, bord, prenda, digit, unit, total, qty, mins: Math.round(stitches / 750) };
}

/* ---------- Vistas ---------- */
function vCot(S) {
  const r = calc(S);
  return `<div class="g g2" style="align-items:start">
    <div class="col" style="gap:20px">
      ${UI.card("1. Sube el logo del cliente", `<label class="drop" id="drop"><input type="file" accept="image/*" data-ch="file" hidden><div class="ic">${UI.icon("upload")}</div><b>Arrastra una imagen o toca para elegir</b><p class="small muted">PNG o JPG. Mejor si tiene fondo blanco o transparente.</p></label>
        <p class="small muted" style="margin:14px 0 8px">…o prueba con un logo de ejemplo:</p><div class="samples">${SAMPLES.map((n, i) => `<button data-act="sample" data-v="${i}" title="${n}"><img src="${sampleLogo(i)}" alt="${n}"></button>`).join("")}</div>`)}
      ${S.img ? UI.card("2. Análisis del diseño", `<div class="prev"><div class="canvasbox"><img src="${S.img}" alt="Logo">${S.ui.busy ? `<div class="scanline"></div>` : ""}</div><div id="anl">${anlHTML(S, r)}</div></div>`) : ""}
      ${S.an && !S.ui.busy ? UI.card("Vista previa en la prenda", `<div id="mock">${mockHTML(S, r)}</div>`, { sub: "La máquina borda tu logo en vivo · mueve el mouse sobre la prenda" }) : ""}
    </div>
    <div class="col" style="gap:20px">
      ${UI.card("3. Detalles del pedido", `<div class="form">
        <label class="fld full"><span>Cliente</span><input class="in" data-ch="cfgv" data-k="client" value="${U.esc(S.cfg.client)}" placeholder="Ej. Colegio San Ignacio"></label>
        <label class="fld"><span>Prenda</span><select class="in" data-ch="cfgv" data-k="prenda">${Object.keys(PRENDAS).map(p => `<option ${p === S.cfg.prenda ? "selected" : ""}>${p}</option>`).join("")}</select></label>
        <label class="fld"><span>Ubicación</span><select class="in" data-ch="cfgv" data-k="ubic">${UBIC.map(p => `<option ${p === S.cfg.ubic ? "selected" : ""}>${p}</option>`).join("")}</select></label>
        <label class="fld full"><span>Ancho del bordado: <b id="wv">${S.cfg.w} cm</b></span><input type="range" min="4" max="28" step="0.5" value="${S.cfg.w}" data-in="w"></label>
        <label class="fld full"><span>Cantidad de prendas</span><input class="in" type="number" min="1" value="${S.cfg.qty}" data-in="qty" style="font-size:18px;font-weight:700"></label></div>`)}
      <div id="price">${priceHTML(S, r)}</div>
    </div></div>`;
}
/* Vista previa: el logo se borda sobre la prenda fila por fila, con la aguja recorriéndolo */
const SPOT = { "Pecho izquierdo": [63, 33, .15], "Espalda": [50, 40, .36], "Manga": [21, 27, .1], "Frente de gorra": [50, 36, .26] };
const lw = S => (SPOT[S.cfg.ubic] || SPOT["Pecho izquierdo"])[2] * S.cfg.w / 9;
function mockHTML(S, r) {
  const [x, y] = SPOT[S.cfg.ubic] || SPOT["Pecho izquierdo"];
  return `<div class="mock" data-tilt="12"><div class="mock-in"><img class="tee" src="../assets/img/mock/tshirt.jpg" alt="Prenda">
      <div class="emb" style="left:${x}%;top:${y}%;--lw:${lw(S)}"><img src="${S.img}" alt=""><i class="thr" style="-webkit-mask-image:url(${S.img});mask-image:url(${S.img})"></i><div class="ndl-y"><div class="ndl-x"><b></b></div></div></div>
      <span class="mock-tag">${UI.icon("spool", "sm")}Bordando…</span></div></div>
    <div class="row mt" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><span class="small muted">${U.esc(S.cfg.ubic)} · ${r.w} × ${r.h} cm · ${r.nc} hilos</span><b class="small"><span data-count>${U.num(r.stitches)}</span> puntadas</b></div>`;
}
function anlHTML(S, r) {
  if (S.ui.busy) return `<div class="steps">${["Leyendo la imagen", "Separando el fondo", "Detectando colores de hilo", "Calculando puntadas"].map((t, i) => `<div class="${i < S.ui.busy ? "done" : ""}"><i>${i < S.ui.busy ? "✓" : i + 1}</i>${t}…</div>`).join("")}</div>`;
  if (!S.an) return "";
  return `<div class="g g2" style="gap:12px"><div><small class="muted">Puntadas estimadas</small><div class="big">${U.num(r.stitches)}</div></div><div><small class="muted">Tamaño</small><div class="big" style="font-size:24px">${r.w} × ${r.h} cm</div></div></div>
    <p class="small muted" style="margin:12px 0 8px">${r.nc} colores de hilo detectados · cobertura ${Math.round(S.an.coverage * 100)}% · ~${r.mins} min de máquina por prenda</p>
    <div class="sw">${S.an.colors.map(c => `<div><i style="background:${c.hex}"></i><span><b>${c.pct}%</b><br><span class="muted">${c.code}</span></span></div>`).join("")}</div>`;
}
function priceHTML(S, r) {
  if (!r) return UI.card("4. Precio", UI.empty("Sube o elige un logo para calcular el precio al instante", "🧵"));
  return `<div class="card" style="border:2px solid color-mix(in srgb,var(--a) 35%,#fff)"><div class="card-h"><h3>4. Precio</h3><div class="sp"></div>${r.disc ? UI.badge("-" + r.disc + "% por cantidad", "ok") : ""}</div>
    <div class="row wrap" style="gap:24px"><div><small class="muted">Precio por prenda</small><div class="big">${U.bs(r.unit, 2)}</div></div><div><small class="muted">Total (${r.qty} prendas)</small><div class="big" style="color:var(--a)">${U.bs(r.total, 2)}</div></div></div>
    <div class="list mt small"><div class="li" style="padding:8px 0"><span class="grow">Bordado (${U.num(r.stitches)} puntadas, ${r.nc} colores)</span><b>${U.bs(r.bord, 2)} c/u</b></div>
      <div class="li" style="padding:8px 0"><span class="grow">${U.esc(S.cfg.prenda)}</span><b>${U.bs(r.prenda, 2)} c/u</b></div>
      <div class="li" style="padding:8px 0"><span class="grow">Digitalización del diseño (una sola vez)</span><b>${r.digit ? U.bs(r.digit) : "Gratis desde 50 u."}</b></div></div>
    <div class="tiers mt">${TIERS.map(([q, d]) => `<div class="${d === r.disc ? "on" : ""}"><b>${d ? "-" + d + "%" : "Base"}</b>desde ${q} u.</div>`).join("")}</div>
    <button class="btn lg block mt" data-act="save">${UI.icon("file", "sm")}Generar cotización</button></div>`;
}
function vHist(S) {
  const STT = { Enviada: "info", Aprobada: "a", "En producción": "warn", Entregada: "ok" };
  return `${UI.kpis([
    { label: "Cotizaciones del mes", value: S.quotes.length + 18, ic: "file" },
    { label: "Aprobadas", value: "64%", delta: "▲ 9 puntos", ic: "check" },
    { label: "Monto cotizado", value: U.bs(U.sum(S.quotes, q => q.total) + 21400), ic: "cash" },
    { label: "Tiempo por cotización", value: "1 min", delta: "antes: 25 min", tone: "neu", ic: "zap" },
  ])}<div class="card p0"><div class="card-h"><h3>Historial de cotizaciones</h3></div>${UI.table([
    { l: "N°", f: q => `<b>${q.id}</b>` }, { l: "Cliente", f: q => UI.person(q.client, U.date(q.t)) },
    { l: "Prenda", f: q => `${U.esc(q.prenda)}<br><small class="muted">${q.qty} u. · ${U.num(q.stitches)} puntadas</small>`, cls: "hide-sm" },
    { l: "Por prenda", f: q => U.bs(q.unit, 2), cls: "hide-sm" }, { l: "Total", f: q => `<b>${U.bs(q.total, 2)}</b>` },
    { l: "Estado", f: q => `<button class="badge ${STT[q.st]}" style="border:0;cursor:pointer" data-act="qst" data-id="${q.id}">${q.st}</button>` },
  ], S.quotes)}</div>`;
}
function vTar(S) {
  const f = (k, l, h) => `<label class="fld"><span>${l}</span><input class="in" type="number" step="0.1" value="${S.rates[k]}" data-ch="rate" data-k="${k}"><small class="muted">${h}</small></label>`;
  return `${UI.tip("Estas son tus tarifas. Cámbialas y todas las cotizaciones nuevas se calculan con ellas.")}
    ${UI.card("Tarifas de bordado", `<div class="form">${f("mil", "Precio por cada 1.000 puntadas (Bs)", "Lo que cobras por el trabajo de máquina")}${f("color", "Recargo por color de hilo (Bs)", "Por cada cambio de color")}${f("digit", "Digitalización del diseño (Bs)", "Una sola vez; gratis desde 50 unidades")}${f("min", "Precio mínimo por bordado (Bs)", "Para diseños muy pequeños")}${f("density", "Densidad (puntadas por cm²)", "Ajuste técnico de tu máquina")}</div>`)}
    ${UI.card("Precios de prendas", `<div class="list">${Object.entries(PRENDAS).map(([p, v]) => `<div class="li"><span class="grow">${p}</span><b>${U.bs(v)}</b></div>`).join("")}</div>`)}`;
}

/* ---------- Acciones ---------- */
const shrink = src => new Promise(res => { const im = new Image(); im.onload = () => { const s = Math.min(1, 360 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/png")); }; im.onerror = () => res(src); im.src = src; });
async function load(S, src) {
  src = await shrink(src);
  S.img = src; S.an = null; S.ui.busy = 1; App.render();
  for (let i = 2; i <= 4; i++) { await new Promise(r => setTimeout(r, 380)); S.ui.busy = i; App.patch("#anl", anlHTML(S)); }
  S.an = await analyze(src); await new Promise(r => setTimeout(r, 300));
  S.ui.busy = 0; App.update(); FX.count(document.querySelectorAll("#mock [data-count]"), 3200); UI.toast(`Análisis listo: ${S.an.colors.length} colores detectados`, "ok", "sparkles");
}
const repaintPrice = S => { App.save(); const r = calc(S); App.patch("#price", priceHTML(S, r)); if (S.an) App.patch("#anl", anlHTML(S, r)); };
const actions = {
  sample(S, el) { S.cfg.client = SAMPLES[+el.dataset.v]; load(S, sampleLogo(+el.dataset.v)); },
  file(S, el) { const f = el.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { S.cfg.client = S.cfg.client || f.name.replace(/\.\w+$/, ""); load(S, rd.result); }; rd.readAsDataURL(f); },
  cfgv(S, el) { S.cfg[el.dataset.k] = el.value; repaintPrice(S); if (el.dataset.k === "ubic" && S.an) App.patch("#mock", mockHTML(S, calc(S))); },
  w(S, el) { S.cfg.w = +el.value; document.getElementById("wv").textContent = el.value + " cm"; repaintPrice(S); document.querySelector("#mock .emb")?.style.setProperty("--lw", lw(S)); },
  qty(S, el) { S.cfg.qty = +el.value || 1; repaintPrice(S); },
  rate(S, el) { S.rates[el.dataset.k] = +el.value; App.save(); UI.toast("Tarifa actualizada", "ok"); },
  qst(S, el) { const q = S.quotes.find(x => x.id === el.dataset.id), o = ["Enviada", "Aprobada", "En producción", "Entregada"]; q.st = o[(o.indexOf(q.st) + 1) % 4]; App.update(); },
  save(S) {
    const r = calc(S), q = { id: "C-" + (310 + S.quotes.length), client: S.cfg.client || "Cliente", prenda: S.cfg.prenda, qty: r.qty, unit: r.unit, total: r.total, st: "Enviada", t: Date.now(), stitches: r.stitches, colors: r.nc };
    S.quotes.unshift(q); App.save();
    UI.modal({ wide: true, title: "Cotización " + q.id, body: `<div class="quote"><div class="row" style="align-items:flex-start"><div><b style="font-size:20px">Bordados Textil Andina</b><p class="small muted">Calle Max Paredes #845 · La Paz · 71556955</p></div><div class="sp"></div><div class="right"><b>${q.id}</b><p class="small muted">${U.date(q.t, { day: "2-digit", month: "long", year: "numeric" })}</p></div></div>
      <div class="row mt" style="gap:18px;align-items:flex-start"><img src="${S.img}" style="width:110px;height:110px;object-fit:contain;border:1px solid var(--line);border-radius:12px;padding:6px"><div style="flex:1"><p><b>Cliente:</b> ${U.esc(q.client)}</p><p><b>Prenda:</b> ${U.esc(q.prenda)} · ${S.cfg.ubic}</p><p><b>Bordado:</b> ${r.w} × ${r.h} cm · ${U.num(r.stitches)} puntadas · ${r.nc} colores</p></div></div>
      <div class="mt"><div class="r"><span>Bordado por prenda${r.disc ? ` (-${r.disc}%)` : ""}</span><b>${U.bs(r.bord, 2)}</b></div><div class="r"><span>Prenda</span><b>${U.bs(r.prenda, 2)}</b></div><div class="r"><span>Cantidad</span><b>${r.qty}</b></div><div class="r"><span>Digitalización</span><b>${r.digit ? U.bs(r.digit) : "Sin costo"}</b></div>
      <div class="r" style="border:0;font-size:18px;padding-top:12px"><b>TOTAL</b><b style="color:var(--a)">${U.bs(r.total, 2)}</b></div></div><p class="small muted mt">Validez: 15 días · Entrega estimada: ${Math.max(3, Math.ceil(r.qty * r.mins / 480) + 2)} días hábiles · 50% de adelanto.</p></div>`,
      foot: `${UI.btn("Descargar PDF", "print", { tone: "ghost", ic: "download" })}${UI.btn("Enviar por WhatsApp", "sent", { ic: "send" })}` });
  },
  sent(S) { UI.close(); App.notify("Cotización enviada al cliente por WhatsApp", "ok", "send"); },
  print() { window.print(); },
};

App.init({
  id: "bordados", name: "BordaCotiza", biz: "Bordados Textil Andina", kind: "cotizador de bordados con IA", logo: "spool",
  a: "#c2262e", a2: "#e0912f", user: ["Rubén Apaza", "Ventas"],
  pals: [["Hilo azul", "#1e40af", "#0ea5e9"], ["Hilo verde", "#15803d", "#84cc16"], ["Hilo dorado", "#a16207", "#eab308"], ["Hilo morado", "#7e22ce", "#db2777"]],
  fonts: [["Outfit"], ["Quicksand", "Quicksand:wght@400;500;600;700"], ["Nunito", "Nunito:wght@400;600;700;800"]],
  layout: (c, B) => `<header class="bd-top"><div class="bd-brand">${B.logo()}<div><b>${c.name}</b><small>${c.biz}</small></div></div>${B.nav("bd-nav")}<div class="bd-r">${B.cust()}${B.bell()}${B.me()}</div></header>
    <div class="bd-hero"><div><span class="k">Cotizador de bordados</span>${B.title()}<p>Sube el logo de tu cliente y obtén el precio en segundos · ${B.date}</p></div></div>${B.view()}${B.tabbar()}`,
  seed, actions,
  nav: [
    { id: "cotizar", label: "Cotizar", ic: "sparkles", title: "Nueva cotización", view: vCot },
    { id: "historial", label: "Cotizaciones", ic: "file", view: vHist },
    { id: "tarifas", label: "Tarifas", ic: "sliders", title: "Tus tarifas", view: vTar },
  ],
});

/* Arrastrar y soltar */
document.addEventListener("dragover", e => { const d = e.target.closest?.("#drop"); if (d) { e.preventDefault(); d.classList.add("over"); } });
document.addEventListener("dragleave", e => e.target.closest?.("#drop")?.classList.remove("over"));
document.addEventListener("drop", e => { const d = e.target.closest?.("#drop"); if (!d) return; e.preventDefault(); const f = e.dataTransfer.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => load(App.S, rd.result); rd.readAsDataURL(f); });
