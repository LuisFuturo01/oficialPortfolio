/* =========================================================
   Motor compartido de las demos: estado, navegación y componentes.
   Cada demo llama a App.init({...}) con su configuración.
   ========================================================= */
(function () {
  const WA = "59171556955";

  /* ---------- Utilidades ---------- */
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const U = {
    esc,
    bs: (n, d = 0) => "Bs " + Number(n || 0).toLocaleString("es-BO", { minimumFractionDigits: d, maximumFractionDigits: 2 }),
    num: n => Number(n || 0).toLocaleString("es-BO"),
    uid: () => Math.random().toString(36).slice(2, 9),
    now: () => Date.now(),
    day: (offset = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + offset); return d.getTime(); },
    iso: t => { const d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); },
    date: (t, o) => new Date(t).toLocaleDateString("es-BO", o || { day: "2-digit", month: "short" }),
    dateL: t => new Date(t).toLocaleDateString("es-BO", { weekday: "long", day: "numeric", month: "long" }),
    time: t => new Date(t).toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit", hour12: false }),
    ago(t) {
      const s = Math.round((Date.now() - t) / 1000);
      if (s < 45) return "hace un momento";
      if (s < 3600) return "hace " + Math.round(s / 60) + " min";
      if (s < 86400) return "hace " + Math.round(s / 3600) + " h";
      return "hace " + Math.round(s / 86400) + " d";
    },
    days: (a, b) => Math.round((new Date(b).setHours(0, 0, 0, 0) - new Date(a).setHours(0, 0, 0, 0)) / 864e5),
    sum: (arr, f = x => x) => arr.reduce((s, x) => s + (Number(f(x)) || 0), 0),
    norm: s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""),
    match: (q, ...fields) => { const n = U.norm(q).trim(); return !n || n.split(/\s+/).every(w => fields.some(f => U.norm(f).includes(w))); },
    initials: n => String(n).split(" ").filter(Boolean).map(w => w[0]).slice(0, 2).join("").toUpperCase(),
    rng(seed = 7) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
    pct: (a, b) => b ? Math.round(a / b * 100) : 0,
    wa: text => "https://wa.me/" + WA + "?text=" + encodeURIComponent(text),
    DAYS: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
    MONTHS: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
    hueOf(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; },
  };

  /* ---------- Íconos ---------- */
  const P = {
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4v-7h-6v7H5a2 2 0 0 1-2-2z"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L22 7H6"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    bars: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    cash: '<rect x="2" y="6" width="20" height="13" rx="2"/><circle cx="12" cy="12.5" r="2.5"/><path d="M6 10v5M18 10v5"/>',
    receipt: '<path d="M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
    tag: '<path d="M12 2H2v10l9.3 9.3a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7" cy="7" r="1.5"/>',
    truck: '<path d="M1 4h13v12H1zM14 8h4l4 4v4h-8"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="17.5" cy="18.5" r="2"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
    car: '<path d="M5 17H3v-5l2-5h14l2 5v5h-2M3 12h18M9.5 17h5"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>',
    dumbbell: '<path d="M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12"/>',
    tooth: '<path d="M7 3C4.5 3 3 5 3 7.5c0 3 1.5 4.5 2 7 .5 3 1 6.5 3 6.5s2-4 4-4 2 4 4 4 2.5-3.5 3-6.5c.5-2.5 2-4 2-7C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>',
    pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
    msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V5"/><circle cx="12" cy="4" r="1"/><path d="M9 13v1M15 13v1M2 13v3M22 13v3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    pin: '<path d="M12 22s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    refresh: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M3 21v-5h5"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    cap: '<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    shirt: '<path d="M20.4 6.6 16 4a4 4 0 0 1-8 0L3.6 6.6a1 1 0 0 0-.5 1.2l1.4 4a1 1 0 0 0 1.2.6L7 12v9h10v-9l1.3.4a1 1 0 0 0 1.2-.6l1.4-4a1 1 0 0 0-.5-1.2z"/>',
    pill: '<path d="M10.5 20.5a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7z"/><path d="m8.5 8.5 7 7"/>',
    hammer: '<path d="m15 12-8.5 8.5a2.1 2.1 0 0 1-3-3L12 9"/><path d="M17.6 15 22 10.6 13.4 2 9 6.4z"/>',
    wifioff: '<path d="m2 2 20 20M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5-2.7M19 13a10 10 0 0 0-2.3-1.7M2 8.8a15 15 0 0 1 4.2-2.7M22 8.8A15 15 0 0 0 10.7 5M12 20h.01"/>',
    wifi: '<path d="M5 13a10 10 0 0 1 14 0M8.5 16.5a5 5 0 0 1 7 0M2 8.8a15 15 0 0 1 20 0M12 20h.01"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M7 8v8M11 8v8M15 8v8M18 8v8"/>',
    sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M17 5h4M5 17v4M3 19h4"/>',
    utensils: '<path d="M3 2v7a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2V2M6 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3zm0 0v7"/>',
    store: '<path d="m3 9 1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
    trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    pen: '<path d="m12 19 7-7 3 3-7 7zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18zM2 2l7.6 7.6"/><circle cx="11" cy="11" r="2"/>',
    palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c1 0 2-.8 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1 .8-2 2-2h2.3A4.7 4.7 0 0 0 22 10.7C22 5.9 17.5 2 12 2z"/>',
    idcard: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M14 10h5M14 14h4M5 16.5a3 3 0 0 1 6 0"/>',
    clip: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    door: '<path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5M10 17l5-5-5-5M15 12H3"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
    /* --- Productos y rubros --- */
    bottle: '<path d="M10 2h4v3l1.5 2.5V20a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V7.5L10 5z"/><path d="M8.5 11h7M8.5 16h7"/>',
    droplet: '<path d="M12 2.7s7 7.3 7 12.3a7 7 0 0 1-14 0c0-5 7-12.3 7-12.3z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
    cup: '<path d="M5 8h14l-1.5 13h-11z"/><path d="M12 8l2-6h3M6 13h12"/>',
    beer: '<path d="M17 11h1a3 3 0 0 1 0 6h-1"/><path d="M5 8h12v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z"/><path d="M5 8a3 3 0 0 1 3-4 3 3 0 0 1 5 0 3 3 0 0 1 4 4M9 12v6M13 12v6"/>',
    milk: '<path d="M8 2h8v3l2 3v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V8l2-3z"/><path d="M6 8h12M10 13h4"/>',
    cheese: '<path d="M3 19V12L17 5l4 4v10z"/><path d="M3 12h18"/><circle cx="8" cy="15.5" r="1.2"/><circle cx="15" cy="16" r="1.6"/>',
    bread: '<path d="M5 11a3 3 0 0 1 0-6h14a3 3 0 0 1 0 6v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M9 5v3M14 5v3"/>',
    wheat: '<path d="M12 22V9"/><path d="M12 9c-2-1-3-3-3-5 2 0 3 1.5 3 3 0-1.5 1-3 3-3 0 2-1 4-3 5zM12 15c-2.5 0-4-1.5-4.5-3.5 2 0 3.5.8 4.5 2 1-1.2 2.5-2 4.5-2-.5 2-2 3.5-4.5 3.5z"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M7 21h10M9 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>',
    can: '<ellipse cx="12" cy="5" rx="7" ry="2.5"/><path d="M5 5v14c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V5M5 10c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
    coffee: '<path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M7 2v3M11 2v3M15 2v3"/>',
    candy: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 9h12M6 15h12M12 3v18"/>',
    cookie: '<path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5z"/><path d="M8.5 8.5h.01M16 15.5h.01M12 12h.01M11 17h.01M7 14h.01"/>',
    chips: '<path d="M6 3h12l-1 4 1 13H6l1-13z"/><path d="M7 7h10M9.5 11.5c1-.8 2-.8 3 0s2 .8 3 0M9.5 15c1-.8 2-.8 3 0s2 .8 3 0"/>',
    roll: '<ellipse cx="9" cy="8" rx="6" ry="5"/><circle cx="9" cy="8" r="1.6"/><path d="M15 8v8a6 5 0 0 1-12 0V8M15 16h6"/>',
    spray: '<path d="M8 7h6v3l2 2v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8l2-2z"/><path d="M10 7V3h3M17 4h2M17 7h3M17 1.5h1"/>',
    egg: '<path d="M12 2.5c3.5 0 7 5.5 7 11a7 7 0 0 1-14 0c0-5.5 3.5-11 7-11z"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.2-6.1C9.6 14.4 12 13 13 12"/>',
    apple: '<path d="M12 6.5c-1.5-1-4.5-1.5-6.5.5S3 13 5 17s4 5 5 5 1.5-.5 2-.5 1 .5 2 .5 3-1 5-5 1-8-1-10-4.5-1.5-6-.5z"/><path d="M12 6.5C12 4 13.5 2.5 15 2"/>',
    flame: '<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6.5-4-10-2 2-2.5 4-2.5 5.5C11 9 9.5 8 9 6c-2 2.5-4 5-4 9a7 7 0 0 0 7 7z"/>',
    steak: '<path d="M15.4 15.6a6 6 0 1 0-7-7c-.3 1.4-.1 2.7.5 3.8L4 17.3a2 2 0 1 0 2.7 2.7l4.9-4.9c1.1.6 2.4.8 3.8.5z"/>',
    glass: '<path d="M8 22h8M12 15v7M5 3h14l-7 12z"/><path d="M7.5 7h9"/>',
    cake: '<path d="M4 21V12a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9M2 21h20"/><path d="M4 15c1.3 1 2.7 1 4 0s2.7-1 4 0 2.7 1 4 0 2.7-1 4 0M12 10V6M12 3.5v.01"/>',
    icecream: '<path d="m7 11 5 11 5-11"/><path d="M17 11a5 5 0 1 0-10 0z"/>',
    glasses: '<circle cx="6" cy="15" r="4"/><circle cx="18" cy="15" r="4"/><path d="M10 15a2 2 0 0 1 4 0M2.5 13 5 7h1M21.5 13 19 7h-1"/>',
    spool: '<path d="M5 3h14M5 21h14M7 3v18M17 3v18"/><path d="m7 8 10-2M7 12l10-2M7 16l10-2M7 20l10-2"/>',
    hanger: '<path d="M12 7a2 2 0 1 1 2-2c0 1.5-2 2-2 3.5L21 16a1 1 0 0 1-.6 1.8H3.6A1 1 0 0 1 3 16z"/>',
    dress: '<path d="M9 2h6l-1 5 4 4-1.5 2L20 21H4l3.5-8L6 11l4-4z"/>',
    pants: '<path d="M6 2h12l1 20h-5l-2-12-2 12H5z"/><path d="M6 6h12"/>',
    jacket: '<path d="M8 3 4 5v16h5v-8M16 3l4 2v16h-5v-8M8 3l4 4 4-4M12 7v14"/>',
    bag: '<path d="M6 7h12l1 14H5z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    pipe: '<path d="M3 7h9a4 4 0 0 1 4 4v10"/><path d="M3 13h5a2 2 0 0 1 2 2v6M3 5v10M8 22h10"/>',
    valve: '<circle cx="12" cy="13" r="3"/><path d="M12 10V5M8 5h8M2 13h7M15 13h7"/>',
    nail: '<path d="M5 4h14M12 4v13l-1 4h2l-1-4"/>',
    screw: '<path d="M8 3h8v4H8zM12 7v14M9 10l6 1M9 13l6 1M9 16l6 1"/>',
    nut: '<path d="M12 2 20.5 7v10L12 22 3.5 17V7z"/><circle cx="12" cy="12" r="3.5"/>',
    plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
    bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z"/>',
    paint: '<path d="M4 8h14v11a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"/><path d="M6 8a5 5 0 0 1 10 0M18 12h2a1 1 0 0 1 1 1v3"/>',
    brush: '<path d="M18.4 2.6a2 2 0 0 1 3 3L12 15l-3-3z"/><path d="M9 12c-2 0-4 1.5-4 4 0 1.5-1 3-3 3 2 2 7 3 9-1"/>',
    ruler: '<path d="M21.3 15.3 8.7 2.7a1 1 0 0 0-1.4 0L2.7 7.3a1 1 0 0 0 0 1.4l12.6 12.6a1 1 0 0 0 1.4 0l4.6-4.6a1 1 0 0 0 0-1.4z"/><path d="m7.5 10.5 2-2M10.5 13.5l2-2M13.5 16.5l2-2"/>',
    drill: '<path d="M3 6h11l2 2v3l-2 2H8l-1 8H4l1-8H3z"/><path d="M16 9h5"/>',
    brick: '<rect x="2" y="5" width="20" height="14" rx="1"/><path d="M2 12h20M8 5v7M16 5v7M12 12v7"/>',
    chain: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    sack: '<path d="M7 3h10l-1 3 3 4v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V10l3-4z"/><path d="M8 6h8M9 14h6"/>',
    rebar: '<path d="M4 20 20 4M8 21 21 8M3 16 16 3"/>',
    flask: '<path d="M9 2h6M10 2v6L4.5 18.5A2 2 0 0 0 6.3 21h11.4a2 2 0 0 0 1.8-2.5L14 8V2"/><path d="M7 15h10"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    headset: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M21 14a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2zM3 14a2 2 0 0 0 2 2h1v-6H5a2 2 0 0 0-2 2zM18 16v1a4 4 0 0 1-4 4h-2"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
    megaphone: '<path d="m3 11 15-6v14L3 13z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
    crown: '<path d="m2 7 4 10h12l4-10-6 4-4-7-4 7z"/><path d="M6 21h12"/>',
    polish: '<path d="M10 2h4v5h-4zM8 7h8l1 3v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10z"/><path d="M7 14h10"/>',
    comb: '<path d="M3 5h18v5H3z"/><path d="M5 10v9M8 10v9M11 10v9M14 10v9M17 10v7M20 10v5"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    play: '<path d="m7 4 13 8-13 8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
    sidebar: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>',
    corner: '<path d="M4 20V10a6 6 0 0 1 6-6h10"/>',
    cloud: '<path d="M17.5 19H8a6 6 0 1 1 5.7-7.9A4.5 4.5 0 1 1 17.5 19z"/>',
    handshake: '<path d="m11 17 2 2a1 1 0 0 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 0 0 3-3l-3.9-3.9a3 3 0 0 0-4.2 0l-.9.9a1 1 0 0 1-3-3l2.8-2.8a5.8 5.8 0 0 1 7 .9L21 7.5"/><path d="M21 3 3 21M3 3l3 3"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="m12 15-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  };
  const icon = (n, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24">${P[n] || P.grid}</svg>`;

  /* ---------- Emojis → íconos SVG ----------
     Las demos nunca muestran emojis: cualquier emoji en un texto se cambia por su ícono
     (o se quita si es una carita). Así los datos pueden seguir siendo simples. */
  const EMO = {
    "🥤": "cup", "💧": "droplet", "🧃": "cup", "🍺": "beer", "🥛": "milk", "🧀": "cheese", "🍶": "milk", "🍞": "bread", "🥐": "wheat", "🍚": "bowl", "🍝": "bowl", "🫙": "bottle", "🧂": "sack", "🥫": "can", "☕": "coffee", "🍫": "candy", "🍪": "cookie", "🥔": "chips", "🧻": "roll", "🧼": "box", "🧴": "spray", "🥚": "egg", "🍌": "leaf", "🍅": "apple",
    "✅": "check", "🛒": "cart", "⚠": "alert", "📦": "box", "🥟": "wheat", "🥗": "leaf", "🥩": "steak", "🍖": "steak", "🌭": "flame", "🍗": "steak", "🍲": "bowl", "🌶": "flame", "🫓": "bowl", "🍹": "glass", "🍮": "cake", "🍨": "icecream", "🍰": "cake", "🔥": "flame", "⭐": "star", "★": "star", "📝": "edit", "🍽": "utensils", "🎉": "sparkles",
    "📢": "megaphone", "📲": "phone", "📱": "phone", "🎓": "cap", "👗": "dress", "👚": "shirt", "👕": "shirt", "👖": "pants", "🧥": "jacket", "🛍": "bag", "👤": "user", "💰": "cash", "🚚": "truck", "🕘": "clock", "📍": "pin", "👓": "glasses", "💳": "card", "🛵": "truck", "🗓": "calendar", "🤖": "bot", "🧵": "spool", "💊": "pill",
    "🚰": "valve", "🟦": "pipe", "📌": "nail", "🔩": "nut", "🔌": "plug", "💡": "bulb", "🧯": "chain", "🪣": "paint", "🖌": "brush", "🧽": "brush", "📏": "ruler", "🔧": "wrench", "🔨": "hammer", "🪛": "screw", "📐": "ruler", "🧱": "brick", "🪨": "sack", "🔗": "chain", "🪜": "rebar", "🔎": "search", "🔍": "search", "🧾": "receipt",
    "🚗": "car", "🚙": "car", "🏋": "dumbbell", "🦷": "tooth", "📶": "wifi", "⚡": "zap", "🛢": "bottle", "✂": "scissors", "💈": "comb", "🧔": "user", "✨": "sparkles", "🎨": "palette", "👰": "crown", "💅": "polish", "💆": "sparkles", "💇": "scissors", "🔔": "bell", "💬": "msg", "☁": "cloud", "🤝": "handshake", "👩": "headset",
    "👋": "", "😊": "", "🤔": "", "💜": "heart", "🙂": "",
  };
  const EMO_RE = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*|[\u{1F3FB}-\u{1F3FF}️]/gu;
  const emoName = s => { const ch = [...String(s || "")].find(c => /\p{Extended_Pictographic}/u.test(c)); return ch ? EMO[ch] : null; };
  /* Acepta un emoji o un nombre de ícono y devuelve el nombre del ícono */
  const ic = s => (P[s] ? s : emoName(s)) || "box";
  function deemoji(root) {
    if (!root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) { EMO_RE.lastIndex = 0; if (EMO_RE.test(n.nodeValue)) hits.push(n); }
    hits.forEach(n => {
      const p = n.parentElement; if (!p) return;
      if (/^(TEXTAREA|OPTION|SCRIPT|STYLE|TITLE)$/.test(p.tagName)) { n.nodeValue = n.nodeValue.replace(EMO_RE, "").replace(/\s{2,}/g, " "); return; }
      const html = esc(n.nodeValue).replace(EMO_RE, m => { const k = EMO[[...m][0]]; return k ? icon(k, "emo") : ""; });
      const t = document.createElement("template"); t.innerHTML = html; n.replaceWith(t.content);
    });
    root.querySelectorAll?.("input[value],[title],[placeholder]").forEach(el => ["value", "title", "placeholder"].forEach(a => { const v = el.getAttribute(a); if (v && (EMO_RE.lastIndex = 0, EMO_RE.test(v))) el.setAttribute(a, v.replace(EMO_RE, "").trim()); }));
  }
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) deemoji(n); else if (n.nodeType === 3 && n.parentElement) deemoji(n.parentElement); }))).observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- Componentes ---------- */
  const UI = {
    icon,
    kpi: ({ label, value, delta, tone, ic = "chart", color }) => `
      <div class="card kpi"${color ? ` style="--kc:${color}"` : ""}><div class="ic">${icon(ic)}</div>
      <div><small>${esc(label)}</small><b>${value}</b>${delta ? `<em class="${tone || ""}">${esc(delta)}</em>` : ""}</div></div>`,
    kpis: arr => `<div class="g g4">${arr.map(UI.kpi).join("")}</div>`,
    card: (title, body, { sub, act, cls = "", id } = {}) => `
      <div class="card ${cls}"${id ? ` id="${id}"` : ""}>${title ? `<div class="card-h"><div><h3>${title}</h3>${sub ? `<div class="muted">${sub}</div>` : ""}</div><div class="sp"></div>${act || ""}</div>` : ""}${body}</div>`,
    badge: (t, tone = "") => `<span class="badge ${tone}">${esc(t)}</span>`,
    tip: html => `<div class="tip">${icon("sparkles")}<div>${html}</div></div>`,
    btn: (label, act, { tone = "", ic, data = "", type = "button" } = {}) => `<button type="${type}" class="btn ${tone}" ${act ? `data-act="${act}"` : ""} ${data}>${ic ? icon(ic, "sm") : ""}${label}</button>`,
    av: (name, cls = "") => `<span class="av ${cls}" style="background:linear-gradient(135deg,hsl(${U.hueOf(name)} 70% 55%),hsl(${(U.hueOf(name) + 40) % 360} 70% 50%))">${esc(U.initials(name))}</span>`,
    empty: (t, e = "search") => `<div class="empty"><div class="ill">${icon(P[e] ? e : (emoName(e) || "search"))}<i></i><i></i></div>${esc(t)}</div>`,
    ic,
    /* Miniatura: foto si hay, si no un glifo SVG sobre degradado (el tono sale del texto que se pase) */
    thumb: (em, key = "", { img, cls = "", pale = false } = {}) => img
      ? `<span class="thumb ${cls}"><img src="${img}" alt="" loading="lazy"></span>`
      : `<span class="thumb ${cls} ${pale ? "pale" : ""}" style="--h:${U.hueOf(key || em)}">${icon(ic(em))}</span>`,
    /* Portada con foto libre de licencia + degradado de la marca */
    cover: ({ img, title, text = "", pills = [], cls = "" }) => `<div class="cover ${cls}" style="background-image:url('${img}')"><div><h2>${title}</h2>${text ? `<p>${text}</p>` : ""}${pills.length ? `<div class="pillz">${pills.map(([i, t]) => `<span>${icon(i, "sm")}${t}</span>`).join("")}</div>` : ""}</div></div>`,
    mark: (name, cls = "") => `<span class="mark ${cls}">${icon(ic(name))}</span>`,
    search: (name, ph, val = "", cls = "") => `<label class="search ${cls}">${icon("search")}<input class="in" data-in="${name}" placeholder="${esc(ph)}" value="${esc(val)}" autocomplete="off"></label>`,
    tabs: (items, active, act) => `<div class="tabs">${items.map(([v, l]) => `<button class="${v === active ? "on" : ""}" data-act="${act}" data-v="${v}">${l}</button>`).join("")}</div>`,
    chips: (items, active, act) => `<div class="chips">${items.map(([v, l]) => `<button class="chip ${v === active ? "on" : ""}" data-act="${act}" data-v="${v}">${l}</button>`).join("")}</div>`,
    table(cols, rows, { click, empty = "Sin resultados" } = {}) {
      if (!rows.length) return UI.empty(empty);
      return `<div class="tbl-w"><table class="tbl"><thead><tr>${cols.map(c => `<th class="${c.cls || ""}">${c.l}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr${click ? ` class="click" data-act="${click}" data-id="${r.id}"` : ""}>${cols.map(c => `<td class="${c.cls || ""}">${c.f ? c.f(r) : esc(r[c.k])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    },
    person: (name, sub, cls = "") => `<div class="cellp">${UI.av(name, cls)}<div style="min-width:0"><b>${esc(name)}</b>${sub ? `<small>${sub}</small>` : ""}</div></div>`,
    prog: (pct, color) => `<div class="prog"><i style="width:${Math.max(0, Math.min(100, pct))}%${color ? `;background:${color}` : ""}"></i></div>`,
    qty: (act, id, n) => `<span class="qty"><button data-act="${act}" data-id="${id}" data-d="-1">${icon("minus", "sm")}</button><span>${n}</span><button data-act="${act}" data-id="${id}" data-d="1">${icon("plus", "sm")}</button></span>`,
    switch: (on, act, id) => `<button class="switch ${on ? "on" : ""}" data-act="${act}" data-id="${id}" aria-pressed="${on}"></button>`,
    bars(items, { h = 200, fmt = v => v, hi } = {}) {
      const max = Math.max(1, ...items.map(i => i.v));
      const hiIdx = hi ?? items.findIndex(i => i.v === max);
      return `<div class="bars" style="height:${h}px">${items.map((it, i) => `<div class="bc ${i === hiIdx ? "hi" : ""}"><div class="bv" style="height:${Math.max(3, it.v / max * (h - 46))}px"><span>${esc(fmt(it.v))}</span></div><div class="bl">${esc(it.l)}</div></div>`).join("")}</div>`;
    },
    area(vals, labels, { h = 190 } = {}) {
      const W = 600, max = Math.max(...vals) * 1.15 || 1, step = W / (vals.length - 1);
      const pts = vals.map((v, i) => [i * step, h - v / max * h]);
      let d = `M${pts[0][0]},${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2; d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`; }
      const gid = "g" + U.uid();
      return `<div class="area"><svg viewBox="0 0 ${W} ${h}" preserveAspectRatio="none" style="height:${h}px">
        <defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--a)" stop-opacity=".28"/><stop offset="1" stop-color="var(--a)" stop-opacity="0"/></linearGradient></defs>
        ${[.25, .5, .75].map(f => `<line x1="0" x2="${W}" y1="${h * f}" y2="${h * f}" style="stroke:var(--track)" stroke-width="1"/>`).join("")}
        <path d="${d} L${W},${h} L0,${h}Z" fill="url(#${gid})"/>
        <path d="${d}" fill="none" stroke="var(--a)" stroke-width="3" vector-effect="non-scaling-stroke"/>
      </svg><div class="lbl">${labels.map(l => `<span>${esc(l)}</span>`).join("")}</div></div>`;
    },
    donut(items, { center = "", sub = "" } = {}) {
      const tot = U.sum(items, i => i.v) || 1, R = 54, C = 2 * Math.PI * R; let off = 0;
      const arcs = items.map(i => { const len = i.v / tot * C; const s = `<circle r="${R}" cx="75" cy="75" fill="none" stroke="${i.c}" stroke-width="20" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 75 75)"/>`; off += len; return s; }).join("");
      return `<div class="donut"><svg viewBox="0 0 150 150"><circle class="trk" r="${R}" cx="75" cy="75" fill="none" stroke-width="20"/>${arcs}
        <text class="c1" x="75" y="73" text-anchor="middle" font-size="22" font-weight="800">${esc(center)}</text><text class="c2" x="75" y="92" text-anchor="middle" font-size="11">${esc(sub)}</text></svg>
        <div class="legend">${items.map(i => `<div><i style="background:${i.c}"></i>${esc(i.l)}<b>${esc(i.fmt ?? i.v)}</b></div>`).join("")}</div></div>`;
    },
    /* QR ilustrativo (patrón visual de demo) */
    qr(text, size = 120, color = "#0f172a") {
      const n = 25, r = U.rng([...String(text)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7));
      const inF = (x, y) => (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      let s = "";
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!inF(x, y) && r() > .52) s += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
      const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
      return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" width="${size}" height="${size}" shape-rendering="crispEdges" style="display:block"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><g fill="${color}">${s}${f(0, 0)}${f(n - 7, 0)}${f(0, n - 7)}</g></svg>`;
    },
    phone: (html, id = "") => `<div class="phone-wrap"><div class="phone"><div class="pscr"${id ? ` id="${id}"` : ""}>${html}</div></div></div>`,

    modal({ title, body, foot = "", wide = false }) {
      UI.close();
      const el = document.createElement("div");
      el.className = "ov"; el.id = "ov";
      el.innerHTML = `<div class="modal ${wide ? "wide" : ""}" role="dialog"><div class="modal-h"><h3>${title}</h3><button class="ibtn" data-act="close" style="width:36px;height:36px">${icon("x", "sm")}</button></div><div class="modal-b">${body}</div>${foot ? `<div class="modal-f">${foot}</div>` : ""}</div>`;
      el.addEventListener("mousedown", e => { if (e.target === el) UI.close(); });
      document.body.appendChild(el);
      const f = el.querySelector("input:not([type=hidden]),select,textarea"); if (f && matchMedia("(min-width:700px)").matches) setTimeout(() => f.focus(), 50);
      return el;
    },
    close() { document.getElementById("ov")?.remove(); },
    toast(msg, tone = "ok", ic) {
      let box = document.querySelector(".toasts");
      if (!box) { box = document.createElement("div"); box.className = "toasts"; document.body.appendChild(box); }
      const t = document.createElement("div");
      t.className = "toast " + tone;
      t.innerHTML = `<span class="ti">${icon(ic || ({ ok: "check", bad: "x", warn: "alert" }[tone] || "bell"), "sm")}</span><span>${msg}</span>`;
      box.appendChild(t);
      setTimeout(() => { t.style.transition = "opacity .3s, transform .3s"; t.style.opacity = 0; t.style.transform = "translateX(30px)"; setTimeout(() => t.remove(), 300); }, 3200);
    },
  };

  /* ---------- Aplicación ---------- */
  const App = {
    cfg: null, S: null, route: null,
    /* ---------- Personalización: modo, paleta y tipografía (cada sistema define las suyas) ---------- */
    PALS: [["Índigo", "#6366f1", "#8b5cf6"], ["Océano", "#0ea5e9", "#2563eb"], ["Esmeralda", "#10b981", "#0d9488"], ["Coral", "#f43f5e", "#fb923c"], ["Uva", "#a855f7", "#ec4899"]],
    prefs: null,
    pkey: () => "demo:prefs:" + App.cfg.id,
    defPrefs: () => ({ mode: App.cfg.mode || "light", pal: 0, font: 0 }),
    loadPrefs() { try { return Object.assign(App.defPrefs(), JSON.parse(localStorage.getItem(App.pkey()) || "{}")); } catch (e) { return App.defPrefs(); } },
    pals() { const c = App.cfg; return [["Original", c.a, c.a2], ...(c.pals || App.PALS)]; },
    applyPrefs() {
      const p = App.prefs, r = document.documentElement, c = App.cfg;
      const pal = App.pals()[p.pal] || App.pals()[0];
      r.style.setProperty("--a", pal[1]); r.style.setProperty("--a2", pal[2]);
      const dark = p.mode === "dark" || (p.mode === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
      r.dataset.theme = dark ? "dark" : "light";
      const f = (c.fonts || [])[p.font];
      if (f) { r.style.setProperty("--font", `"${f[0]}", system-ui, sans-serif`); if (f[1] && !document.getElementById("font-" + p.font)) { const l = document.createElement("link"); l.id = "font-" + p.font; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=" + f[1] + "&display=swap"; document.head.appendChild(l); } }
      else r.style.removeProperty("--font");
    },
    setPref(k, v) { App.prefs[k] = v; try { localStorage.setItem(App.pkey(), JSON.stringify(App.prefs)); } catch (e) { } App.applyPrefs(); App.paintCust(); },
    custHTML() {
      const p = App.prefs, c = App.cfg;
      const seg = (k, opts) => `<div class="seg">${opts.map(([v, l, inner]) => `<button class="${p[k] === v ? "on" : ""}" data-act="pref" data-k="${k}" data-v="${v}">${inner}${l}</button>`).join("")}</div>`;
      return `<div class="cust-h">${icon("palette")}<h3>Personalizar ${esc(c.name)}</h3><button class="ibtn" data-act="custClose" style="width:36px;height:36px">${icon("x", "sm")}</button></div>
        <div class="cust-b">
          <p class="small muted">Así puedes dejar el sistema con los colores de tu negocio. Los cambios se ven al instante.</p>
          <div><h4>Modo</h4>${seg("mode", [["light", "Claro", icon("sun")], ["dark", "Oscuro", icon("moon")], ["auto", "Automático", icon("monitor")]])}</div>
          <div><h4>Color de la marca</h4><div class="pals">${App.pals().map(([n, a, b], i) => `<button class="${p.pal === i ? "on" : ""}" data-act="pref" data-k="pal" data-v="${i}"><span class="sw" style="background:linear-gradient(135deg,${a},${b})"></span>${n}</button>`).join("")}</div></div>
          ${c.fonts ? `<div><h4>Tipografía</h4><div class="seg" style="grid-template-columns:repeat(2,1fr)">${c.fonts.map(([n], i) => `<button class="${p.font === i ? "on" : ""}" data-act="pref" data-k="font" data-v="${i}" style="font-family:'${n}',sans-serif"><span class="fontp">Aa</span>${n}</button>`).join("")}</div></div>` : ""}
          <button class="btn ghost block" data-act="prefReset">${icon("refresh", "sm")}Volver al diseño original</button>
        </div>`;
    },
    paintCust() { const el = document.getElementById("cust"); if (el) el.innerHTML = App.custHTML(); },
    openCust() { if (document.getElementById("cust")) return App.closeCust(); const el = document.createElement("aside"); el.className = "cust"; el.id = "cust"; el.innerHTML = App.custHTML(); document.body.appendChild(el); document.getElementById("dock")?.classList.remove("open"); },
    closeCust() { document.getElementById("cust")?.remove(); },
    init(cfg) {
      App.cfg = cfg;
      App.prefs = App.loadPrefs(); App.applyPrefs();
      matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => App.prefs.mode === "auto" && App.applyPrefs());
      document.title = cfg.name + " · Demo";
      App.S = App.load() || App.fresh();
      App.shell();
      App.bind();
      window.addEventListener("hashchange", () => App.render(true));
      App.render(true);
      if (cfg.tick) setInterval(() => cfg.tick(App.S), cfg.tickMs || 15000);
    },
    key: () => "demo:" + App.cfg.id + ":v" + (App.cfg.version || 1),
    fresh() { const s = App.cfg.seed(); s.notifs = s.notifs || []; s._d = U.day(0); s.ui = {}; return s; },
    /* Si los datos guardados son de otro día, se regeneran para que la demo siempre se vea "al día" */
    load() { try { const s = JSON.parse(localStorage.getItem(App.key())); if (s && s._d === U.day(0)) { s.ui = {}; return s; } } catch (e) { } return null; },
    save() { try { const { ui, ...rest } = App.S; localStorage.setItem(App.key(), JSON.stringify(rest)); } catch (e) { } },
    reset() { localStorage.removeItem(App.key()); App.S = App.fresh(); App.save(); App.render(true); UI.toast("Demo reiniciada con datos de ejemplo", "ok", "refresh"); },
    update() { App.save(); App.render(); },
    mod() { const id = (location.hash || "").slice(1).split("/")[0]; return App.cfg.nav.find(n => n.id === id) || App.cfg.nav[0]; },
    param() { return decodeURIComponent((location.hash || "").split("/")[1] || ""); },
    go(id) { location.hash = id; },
    notify(text, tone = "info", ic = "bell") {
      App.S.notifs.unshift({ id: U.uid(), text, tone, ic, t: Date.now(), read: false });
      App.S.notifs = App.S.notifs.slice(0, 30);
      App.save(); App.paintChrome();
      UI.toast(text, tone === "info" ? "" : tone, ic);
    },
    /* Piezas que cada sistema usa para armar su propia estructura (cfg.layout) */
    bits() {
      const c = App.cfg;
      return {
        nav: (cls = "") => `<nav class="nav ${cls}" id="nav"></nav>`,
        view: (cls = "") => `<main class="content ${cls}" id="view"></main>`,
        title: (tag = "h1", cls = "") => `<${tag} id="ttl" class="${cls}"></${tag}>`,
        date: U.dateL(Date.now()),
        bell: (cls = "ibtn") => `<button class="${cls}" data-act="notifs" aria-label="Notificaciones">${icon("bell")}<span class="dot" id="bell" hidden></span></button>`,
        cust: (cls = "ibtn") => `<button class="${cls}" data-act="cust" aria-label="Personalizar" title="Personalizar colores y tema">${icon("palette")}</button>`,
        me: (cls = "me") => `<div class="${cls}">${UI.av(c.user[0])}<div><b>${esc(c.user[0])}</b><small>${esc(c.user[1])}</small></div></div>`,
        menu: (cls = "ibtn menu-btn") => `<button class="${cls}" data-act="menu" aria-label="Menú">${icon("menu")}</button>`,
        tabbar: () => `<nav class="tabbar" id="tabbar"></nav>`,
        logo: (cls = "") => UI.mark(c.logo, cls),
      };
    },
    shell() {
      const c = App.cfg, B = App.bits();
      const waTxt = `Hola Luis, vi la demo de ${c.name} (${c.kind}) y me interesa un sistema así.`;
      const dock = `<div class="dock" id="dock"><button class="dk-t" data-act="dock" aria-label="Opciones de la demo"><span class="dot"></span><b>Demo</b>${icon("sliders", "sm")}</button>
        <div class="dk-m"><button data-act="cust">${icon("palette", "sm")}<span>Personalizar</span></button><button data-act="reset">${icon("refresh", "sm")}<span>Reiniciar</span></button>
        <a href="../index.html">${icon("grid", "sm")}<span>Ver todas</span></a><a class="wa" href="${U.wa(waTxt)}" target="_blank" rel="noopener">${icon("msg", "sm")}<span>Pedir el mío</span></a></div></div>`;
      const def = () => `<div class="shell"><aside class="side"><div class="brand">${B.logo()}<div><b>${esc(c.name)}</b><small>${esc(c.biz)}</small></div></div>${B.nav()}</aside>
        <div class="scrim" data-act="menu"></div><div class="main"><header class="top">${B.menu()}<div class="grow">${B.title()}<div class="sub">${esc(B.date)}</div></div>${B.cust()}${B.bell()}${B.me()}</header>${B.view()}</div></div>${B.tabbar()}`;
      document.body.className = "sys-" + c.id + (/[?&]shot\b/.test(location.search) ? " shot" : "");
      document.body.innerHTML = (c.layout ? c.layout(c, B) : def()) + dock;
    },
    paintChrome() {
      const c = App.cfg, cur = App.mod(), S = App.S, $ = id => document.getElementById(id);
      const cnt = n => { const v = n.count ? n.count(S) : 0; return v ? `<span class="cnt">${v}</span>` : ""; };
      if ($("nav")) $("nav").innerHTML = c.nav.map(n => `<a href="#${n.id}" class="${n === cur ? "on" : ""}">${icon(n.ic)}<span>${esc(n.label)}</span>${cnt(n)}</a>`).join("");
      if ($("tabbar")) {
        const tb = c.nav.slice(0, c.nav.length > 5 ? 4 : 5);
        $("tabbar").innerHTML = tb.map(n => `<a href="#${n.id}" class="${n === cur ? "on" : ""}">${icon(n.ic)}<span>${esc(n.short || n.label)}</span>${cnt(n)}</a>`).join("")
          + (c.nav.length > 5 ? `<a href="javascript:void 0" data-act="menu" class="${tb.includes(cur) ? "" : "on"}">${icon("menu")}<span>Más</span></a>` : "");
      }
      const unread = S.notifs.filter(n => !n.read).length, b = $("bell");
      if (b) { b.hidden = !unread; b.textContent = unread > 9 ? "9+" : unread; }
      if ($("ttl")) $("ttl").textContent = cur.title || cur.label;
      document.body.dataset.view = cur.id;
      c.chrome && c.chrome(S, cur);
    },    render(nav) {
      const m = App.mod(), v = document.getElementById("view");
      const y = window.scrollY;
      v.innerHTML = m.view(App.S, App.param());
      App.paintChrome();
      document.body.classList.remove("drawer");
      if (nav) window.scrollTo(0, 0); else window.scrollTo(0, y);
      if (nav) { FX.enter(v); FX.count(v.querySelectorAll(".kpi b, [data-count]")); }
      m.after && m.after(App.S);
    },
    /* Repinta solo una parte (para buscadores sin perder el foco) */
    patch(sel, html) { const el = document.querySelector(sel); if (el) el.innerHTML = html; },
    act(name) { return App.cfg.actions[name]; },
    bind() {
      const builtin = {
        close: () => UI.close(),
        reset: () => UI.modal({ title: "Reiniciar demo", body: `<p class="muted">Se borrarán los cambios que hiciste y se cargarán otra vez los datos de ejemplo.</p>`, foot: `${UI.btn("Cancelar", "close", { tone: "ghost" })}${UI.btn("Reiniciar", "doReset", { ic: "refresh" })}` }),
        doReset: () => { UI.close(); App.reset(); },
        menu: () => document.body.classList.toggle("drawer"),
        dock: () => document.getElementById("dock").classList.toggle("open"),
        cust: () => App.openCust(),
        custClose: () => App.closeCust(),
        pref: el => App.setPref(el.dataset.k, el.dataset.k === "pal" ? +el.dataset.v : el.dataset.v),
        prefReset: () => { App.prefs = App.defPrefs(); App.setPref("pal", 0); },
        notifs: () => {
          const N = App.S.notifs;
          UI.modal({ title: "Notificaciones", body: N.length ? `<div class="list">${N.map(n => `<div class="li"><span class="av sq" style="background:var(--soft);color:var(--a)">${icon(n.ic || "bell", "sm")}</span><div class="grow"><b style="font-weight:${n.read ? 500 : 700}">${esc(n.text)}</b><small>${U.ago(n.t)}</small></div></div>`).join("")}</div>` : UI.empty("No tienes notificaciones todavía", "bell") });
          N.forEach(n => n.read = true); App.save(); App.paintChrome();
        },
      };
      document.addEventListener("click", e => {
        const el = e.target.closest("[data-act]"); if (!el) return;
        const n = el.dataset.act;
        const link = el.tagName === "A" && !(el.getAttribute("href") || "").startsWith("javascript");
        if (builtin[n]) { if (!link) e.preventDefault(); return builtin[n](el, e); }
        const f = App.act(n); if (f) { if (!link) e.preventDefault(); f(App.S, el, e); }
      });
      document.addEventListener("input", e => { const el = e.target.closest("[data-in]"); if (el) App.act(el.dataset.in)?.(App.S, el, e); });
      document.addEventListener("change", e => { const el = e.target.closest("[data-ch]"); if (el) App.act(el.dataset.ch)?.(App.S, el, e); });
      document.addEventListener("submit", e => {
        const f = e.target.closest("form[data-submit]"); if (!f) return;
        e.preventDefault();
        App.act(f.dataset.submit)?.(App.S, Object.fromEntries(new FormData(f)), f);
      });
      document.addEventListener("keydown", e => { if (e.key === "Escape") { UI.close(); App.closeCust(); document.getElementById("dock")?.classList.remove("open"); document.body.classList.remove("drawer"); } });
    },
  };

  /* ---------- Efectos: números que suben, inclinación 3D, volar al carrito, chispas ---------- */
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FX = {
    /* Anima de 0 al valor cualquier número dentro de los elementos (respeta "Bs", "%", decimales) */
    count(els, ms = 900) {
      if (calm()) return;
      [...els].forEach(el => {
        if (el.children.length || el.dataset.counted) return;
        const m = el.textContent.match(/^(\D*?)(\d[\d.]*(?:,\d+)?)(.*)$/s); if (!m) return;
        const [, pre, num, post] = m, dec = num.includes(",") ? num.split(",")[1].length : 0;
        const val = parseFloat(num.replace(/\./g, "").replace(",", ".")); if (!val || val < 2) return;
        el.dataset.counted = 1; const t0 = performance.now();
        const fmt = v => pre + v.toLocaleString("es-BO", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + post;
        const step = t => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(val * e); if (p < 1) requestAnimationFrame(step); else el.textContent = pre + num + post; };
        requestAnimationFrame(step);
      });
    },
    /* Entrada escalonada de los bloques de la vista */
    enter(root) { if (calm() || !root) return; [...root.children].forEach((c, i) => { c.style.setProperty("--i", i); c.classList.add("fx-in"); setTimeout(() => c.classList.remove("fx-in"), 700 + i * 70); }); },
    /* Un elemento "vuela" (con arco) desde un origen hasta un destino: ideal para agregar al carrito */
    fly(from, to, html, done) {
      if (!from || !to) return done && done();
      const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      const g = document.createElement("div"); g.className = "fx-fly"; g.innerHTML = html;
      Object.assign(g.style, { left: a.left + "px", top: a.top + "px", width: a.width + "px", height: a.height + "px" });
      document.body.appendChild(g);
      const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
      const anim = g.animate([
        { transform: "translate(0,0) scale(1) rotate(0)", opacity: 1 },
        { transform: `translate(${dx * .45}px,${dy * .45 - 110}px) scale(.8) rotate(160deg)`, opacity: 1, offset: .5 },
        { transform: `translate(${dx}px,${dy}px) scale(.2) rotate(320deg)`, opacity: .4 },
      ], { duration: calm() ? 1 : 780, easing: "cubic-bezier(.5,0,.4,1)" });
      anim.onfinish = () => { g.remove(); to.classList.remove("fx-bump"); void to.offsetWidth; to.classList.add("fx-bump"); done && done(); };
    },
    /* Chispas de color alrededor de un punto (éxito, cobro, acceso) */
    burst(el, colors = ["var(--a)", "var(--a2)", "#facc15", "#22c55e"], n = 18) {
      if (!el || calm()) return;
      const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      for (let i = 0; i < n; i++) {
        const p = document.createElement("i"); p.className = "fx-spark"; p.style.cssText = `left:${cx}px;top:${cy}px;background:${colors[i % colors.length]}`;
        document.body.appendChild(p);
        const ang = (i / n) * Math.PI * 2 + Math.random() * .4, d = 60 + Math.random() * 70;
        p.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(ang) * d}px), calc(-50% + ${Math.sin(ang) * d}px)) scale(.2) rotate(${Math.random() * 360}deg)`, opacity: 0 }],
          { duration: 700 + Math.random() * 300, easing: "cubic-bezier(.1,.7,.3,1)" }).onfinish = () => p.remove();
      }
    },
  };
  /* Inclinación 3D siguiendo el puntero: cualquier elemento con data-tilt recibe --rx, --ry, --mx, --my */
  document.addEventListener("pointermove", e => {
    const el = e.target.closest?.("[data-tilt]"); if (!el || calm()) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, k = +el.dataset.tilt || 12;
    el.style.setProperty("--rx", ((.5 - y) * k).toFixed(2) + "deg"); el.style.setProperty("--ry", ((x - .5) * k).toFixed(2) + "deg");
    el.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
  });
  document.addEventListener("pointerout", e => { const el = e.target.closest?.("[data-tilt]"); if (el && !el.contains(e.relatedTarget)) { ["--rx", "--ry"].forEach(p => el.style.setProperty(p, "0deg")); } });

  window.U = U; window.UI = UI; window.App = App; window.FX = FX;
})();
