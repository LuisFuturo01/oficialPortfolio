// =====================================================================
//  PROYECTOS DEL PORTAFOLIO
//  Las capturas viven en /public/projects/<slug>/<archivo>-{desktop|mobile}.webp
//  y se generan con scripts/capture.py + scripts/optimize-images.py
// =====================================================================

const GH = 'https://github.com/LuisFuturo01';

/** Construye la lista de capturas de un proyecto.
 *  items: [archivo, caption_es, caption_en, { desktop?: bool, mobile?: bool, android?: true, ext? }]
 *  android: true = captura horizontal de la app Android corriendo en un teléfono real. */
const shots = (slug, items) => {
  const build = (kind) =>
    items
      .filter(([, , , opt = {}]) => (kind === 'android' ? opt.android : !opt.android && opt[kind] !== false))
      .map(([file, es, en, opt = {}]) => ({
        src: `/projects/${slug}/${file}${opt.ext ? '' : `-${kind}`}.${opt.ext || 'webp'}`,
        caption: { es, en },
      }));
  return { desktop: build('desktop'), mobile: build('mobile'), android: build('android') };
};

export const CATEGORIES = [
  { id: 'all', es: 'Todos', en: 'All' },
  { id: 'rubros', es: 'Sistemas por rubro', en: 'Industry systems' },
  { id: 'business', es: 'Sistemas empresariales', en: 'Business systems' },
  { id: 'web', es: 'Web & E-commerce', en: 'Web & E-commerce' },
  { id: 'ai', es: 'IA & Datos', en: 'AI & Data' },
  { id: '3d', es: '3D, VR & Juegos', en: '3D, VR & Games' },
  { id: 'mobile', es: 'Apps móviles', en: 'Mobile apps' },
  { id: 'science', es: 'Ciencia & Métodos numéricos', en: 'Science & Numerical methods' },
];

export const projects = [
  // ------------------------------------------------------------------ Sistemas por rubro
  // Demos en vivo servidas desde /demos (se copian con scripts/sync-demos.py). Sin enlace al código.
  ...[
    {
      slug: 'menuqr-restaurantes', dir: '02-restaurantes-menu-qr', featured: true,
      name: { es: 'MenúQR — Restaurantes', en: 'MenúQR — Restaurants' },
      tagline: { es: 'Carta en 3D, pedidos desde la mesa con QR y cocina en vivo.', en: '3D menu, table ordering by QR and a live kitchen board.' },
      description: {
        es: 'Sistema para restaurantes y cafeterías: el cliente escanea el QR de su mesa, ve los platos con foto en una vitrina 3D giratoria y pide desde el celular. El pedido llega al instante a cocina, donde cada ticket muestra cuánto tiempo lleva esperando. El dueño cambia precios y platos en segundos.',
        en: 'System for restaurants and cafés: customers scan their table’s QR, browse the dishes with photos on a rotating 3D showcase and order from their phone. Orders reach the kitchen instantly, where each ticket shows how long it has been waiting. The owner updates prices and dishes in seconds.',
      },
      features: {
        es: ['Vitrina 3D de platos que gira sola o con el dedo', 'Ficha de cada plato con ingredientes y vapor animado', 'Pedidos por mesa que llegan a cocina con temporizador', 'Editor de menú y QR por mesa con estadísticas'],
        en: ['3D dish showcase that spins on its own or by swipe', 'Dish card with ingredients and animated steam', 'Table orders that reach the kitchen with a timer', 'Menu editor and per-table QR codes with stats'],
      },
      tags: { es: ['Vitrina 3D', 'Menú QR', 'Pedidos a cocina', 'Estadísticas'], en: ['3D showcase', 'QR menu', 'Kitchen orders', 'Statistics'] },
      shots: [
        ['01-vitrina-3d', 'Vitrina 3D giratoria de platos', 'Rotating 3D dish showcase'],
        ['02-menu-cliente', 'Lo que ve el cliente al escanear el QR', 'What customers see after scanning the QR'],
        ['03-pedidos-cocina', 'Pedidos por mesa en cocina con temporizador', 'Kitchen orders by table with timer'],
        ['04-qr-estadisticas', 'QR por mesa y estadísticas', 'Per-table QR and statistics'],
      ],
    },
    {
      slug: 'ventafacil-pos', dir: '01-tiendas-minimarkets',
      name: { es: 'VentaFácil — Minimarkets', en: 'VentaFácil — Minimarkets' },
      tagline: { es: 'Caja rápida, stock bajo control y ganancias del día.', en: 'Fast checkout, stock under control and daily profit.' },
      description: {
        es: 'Punto de venta para tiendas de barrio y minimarkets: se cobra con lector de código de barras o tocando el producto, el ticket se imprime al instante y el stock se descuenta solo. Avisa qué productos se están acabando y muestra cuánto se vendió y ganó en el día y la semana.',
        en: 'Point of sale for corner stores and minimarkets: checkout with a barcode scanner or by tapping the product, the receipt prints instantly and stock is deducted automatically. It flags products that are running out and shows what was sold and earned per day and week.',
      },
      features: {
        es: ['Caja con lector de código de barras y búsqueda', 'Ticket de venta con animación de impresión', 'Alertas de productos por acabarse', 'Historial y reportes de ventas'],
        en: ['Checkout with barcode scanner and search', 'Sales receipt with a printing animation', 'Low-stock alerts', 'Sales history and reports'],
      },
      tags: { es: ['Punto de venta', 'Código de barras', 'Inventario', 'Reportes'], en: ['Point of sale', 'Barcode', 'Inventory', 'Reports'] },
      shots: [
        ['01-caja', 'Caja: venta en curso', 'Checkout: sale in progress'],
        ['02-resumen', 'Resumen del día', 'Daily summary'],
        ['03-inventario', 'Inventario con alertas de stock', 'Inventory with stock alerts'],
        ['04-ventas', 'Historial de ventas', 'Sales history'],
      ],
    },
    {
      slug: 'educontrol-colegios', dir: '03-colegios-institutos',
      name: { es: 'EduControl — Colegios', en: 'EduControl — Schools' },
      tagline: { es: 'Pensiones, notas y padres conectados en un solo lugar.', en: 'Tuition, grades and parents connected in one place.' },
      description: {
        es: 'Sistema para unidades educativas e institutos: controla pensiones y morosos, registra notas y genera la libreta sola. Los padres tienen su propia app para ver pagos, notas y comunicados, y cada estudiante tiene una credencial digital holográfica con QR.',
        en: 'System for schools and institutes: tracks tuition and late payers, records grades and builds the report card automatically. Parents get their own app to see payments, grades and announcements, and every student has a holographic digital ID card with a QR code.',
      },
      features: {
        es: ['Panel de dirección con recaudación y morosidad', 'Control de pensiones con recibos', 'Registro de notas y libreta automática', 'App de padres con credencial 3D y QR'],
        en: ['Principal dashboard with collections and arrears', 'Tuition tracking with receipts', 'Grade book and automatic report cards', 'Parents app with 3D ID card and QR'],
      },
      tags: { es: ['Pensiones', 'Notas', 'App de padres', 'Credencial QR'], en: ['Tuition', 'Grades', 'Parents app', 'QR ID card'] },
      shots: [
        ['01-panel', 'Panel de dirección', 'Principal dashboard'],
        ['02-app-padres', 'App de padres y credencial digital', 'Parents app and digital ID card'],
        ['03-pensiones', 'Control de pensiones', 'Tuition tracking'],
        ['04-notas', 'Registro de notas', 'Grade book'],
      ],
    },
    {
      slug: 'kira-store', dir: '04-tiendas-de-ropa',
      name: { es: 'Kira Store — Tiendas de ropa', en: 'Kira Store — Clothing stores' },
      tagline: { es: 'Tienda online con pedidos por WhatsApp y stock por talla.', en: 'Online store with WhatsApp orders and stock by size.' },
      description: {
        es: 'Tienda online para marcas de ropa: catálogo con carrusel 3D, tallas y colores, y pedidos que llegan directo al WhatsApp del negocio. Desde el panel se controlan los pedidos y el stock de cada prenda por talla y color.',
        en: 'Online store for clothing brands: catalog with a 3D carousel, sizes and colors, and orders that go straight to the business’s WhatsApp. The dashboard tracks orders and the stock of each item by size and color.',
      },
      features: {
        es: ['Portada con carrusel 3D de prendas', 'Vista rápida de cada prenda con tallas y colores', 'Pedidos directo al WhatsApp del negocio', 'Stock por talla y color con resumen de ventas'],
        en: ['Homepage with a 3D clothing carousel', 'Quick view of each item with sizes and colors', 'Orders straight to the business’s WhatsApp', 'Stock by size and color with a sales summary'],
      },
      tags: { es: ['Tienda online', 'Carrusel 3D', 'Pedidos WhatsApp', 'Stock por talla'], en: ['Online store', '3D carousel', 'WhatsApp orders', 'Stock by size'] },
      shots: [
        ['01-tienda-online', 'Tienda online (vista del cliente)', 'Online store (customer view)'],
        ['02-resumen', 'Resumen de ventas', 'Sales summary'],
        ['03-stock', 'Productos y stock por talla', 'Products and stock by size'],
        ['04-pedidos', 'Pedidos recibidos', 'Incoming orders'],
      ],
    },
    {
      slug: 'asistente-ia', dir: '05-atencion-con-ia',
      name: { es: 'Asistente IA — Atención al cliente', en: 'AI Assistant — Customer service' },
      tagline: { es: 'Responde a tus clientes las 24 horas con la información de tu negocio.', en: 'Answers your customers 24/7 with your business’s information.' },
      description: {
        es: 'Asistente con inteligencia artificial que atiende a los clientes en el chat: responde precios, horarios y dudas con lo que el negocio le enseña, agenda citas y avisa cuando hace falta una persona. El panel muestra los clientes captados y las métricas de atención.',
        en: 'AI assistant that serves customers in chat: answers prices, hours and questions using what the business teaches it, books appointments and flags when a person is needed. The dashboard shows captured leads and service metrics.',
      },
      features: {
        es: ['Chat que responde en vivo, letra por letra', 'Base de conocimiento editable por el negocio', 'Captación de clientes y estado de cada uno', 'Métricas de conversaciones y confianza'],
        en: ['Chat that answers live, word by word', 'Knowledge base the business can edit', 'Lead capture with status per customer', 'Conversation and confidence metrics'],
      },
      tags: { es: ['Inteligencia artificial', 'Chat 24/7', 'Clientes', 'Métricas'], en: ['Artificial intelligence', '24/7 chat', 'Leads', 'Metrics'] },
      shots: [
        ['01-chat', 'Conversación con el asistente', 'Conversation with the assistant'],
        ['02-conocimiento', 'Lo que sabe el asistente', 'What the assistant knows'],
        ['03-clientes', 'Clientes y chats', 'Customers and chats'],
        ['04-metricas', 'Métricas de atención', 'Service metrics'],
      ],
    },
    {
      slug: 'bordacotiza', dir: '06-bordados-confeccion',
      name: { es: 'BordaCotiza — Bordados', en: 'BordaCotiza — Embroidery' },
      tagline: { es: 'Sube el logo y obtén colores, puntadas y precio al instante.', en: 'Upload the logo and get colors, stitches and price instantly.' },
      description: {
        es: 'Cotizador para talleres de bordado y confección: analiza el logo del cliente, calcula colores y puntadas, y da el precio según prenda, ubicación y cantidad. Muestra una vista previa del logo bordándose sobre la prenda y deja la cotización lista para enviar.',
        en: 'Quoting tool for embroidery and garment workshops: analyzes the customer’s logo, estimates colors and stitches, and prices it by garment, placement and quantity. It previews the logo being stitched onto the garment and leaves the quote ready to send.',
      },
      features: {
        es: ['Análisis automático del logo', 'Vista previa del bordado sobre la prenda', 'Precio por cantidad y ubicación al instante', 'Historial de cotizaciones y tarifas editables'],
        en: ['Automatic logo analysis', 'Embroidery preview on the garment', 'Instant pricing by quantity and placement', 'Quote history and editable rates'],
      },
      tags: { es: ['Cotizador', 'Análisis de logo', 'Vista previa', 'Tarifas'], en: ['Quoting', 'Logo analysis', 'Live preview', 'Rates'] },
      shots: [
        ['01-cotizacion', 'Cotización con vista previa del bordado', 'Quote with embroidery preview'],
        ['02-cotizaciones', 'Historial de cotizaciones', 'Quote history'],
        ['03-tarifas', 'Tarifas del taller', 'Workshop rates'],
      ],
    },
    {
      slug: 'farmacontrol', dir: '07-farmacias',
      name: { es: 'FarmaControl — Farmacias', en: 'FarmaControl — Pharmacies' },
      tagline: { es: 'Que no se venza ni un medicamento en el estante.', en: 'Not a single medicine expires on the shelf.' },
      description: {
        es: 'Sistema para farmacias que controla cada lote: avisa lo que está por vencer, la venta rápida saca primero lo que vence antes y el inventario muestra el estado de todos los lotes con indicadores de salud.',
        en: 'Pharmacy system that tracks every batch: it warns about what is about to expire, quick sale picks the earliest-expiring batch first and the inventory shows the health of every batch at a glance.',
      },
      features: {
        es: ['Indicadores de salud del inventario', 'Alertas de vencimiento por lote', 'Venta rápida que descuenta el lote correcto', 'Inventario con lotes y existencias'],
        en: ['Inventory health indicators', 'Expiry alerts per batch', 'Quick sale that deducts the right batch', 'Inventory with batches and stock'],
      },
      tags: { es: ['Vencimientos', 'Lotes', 'Venta rápida', 'Inventario'], en: ['Expirations', 'Batches', 'Quick sale', 'Inventory'] },
      shots: [
        ['01-resumen', 'Resumen y salud del inventario', 'Summary and inventory health'],
        ['02-vencimientos', 'Lotes por vencer', 'Batches about to expire'],
        ['03-venta-rapida', 'Venta rápida', 'Quick sale'],
        ['04-inventario', 'Inventario por lotes', 'Inventory by batch'],
      ],
    },
    {
      slug: 'ferrestock', dir: '08-ferreterias-repuestos',
      name: { es: 'FerreStock — Ferreterías', en: 'FerreStock — Hardware stores' },
      tagline: { es: 'Encuentra cualquier producto en un segundo y sabe en qué estante está.', en: 'Find any product in a second and know which shelf it is on.' },
      description: {
        es: 'Sistema para ferreterías y casas de repuestos: búsqueda instantánea por nombre, medida o como lo pide el cliente, con un mapa 3D del almacén que marca el estante. Maneja precio por mayor y menor, productos por reponer y el cierre de caja del día.',
        en: 'System for hardware and spare-parts stores: instant search by name, size or however the customer asks, with a 3D warehouse map that marks the shelf. It handles wholesale and retail prices, items to restock and the daily cash close.',
      },
      features: {
        es: ['Búsqueda instantánea que entiende cómo piden los clientes', 'Mapa 3D del almacén con el estante marcado', 'Precio por mayor y por menor', 'Lista de reposición y cierre de caja'],
        en: ['Instant search that understands how customers ask', '3D warehouse map with the shelf marked', 'Wholesale and retail prices', 'Restock list and cash close'],
      },
      tags: { es: ['Búsqueda rápida', 'Mapa 3D', 'Precio por mayor', 'Caja'], en: ['Fast search', '3D map', 'Wholesale price', 'Cash register'] },
      shots: [
        ['01-busqueda-mapa', 'Búsqueda y mapa 3D del almacén', 'Search and 3D warehouse map'],
        ['02-venta', 'Venta actual', 'Current sale'],
        ['03-por-reponer', 'Productos por reponer', 'Items to restock'],
        ['04-caja', 'Caja y cierre del día', 'Cash register and daily close'],
      ],
    },
    {
      slug: 'tallerpro', dir: '09-talleres-mecanicos',
      name: { es: 'TallerPro — Talleres mecánicos', en: 'TallerPro — Auto repair shops' },
      tagline: { es: 'Cada vehículo, su orden de trabajo y su historial por placa.', en: 'Every vehicle, its work order and its history by plate.' },
      description: {
        es: 'Sistema para talleres mecánicos: tablero de vehículos por etapa, órdenes de trabajo con repuestos y mano de obra, y el historial de cada auto por placa con un escáner que marca las zonas reparadas. Avisa al cliente cuando su vehículo está listo.',
        en: 'System for auto repair shops: vehicle board by stage, work orders with parts and labor, and each car’s history by plate with a scanner that marks repaired areas. It notifies the customer when the vehicle is ready.',
      },
      features: {
        es: ['Tablero de vehículos por etapa', 'Escáner del vehículo con zonas atendidas', 'Órdenes con repuestos, mano de obra y cobro', 'Aviso al cliente cuando está listo'],
        en: ['Vehicle board by stage', 'Vehicle scanner with serviced areas', 'Work orders with parts, labor and billing', 'Customer notice when it is ready'],
      },
      tags: { es: ['Órdenes de trabajo', 'Historial por placa', 'Escáner', 'Cobros'], en: ['Work orders', 'History by plate', 'Scanner', 'Billing'] },
      shots: [
        ['01-tablero', 'Vehículos en el taller por etapa', 'Vehicles in the shop by stage'],
        ['02-escaner-vehiculo', 'Historial por placa con escáner', 'History by plate with scanner'],
        ['03-ordenes-cobros', 'Órdenes y cobros', 'Orders and billing'],
        ['04-resumen', 'Resumen del taller', 'Shop summary'],
      ],
    },
    {
      slug: 'gymaccess', dir: '10-gimnasios',
      name: { es: 'GymAccess — Gimnasios', en: 'GymAccess — Gyms' },
      tagline: { es: 'Ingreso con QR y membresías bajo control.', en: 'QR check-in and memberships under control.' },
      description: {
        es: 'Sistema para gimnasios: el socio ingresa con QR o código y la recepción ve al instante si su membresía está vigente. Avisa de membresías por vencer, registra renovaciones y pagos, y muestra la asistencia por hora.',
        en: 'System for gyms: members check in with a QR or code and the front desk instantly sees whether the membership is active. It flags memberships about to expire, records renewals and payments, and shows attendance by hour.',
      },
      features: {
        es: ['Control de acceso con QR y respuesta animada', 'Alertas de membresías por vencer', 'Planes, renovaciones y pagos', 'Asistencia y personas entrenando ahora'],
        en: ['QR access control with animated response', 'Expiring membership alerts', 'Plans, renewals and payments', 'Attendance and people training now'],
      },
      tags: { es: ['Acceso QR', 'Membresías', 'Pagos', 'Asistencia'], en: ['QR access', 'Memberships', 'Payments', 'Attendance'] },
      shots: [
        ['01-acceso', 'Recepción: control de acceso', 'Front desk: access control'],
        ['02-socios', 'Socios', 'Members'],
        ['03-planes-pagos', 'Planes y pagos', 'Plans and payments'],
        ['04-resumen', 'Resumen del gimnasio', 'Gym summary'],
      ],
    },
    {
      slug: 'dentagenda', dir: '11-consultorios-dentistas',
      name: { es: 'DentAgenda — Consultorios', en: 'DentAgenda — Dental clinics' },
      tagline: { es: 'Agenda, historia clínica y recordatorios que bajan las faltas.', en: 'Schedule, clinical records and reminders that cut no-shows.' },
      description: {
        es: 'Sistema para consultorios dentales y médicos: agenda por profesional, historia clínica con odontograma interactivo, recordatorios de citas por WhatsApp y control de pagos y saldos de cada paciente.',
        en: 'System for dental and medical practices: schedule per practitioner, clinical records with an interactive dental chart, appointment reminders via WhatsApp and payment and balance tracking per patient.',
      },
      features: {
        es: ['Agenda del día por profesional', 'Historia clínica con odontograma interactivo', 'Recordatorios de citas por WhatsApp', 'Pagos y saldos por paciente'],
        en: ['Daily schedule per practitioner', 'Clinical records with interactive dental chart', 'Appointment reminders via WhatsApp', 'Payments and balances per patient'],
      },
      tags: { es: ['Agenda', 'Odontograma', 'Recordatorios', 'Pagos'], en: ['Scheduling', 'Dental chart', 'Reminders', 'Payments'] },
      shots: [
        ['01-agenda', 'Agenda del día', 'Daily schedule'],
        ['02-historia-clinica', 'Pacientes e historia clínica', 'Patients and clinical records'],
        ['03-recordatorios', 'Recordatorios de citas', 'Appointment reminders'],
        ['04-pagos', 'Pagos y saldos', 'Payments and balances'],
      ],
    },
    {
      slug: 'preventago', dir: '12-distribuidoras',
      name: { es: 'PreventaGo — Distribuidoras', en: 'PreventaGo — Distributors' },
      tagline: { es: 'Tus vendedores toman pedidos en ruta y llegan al instante a la oficina.', en: 'Your sales reps take orders on the road and they reach the office instantly.' },
      description: {
        es: 'Sistema de preventa para distribuidoras: el vendedor toma pedidos desde el celular en cada tienda, incluso sin señal, y la oficina los recibe en vivo. Muestra la ruta del vendedor en el mapa, las cuentas por cobrar y reportes por vendedor y producto.',
        en: 'Pre-sales system for distributors: reps take orders on their phone at each store, even without signal, and the office receives them live. It shows the rep’s route on a map, accounts receivable and reports by rep and product.',
      },
      features: {
        es: ['App del vendedor que funciona sin señal', 'Pedidos en vivo en la oficina', 'Mapa de la ruta con el camión en movimiento', 'Cuentas por cobrar y reportes'],
        en: ['Sales rep app that works offline', 'Live orders at the office', 'Route map with the moving truck', 'Accounts receivable and reports'],
      },
      tags: { es: ['Preventa', 'Sin señal', 'Ruta en vivo', 'Por cobrar'], en: ['Pre-sales', 'Offline', 'Live route', 'Receivables'] },
      shots: [
        ['01-ruta-en-vivo', 'App del vendedor y ruta en vivo', 'Sales rep app and live route'],
        ['02-pedidos', 'Pedidos recibidos', 'Incoming orders'],
        ['03-por-cobrar', 'Cuentas por cobrar', 'Accounts receivable'],
        ['04-reportes', 'Vendedores y productos', 'Reps and products'],
      ],
    },
    {
      slug: 'studiobook', dir: '13-salones-barberias',
      name: { es: 'StudioBook — Salones y barberías', en: 'StudioBook — Salons and barbershops' },
      tagline: { es: 'Tus clientes reservan solos y tú controlas caja y comisiones.', en: 'Clients book on their own while you control sales and commissions.' },
      description: {
        es: 'Sistema para salones de belleza y barberías: los clientes reservan desde el celular y la cita aparece sola en la agenda del estilista. Lleva la caja del día, calcula las comisiones de cada estilista y guarda las preferencias de cada cliente.',
        en: 'System for beauty salons and barbershops: clients book from their phone and the appointment lands in the stylist’s schedule automatically. It runs the daily register, calculates each stylist’s commission and keeps every client’s preferences.',
      },
      features: {
        es: ['Reservas online con ticket de cita', 'Agenda por estilista que se llena sola', 'Caja del día y comisiones automáticas', 'Clientes con sus preferencias'],
        en: ['Online bookings with an appointment ticket', 'Stylist schedule that fills itself', 'Daily register and automatic commissions', 'Clients with their preferences'],
      },
      tags: { es: ['Reservas online', 'Agenda', 'Comisiones', 'Clientes'], en: ['Online booking', 'Scheduling', 'Commissions', 'Clients'] },
      shots: [
        ['01-reserva-online', 'Reserva online y agenda en vivo', 'Online booking and live schedule'],
        ['02-agenda', 'Agenda por estilista', 'Schedule per stylist'],
        ['03-caja', 'Caja del día', 'Daily register'],
        ['04-comisiones', 'Comisiones por estilista', 'Commissions per stylist'],
      ],
    },
  ].map(({ dir, shots: items, ...p }) => ({
    category: 'rubros', featured: false, year: 2026, stack: [], hideCode: true,
    links: { github: null, demo: `/demos/${dir}/` },
    ...p,
    shots: shots(p.slug, items),
  })),
  // ------------------------------------------------------------------ 1
  {
    slug: 'snowy-ventas',
    category: 'business',
    featured: true,
    year: 2026,
    name: { es: 'Snowy Ventas — POS SaaS', en: 'Snowy Ventas — POS SaaS' },
    tagline: {
      es: 'Punto de venta, inventario y contabilidad en una sola plataforma.',
      en: 'Point of sale, inventory and accounting in a single platform.',
    },
    description: {
      es: 'Sistema SaaS completo para negocios: ventas en mostrador y por pedido, cotizador, control de stock con historial de reposición, contabilidad con ingresos vs. egresos, auditoría y reportes PDF. Seguridad con JWT, roles (admin, empleado, cliente), CAPTCHA propio y registro de accesos con IP y navegador.',
      en: 'Complete SaaS for businesses: counter and order-based sales, quoting, stock control with restock history, accounting with income vs. expenses, auditing and PDF reports. Secured with JWT, roles (admin, employee, client), a custom CAPTCHA and access logs with IP and browser.',
    },
    features: {
      es: ['Venta directa con validación de stock en tiempo real', 'Dashboard financiero con gráficos (Recharts)', 'Exportación de reportes a PDF (jsPDF)', 'Roles, JWT, bcrypt y logs de acceso', 'Tema claro/oscuro y diseño 100% responsive'],
      en: ['Direct sales with real-time stock validation', 'Financial dashboard with charts (Recharts)', 'PDF report export (jsPDF)', 'Roles, JWT, bcrypt and access logs', 'Light/dark theme and fully responsive design'],
    },
    stack: ['React', 'Vite', 'Node.js', 'Express', 'MySQL', 'JWT', 'Recharts', 'jsPDF'],
    links: { github: `${GH}/snowy_ventas`, demo: 'https://snowy-ventas.netlify.app/' },
    shots: shots('snowy-ventas', [
      ['01-dashboard', 'Dashboard con balance global y accesos rápidos', 'Dashboard with global balance and shortcuts'],
      ['02-venta-directa', 'Venta directa en mostrador', 'Counter sale'],
      ['03-productos', 'Catálogo de productos e inventario', 'Product catalog and inventory'],
      ['04-contabilidad', 'Contabilidad: ingresos vs. egresos', 'Accounting: income vs. expenses'],
      ['05-pedidos', 'Bandeja de pedidos por estado', 'Orders inbox by status'],
      ['06-auditoria', 'Auditoría de movimientos', 'Movement auditing'],
      ['07-logs', 'Logs de acceso con IP y navegador', 'Access logs with IP and browser'],
      ['00-login', 'Login con CAPTCHA propio', 'Login with custom CAPTCHA'],
    ]),
  },
  // ------------------------------------------------------------------ 2
  {
    slug: 'zequitex-ecommerce',
    category: 'web',
    featured: true,
    year: 2025,
    name: { es: 'Zequitex — Tienda online', en: 'Zequitex — Online store' },
    tagline: {
      es: 'E-commerce para una empresa textil boliviana con panel administrativo.',
      en: 'E-commerce for a Bolivian textile company with an admin panel.',
    },
    description: {
      es: 'Tienda online con catálogo filtrable, detalle de producto, carrito persistente con descuentos por volumen, checkout por departamento y método de pago, página de servicios de personalización y panel administrativo con inventario y alertas de stock. Backend en NestJS + Prisma sobre MySQL y autenticación JWT.',
      en: 'Online store with a filterable catalog, product detail, persistent cart with volume discounts, checkout by region and payment method, a customization services page and an admin panel with inventory and stock alerts. NestJS + Prisma backend on MySQL with JWT auth.',
    },
    features: {
      es: ['Catálogo con filtros, búsqueda y orden por precio', 'Carrito persistente (Zustand) y descuentos por volumen', 'Panel admin: valor de inventario, stock por categoría', 'API REST tipada con NestJS + Prisma', 'Server Components de Next.js para SEO'],
      en: ['Catalog with filters, search and price sorting', 'Persistent cart (Zustand) and volume discounts', 'Admin panel: inventory value, stock per category', 'Typed REST API with NestJS + Prisma', 'Next.js Server Components for SEO'],
    },
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Zustand', 'NestJS', 'Prisma', 'MySQL', 'JWT'],
    links: { github: null },
    private: true,
    shots: shots('zequitex-ecommerce', [
      ['01-home', 'Home con hero, beneficios y categorías', 'Home with hero, benefits and categories'],
      ['03-catalogo', 'Catálogo completo', 'Full catalog'],
      ['04-catalogo-filtro', 'Filtro por categoría', 'Category filter'],
      ['05-detalle', 'Detalle de producto', 'Product detail'],
      ['06-carrito', 'Carrito y checkout', 'Cart and checkout'],
      ['07-servicios', 'Servicios de personalización', 'Customization services'],
      ['08-admin-login', 'Acceso administrativo', 'Admin login'],
      ['09-admin-dashboard', 'Panel de inventario', 'Inventory dashboard'],
    ]),
  },
  // ------------------------------------------------------------------ 3
  {
    slug: 'radioguard',
    category: 'ai',
    featured: true,
    year: 2026,
    name: { es: 'RadioGuard — Dosimetría con IA', en: 'RadioGuard — AI dosimetry' },
    tagline: {
      es: 'Visión artificial + física nuclear para conservar alimentos (Hackatom).',
      en: 'Computer vision + nuclear physics to preserve food (Hackatom).',
    },
    description: {
      es: 'Sistema que analiza 4 fotos de una papa o manzana, clasifica su nivel de daño con un modelo TensorFlow propio, reconstruye un gemelo digital 3D y calcula la dosis de irradiación exacta (Beer-Lambert), la vida útil ganada y el impacto financiero para la planta. Backend FastAPI con WebSockets y dashboard en React + Three.js.',
      en: 'System that analyzes 4 photos of a potato or apple, classifies its damage level with a custom TensorFlow model, rebuilds a 3D digital twin and computes the exact irradiation dose (Beer-Lambert), the extra shelf life and the financial impact for the plant. FastAPI backend with WebSockets and a React + Three.js dashboard.',
    },
    features: {
      es: ['Modelo CNN propio (TensorFlow/Keras) para 6 niveles de daño', 'Segmentación GrabCut y textura 360° con OpenCV', 'Gemelo digital 3D en Three.js', 'Motor de dosimetría, vida útil y simulador B2B', 'Actualización en vivo por WebSockets'],
      en: ['Custom CNN (TensorFlow/Keras) for 6 damage levels', 'GrabCut segmentation and 360° texture with OpenCV', '3D digital twin in Three.js', 'Dosimetry, shelf-life engine and B2B simulator', 'Live updates over WebSockets'],
    },
    stack: ['Python', 'TensorFlow', 'OpenCV', 'FastAPI', 'WebSockets', 'React', 'TypeScript', 'Three.js'],
    links: { github: `${GH}/proyecto-ganaderia` },
    shots: shots('radioguard', [
      ['01-dashboard', 'Escáner 3D y análisis geométrico', '3D scanner and geometric analysis'],
      ['03-carga', 'Carga de 4 vistas 360° del fruto', 'Uploading 4 360° views of the fruit'],
      ['05-dosimetria', 'Atenuación vs. profundidad y dosis', 'Attenuation vs. depth and dose'],
      ['06-comparativa', 'Comparativa antes/después y defectos', 'Before/after comparison and defects'],
      ['07-historial', 'Historial de lotes', 'Batch history'],
      ['02-panel', 'Panel de carga manual o por cámara', 'Manual or camera upload panel'],
    ]),
  },
  // ------------------------------------------------------------------ 4
  {
    slug: 'cotizador-zequitex',
    category: 'business',
    featured: true,
    year: 2026,
    name: { es: 'Cotizador de bordados con IA', en: 'AI embroidery quoting tool' },
    tagline: {
      es: 'Sube un logo y obtén puntadas, colores y precio en segundos.',
      en: 'Upload a logo and get stitches, colors and price in seconds.',
    },
    description: {
      es: 'Herramienta interna para Zequitex SRL: procesa la imagen del diseño (quita el fondo, detecta colores con clustering y estima puntadas), calcula el costo real con materiales, hilos y descuentos por cantidad, y genera un ticket para compartir por WhatsApp. Incluye modo foto con cámara, modo "tanteo" guiado, gestión de clientes, órdenes de trabajo, historial de precios y personal. Base de datos heterogénea MySQL + PostgreSQL.',
      en: 'Internal tool for Zequitex SRL: processes the design image (background removal, color detection with clustering and stitch estimation), computes the real cost with materials, threads and quantity discounts, and generates a shareable ticket for WhatsApp. Includes camera mode, a guided estimation mode, clients, work orders, price history and staff. Heterogeneous MySQL + PostgreSQL database.',
    },
    features: {
      es: ['Procesamiento de imagen con rembg + scikit-learn', 'Costeo automático por puntadas, colores y medidas', 'Ticket compartible generado con html2canvas', 'Órdenes de trabajo con estados y fechas', 'BD distribuida MySQL + PostgreSQL'],
      en: ['Image processing with rembg + scikit-learn', 'Automatic costing by stitches, colors and size', 'Shareable ticket generated with html2canvas', 'Work orders with statuses and dates', 'Distributed MySQL + PostgreSQL database'],
    },
    stack: ['React', 'TypeScript', 'Sass', 'Python', 'Flask', 'SQLAlchemy', 'MySQL', 'PostgreSQL', 'Cloudinary'],
    links: { github: `${GH}/costos_with_zequitexsrl` },
    shots: shots('cotizador-zequitex', [
      ['02-diseno-cargado', 'Carga del diseño a bordar', 'Design upload'],
      ['03-resultado', 'Resultado: puntadas, colores y medidas', 'Result: stitches, colors and size'],
      ['03b-costos', 'Estructura de costos unitaria', 'Unit cost breakdown'],
      ['04-tanteo', 'Modo tanteo guiado', 'Guided estimation mode'],
      ['06-config-precios', 'Panel de precios vigentes', 'Current prices panel'],
      ['07-clientes', 'Gestión de clientes', 'Client management'],
      ['08-ordenes', 'Órdenes de trabajo', 'Work orders'],
      ['09-historial', 'Historial de configuraciones', 'Settings history'],
      ['10-personal', 'Personal y roles', 'Staff and roles'],
    ]),
  },
  // ------------------------------------------------------------------ 5
  {
    slug: 'gestion-universitaria',
    category: 'business',
    featured: true,
    year: 2025,
    name: { es: 'Sistema Académico Universitario', en: 'University Academic System' },
    tagline: {
      es: 'Inscripciones, notas y gestiones para +480 usuarios con 4 roles.',
      en: 'Enrollment, grades and terms for 480+ users with 4 roles.',
    },
    description: {
      es: 'Plataforma académica con roles de Administrador, Director de carrera, Docente y Estudiante. Maneja oferta académica por mención y semestre, inscripción con prerrequisitos, planillas de notas ponderadas, reportes con gráficos y exportación a PDF, y apertura/cierre de gestión. La seguridad se aplica también en la base de datos: cada rol se conecta con su propio usuario MySQL con permisos mínimos.',
      en: 'Academic platform with Admin, Program Director, Teacher and Student roles. Handles course offering by track and semester, enrollment with prerequisites, weighted grade sheets, reports with charts and PDF export, and term opening/closing. Security is enforced in the database too: each role connects with its own least-privilege MySQL user.',
    },
    features: {
      es: ['Malla curricular con prerrequisitos', 'Planillas de notas por paralelo y docente', 'Reportes e indicadores exportables a PDF', 'Usuarios MySQL por rol y auditoría (+1.300 registros)', 'Cierre de gestión con promoción automática'],
      en: ['Curriculum with prerequisites', 'Grade sheets per class and teacher', 'Reports and KPIs exportable to PDF', 'Per-role MySQL users and auditing (1,300+ records)', 'Term closing with automatic promotion'],
    },
    stack: ['React', 'Node.js', 'Express', 'Sequelize', 'MySQL', 'JWT', 'Recharts', 'jsPDF'],
    links: { github: `${GH}/gestion-universitaria` },
    shots: shots('gestion-universitaria', [
      ['01-dashboard', 'Panel de administración general', 'General admin panel'],
      ['02-usuarios', 'Gestión de usuarios y roles', 'Users and roles'],
      ['03-oferta', 'Oferta académica y malla curricular', 'Course offering and curriculum'],
      ['04-inscripcion', 'Ventanilla de inscripción', 'Enrollment desk'],
      ['05-notas', 'Notas y ponderaciones', 'Grades and weighting'],
      ['06-reportes', 'Reportes e indicadores', 'Reports and KPIs'],
      ['07-cierre', 'Apertura y cierre de gestión', 'Term opening and closing'],
      ['00-login', 'Login con usuarios de prueba', 'Login with demo users'],
    ]),
  },
  // ------------------------------------------------------------------ 6
  {
    slug: 'dental-crm',
    category: 'business',
    featured: false,
    year: 2025,
    name: { es: 'DentalSys — CRM odontológico', en: 'DentalSys — Dental CRM' },
    tagline: {
      es: 'Pacientes, citas, finanzas e inventario de un consultorio.',
      en: 'Patients, appointments, finances and inventory for a clinic.',
    },
    description: {
      es: 'CRM para consultorios dentales: ficha de pacientes con historial clínico, agenda de citas con estados, registro de pagos y gastos con gráfico mensual de ingresos, e inventario de insumos con alertas de stock mínimo y movimientos que generan el gasto automáticamente.',
      en: 'CRM for dental clinics: patient records with clinical history, appointment schedule with statuses, payments and expenses with a monthly income chart, and supplies inventory with minimum-stock alerts and movements that automatically log the expense.',
    },
    features: {
      es: ['KPIs del día: pacientes, citas, ingresos y ganancia neta', 'Agenda con estados pendiente/completada/cancelada', 'Inventario con alertas de stock bajo', 'Navegación inferior optimizada para móvil'],
      en: ['Daily KPIs: patients, appointments, income and net profit', 'Schedule with pending/completed/cancelled statuses', 'Inventory with low-stock alerts', 'Mobile-optimized bottom navigation'],
    },
    stack: ['React', 'Sass', 'Recharts', 'Node.js', 'Express', 'MySQL'],
    links: { github: null },
    private: true,
    shots: shots('dental-crm', [
      ['01-dashboard', 'Panel de control con KPIs', 'Control panel with KPIs'],
      ['02-pacientes', 'Gestión de pacientes', 'Patient management'],
      ['03-citas', 'Agenda de citas', 'Appointment schedule'],
      ['04-finanzas', 'Finanzas y pagos', 'Finances and payments'],
      ['05-inventario', 'Control de inventario', 'Inventory control'],
    ]),
  },
  // ------------------------------------------------------------------ 7
  {
    slug: 'yachay-ai',
    category: 'mobile',
    featured: true,
    year: 2026,
    name: { es: 'Yachay AI — Tutor para niños', en: 'Yachay AI — Kids tutor' },
    tagline: {
      es: 'App educativa con IA generativa para niños bolivianos, incluye aymara.',
      en: 'Generative-AI learning app for Bolivian kids, including Aymara.',
    },
    description: {
      es: 'App multiplataforma (Android, iOS y Web) donde cada niño elige un compañero andino y aprende Matemáticas, Ciencias y Aymara con un tutor que genera lecciones a medida con Gemini, reconocimiento y síntesis de voz para practicar pronunciación, puntos, logros y progreso guardado en la nube.',
      en: 'Cross-platform app (Android, iOS and Web) where each kid picks an Andean companion and learns Math, Science and Aymara with a tutor that generates tailored lessons with Gemini, speech recognition and text-to-speech to practice pronunciation, points, achievements and cloud-saved progress.',
    },
    features: {
      es: ['Lecciones generadas con IA (Gemini API)', 'Práctica de pronunciación aymara con voz', 'Gamificación: estrellas, logros y avatares', 'Progreso sincronizado con Firestore'],
      en: ['AI-generated lessons (Gemini API)', 'Aymara pronunciation practice with voice', 'Gamification: stars, achievements and avatars', 'Progress synced with Firestore'],
    },
    stack: ['Flutter', 'Dart', 'Gemini API', 'Firebase', 'Python', 'TTS / STT'],
    links: { github: `${GH}/yachay_ai` },
    shots: shots('yachay-ai', [
      ['01-splash', 'Pantalla de bienvenida', 'Welcome screen', { desktop: false }],
      ['02-login', 'Ingreso al aula', 'Classroom login', { desktop: false }],
      ['03-avatar', 'Elección de compañero andino', 'Andean companion picker', { desktop: false }],
      ['04-materias', 'Mapa de materias', 'Subjects map', { desktop: false }],
      ['06-aymara', 'Práctica de pronunciación aymara', 'Aymara pronunciation practice', { desktop: false }],
      ['05-tutor-ia', 'El tutor IA prepara la lección', 'The AI tutor prepares the lesson', { desktop: false }],
    ]),
  },
  // ------------------------------------------------------------------ 8
  {
    slug: 'ares-twin',
    category: '3d',
    featured: true,
    year: 2026,
    name: { es: 'ARES-TWIN — EVA en Marte (NASA)', en: 'ARES-TWIN — Mars EVA (NASA)' },
    tagline: {
      es: 'Gemelo digital VR para planificar caminatas de astronautas en Marte.',
      en: 'VR digital twin to plan astronaut walks on Mars.',
    },
    description: {
      es: 'Proyecto en equipo para NASA Space Apps. Planifica qué sitios científicos visita un astronauta en el cráter Gale y en qué orden, usando el oxígeno como costo, y replanifica ante eventos en vivo. Usa datos reales de la NASA (topografía USGS, imagen HiRISE, espectros CRISM). Mi parte: la simulación 3D y la experiencia VR — vista de espectador en laptop y casco VR con giroscopio desde el celular, sincronizados por red local.',
      en: 'Team project for NASA Space Apps. Plans which science sites an astronaut visits in Gale crater and in which order, using oxygen as cost, and re-plans on live events. Uses real NASA data (USGS topography, HiRISE imagery, CRISM spectra). My part: the 3D simulation and VR experience — spectator view on laptop and gyroscope VR headset on the phone, synced over the local network.',
    },
    features: {
      es: ['Terreno marciano 3D a partir de datos reales', 'Modo casco VR con giroscopio (Cardboard)', 'Ruta A* dinámica, dron y mochila', 'Sincronización en tiempo real con Socket.io'],
      en: ['3D Martian terrain from real data', 'Gyroscope VR headset mode (Cardboard)', 'Dynamic A* route, drone and backpack', 'Real-time sync with Socket.io'],
    },
    stack: ['React', 'TypeScript', 'Three.js', 'React Three Fiber', 'Socket.io', 'Python', 'FastAPI'],
    links: { github: 'https://github.com/BMold/walkingsimulator' },
    team: true,
    shots: shots('ares-twin', [
      ['02-espectador', 'Vista del astronauta sobre Marte', 'Astronaut view on Mars'],
      ['03-mision', 'Misión completa sobre imagen HiRISE', 'Full mission on HiRISE imagery'],
      ['01-roles', 'Selección de rol: laptop o casco VR', 'Role selection: laptop or VR headset'],
    ]),
  },
  // ------------------------------------------------------------------ 10
  {
    slug: 'ajedrez-3d',
    category: '3d',
    featured: true,
    year: 2026,
    name: { es: 'Ajedrez 3D multijugador', en: 'Multiplayer 3D Chess' },
    tagline: {
      es: 'Ajedrez en 3D online en tiempo real, contra la IA o en local.',
      en: 'Real-time online 3D chess, against AI or local.',
    },
    description: {
      es: 'Ajedrez completo con motor de reglas propio (enroque, captura al paso, coronación, jaque mate y tablas), tablero 3D, salas online con reloj y reconexión vía Socket.io, cuentas con Supabase y rival con IA a través de un modelo de lenguaje. Incluye modo invitado para jugar 1 vs 1 sin registrarse. Desplegado con Docker en Hugging Face Spaces.',
      en: 'Full chess with its own rules engine (castling, en passant, promotion, checkmate and draws), 3D board, online rooms with clock and reconnection via Socket.io, Supabase accounts and an AI opponent powered by a language model. Includes guest mode to play 1v1 without signing up. Deployed with Docker on Hugging Face Spaces.',
    },
    features: {
      es: ['Motor de reglas de ajedrez completo', 'Partidas online con reloj y reconexión', 'Rival IA configurable', 'Modo invitado local'],
      en: ['Complete chess rules engine', 'Online games with clock and reconnection', 'Configurable AI opponent', 'Local guest mode'],
    },
    stack: ['React', 'TypeScript', 'Three.js', 'Socket.io', 'Express', 'Supabase', 'Docker'],
    links: { github: `${GH}/ajedrez-3d`, demo: 'https://huggingface.co/spaces/LuisFuturo01/chess' },
    shots: shots('ajedrez-3d', [
      ['04-partida', 'Partida en curso en el tablero 3D', 'Game in progress on the 3D board'],
      ['03-jugadas-validas', 'Pieza seleccionada con sus jugadas válidas', 'Selected piece with its valid moves'],
      ['05-jaque-mate', 'Jaque mate detectado por el motor de reglas', 'Checkmate detected by the rules engine'],
      ['07-tema-espacial', 'Tema espacial', 'Space theme'],
      ['08-tema-digital', 'Tema digital / cyber', 'Digital / cyber theme'],
      ['09-tema-medieval', 'Tema medieval de piedra', 'Medieval stone theme'],
      ['06-ajustes-visuales', 'Ajustes visuales personales', 'Personal visual settings'],
      ['02-tablero', 'Tablero inicial con reloj', 'Initial board with clock'],
      ['01-login', 'Login o modo invitado', 'Login or guest mode'],
    ]),
  },
  // ------------------------------------------------------------------ 11
  {
    slug: 'luchopolis',
    primary: 'android', // vista que se muestra primero (app corriendo)
    category: '3d',
    featured: false,
    year: 2026,
    name: { es: 'Luchópolis — Juego de mesa 3D', en: 'Luchópolis — 3D board game' },
    tagline: {
      es: 'Juego de propiedades ambientado en La Paz y El Alto, para Windows y Android.',
      en: 'Property-trading game set in La Paz and El Alto, for Windows and Android.',
    },
    description: {
      es: 'Juego de mesa de compra y venta de propiedades con barrios reales de La Paz y El Alto, desarrollado en Godot. Tablero 3D o 2D, de 2 a 6 jugadores, rivales con IA, subastas, negociaciones y modo online. Incluye su landing page de descarga optimizada para SEO.',
      en: 'Property-trading board game featuring real neighborhoods of La Paz and El Alto, built with Godot. 3D or 2D board, 2 to 6 players, AI rivals, auctions, trades and online mode. Includes its SEO-optimized download landing page.',
    },
    features: {
      es: ['Tablero 3D/2D con 40 casillas temáticas', 'Rivales con IA y subastas', 'Builds para Windows (64/32 bits) y Android', 'Landing con SEO, sitemap y Open Graph'],
      en: ['3D/2D board with 40 themed spaces', 'AI rivals and auctions', 'Builds for Windows (64/32-bit) and Android', 'Landing with SEO, sitemap and Open Graph'],
    },
    stack: ['Godot', 'GDScript', 'Blender', 'HTML', 'CSS', 'JavaScript'],
    links: { github: `${GH}/monopoly-godot` },
    shots: shots('luchopolis', [
      ['a04-tablero-3d', 'Partida contra la IA en el tablero 3D (Android)', 'Game vs AI on the 3D board (Android)', { android: true }],
      ['a05-propiedad', 'Tarjeta de propiedad: comprar o subastar', 'Property card: buy or auction', { android: true }],
      ['a08-registro', 'Registro de jugadas de los rivales IA', 'Move log of the AI rivals', { android: true }],
      ['a06-vista-2d', 'Vista 2D del tablero', '2D board view', { android: true }],
      ['a02-modos', 'Modos: Bluetooth, contra IA, pasar y jugar, WiFi', 'Modes: Bluetooth, vs AI, pass & play, WiFi', { android: true }],
      ['a03-rivales-ia', 'Rivales IA con 3 niveles de dificultad', 'AI rivals with 3 difficulty levels', { android: true }],
      ['a07-mis-propiedades', 'Gestión de propiedades y casas', 'Property and house management', { android: true }],
      ['a01-menu', 'Menú principal', 'Main menu', { android: true }],
      ['01-hero', 'Landing del juego', 'Game landing'],
      ['03-capturas', 'Capturas del tablero 3D', '3D board screenshots'],
      ['04-descargar', 'Descarga por plataforma', 'Download by platform'],
    ]),
  },
  // ------------------------------------------------------------------ 12
  {
    slug: 'locky',
    primary: 'mobile', // vista que se muestra primero (app corriendo)
    category: 'mobile',
    featured: true,
    year: 2025,
    name: { es: 'Locky — Bóveda de contraseñas', en: 'Locky — Password vault' },
    tagline: {
      es: 'App de credenciales cifradas con AES-256 y su web de distribución.',
      en: 'AES-256 encrypted credentials app and its distribution site.',
    },
    description: {
      es: 'App móvil (Flutter) para guardar contraseñas, tarjetas y patrones cifrados con AES-256 y arquitectura de conocimiento cero, con desbloqueo biométrico, generador de contraseñas y sincronización. La landing page presenta funciones, simulador de patrones, historial de versiones, guía de instalación y descarga del APK.',
      en: 'Mobile app (Flutter) to store passwords, cards and patterns encrypted with AES-256 and a zero-knowledge architecture, with biometric unlock, password generator and sync. The landing page shows features, a pattern simulator, version history, install guide and APK download.',
    },
    features: {
      es: ['Cifrado AES-256 de conocimiento cero', 'Desbloqueo biométrico', 'Landing con versiones y descarga del APK'],
      en: ['Zero-knowledge AES-256 encryption', 'Biometric unlock', 'Landing with versions and APK download'],
    },
    stack: ['Flutter', 'Dart', 'Supabase', 'HTML', 'CSS', 'JavaScript'],
    links: { github: `${GH}/locky-sure` },
    shots: shots('locky', [
      ['c01-bloqueo-pin', 'App: desbloqueo con PIN local o huella', 'App: unlock with local PIN or fingerprint', { desktop: false }],
      ['c03-generador', 'App: generador de contraseñas seguras', 'App: strong password generator', { desktop: false }],
      ['c05-patron', 'App: guardar patrones de desbloqueo (3×3 a 6×6)', 'App: store unlock patterns (3×3 to 6×6)', { desktop: false }],
      ['c04-tarjeta', 'App: tarjetas con CVV y PIN cifrados', 'App: cards with encrypted CVV and PIN', { desktop: false }],
      ['c02-nueva-credencial', 'App: nueva credencial cifrada con AES-256', 'App: new AES-256 encrypted credential', { desktop: false }],
      ['c06-identidad', 'App: documentos de identidad', 'App: identity documents', { desktop: false }],
      ['c07-seguridad', 'App: cuenta, contraseña maestra y PIN local', 'App: account, master password and local PIN', { desktop: false }],
      ['c08-temas', 'App: 6 temas visuales', 'App: 6 visual themes', { desktop: false }],
      ['c09-sincronizacion', 'App: sincronización con la nube (Supabase)', 'App: cloud sync (Supabase)', { desktop: false }],
      ['01-hero', 'Landing: tu bóveda privada', 'Landing: your private vault'],
      ['02-caracteristicas', 'Landing: características y demo interactiva', 'Landing: features and interactive demo'],
      ['03-versiones', 'Landing: historial de versiones', 'Landing: version history'],
      ['04-instalacion', 'Landing: guía de instalación', 'Landing: install guide'],
      ['05-faq', 'Landing: preguntas frecuentes', 'Landing: FAQ'],
    ]),
  },
  // ------------------------------------------------------------------ 13
  {
    slug: 'kivva',
    primary: 'mobile', // vista que se muestra primero (app corriendo)
    category: 'mobile',
    featured: false,
    year: 2026,
    name: { es: 'Kivva — Productividad', en: 'Kivva — Productivity' },
    tagline: {
      es: 'Ecosistema de agenda, tareas y pizarra para Windows y Android.',
      en: 'Calendar, tasks and whiteboard ecosystem for Windows and Android.',
    },
    description: {
      es: 'Aplicación de productividad multiplataforma con calendario, organización de tareas y pizarra de dibujo libre, con su sitio de lanzamiento y descargas para Windows y Android.',
      en: 'Cross-platform productivity app with calendar, task organization and a free-drawing whiteboard, with its launch site and downloads for Windows and Android.',
    },
    features: {
      es: ['Calendario y tareas sincronizadas', 'Pizarra / workspace creativo', 'Descargas para Windows y Android'],
      en: ['Synced calendar and tasks', 'Whiteboard / creative workspace', 'Downloads for Windows and Android'],
    },
    stack: ['Flutter', 'Dart', 'HTML', 'CSS', 'JavaScript'],
    links: { github: `${GH}/kivva_web_publish` },
    shots: shots('kivva', [
      ['10-inicio', 'App: inicio con tareas y eventos del día', 'App: home with today\'s tasks and events', { desktop: false }],
      ['11-calendario', 'App: calendario con agenda', 'App: calendar with schedule', { desktop: false }],
      ['12-nueva-entrada', 'App: nueva tarea o evento', 'App: new task or event', { desktop: false }],
      ['13-notas', 'App: notas, documentos y pizarras compartidas', 'App: notes, documents and shared whiteboards', { desktop: false }],
      ['14-pizarra', 'App: pizarra de dibujo libre', 'App: free-drawing whiteboard', { desktop: false }],
      ['16-alarmas', 'App: alarmas y aniversarios', 'App: alarms and anniversaries', { desktop: false }],
      ['15-nueva-alarma', 'App: alarmas con tonos', 'App: alarms with tones', { desktop: false }],
      ['01-hero', 'Landing: tu ecosistema productivo', 'Landing: your productivity ecosystem'],
      ['02-scroll', 'Organización total y pizarra', 'Full organization and whiteboard'],
      ['03-galeria', 'Galería de la app', 'App gallery'],
    ]),
  },
  // ------------------------------------------------------------------ 14
  {
    slug: 'laser-admin',
    primary: 'mobile', // vista que se muestra primero (app corriendo)
    category: 'mobile',
    featured: false,
    year: 2026,
    name: { es: 'Zequitex Láser — App Android', en: 'Zequitex Laser — Android app' },
    tagline: {
      es: 'Administra trabajos de corte láser, clientes y mantenimiento de máquina.',
      en: 'Manage laser-cutting jobs, clients and machine maintenance.',
    },
    description: {
      es: 'App nativa Android (Kotlin + Jetpack Compose) 100% offline: trabajos con potencia, velocidad y tiempo de máquina, clientes con llamada y WhatsApp, dashboard de ingresos y puntualidad, horas de máquina con alertas de mantenimiento, importación/exportación CSV, respaldo automático en Google Drive y seguridad con huella o PIN. Portada animada con un láser que recorta el logo.',
      en: 'Native Android app (Kotlin + Jetpack Compose), fully offline: jobs with power, speed and machine time, clients with call and WhatsApp, income and punctuality dashboard, machine hours with maintenance alerts, CSV import/export, automatic Google Drive backup and fingerprint/PIN security. Animated splash with a laser cutting the logo.',
    },
    features: {
      es: ['SQLite con caché en memoria', 'Respaldo automático en Google Drive', 'Biometría / PIN para acciones sensibles', 'Adaptable a móvil y tablet'],
      en: ['SQLite with in-memory cache', 'Automatic Google Drive backup', 'Biometrics / PIN for sensitive actions', 'Adapts to phone and tablet'],
    },
    stack: ['Kotlin', 'Jetpack Compose', 'SQLite', 'Google Drive API', 'Gradle'],
    links: { github: null },
    private: true,
    shots: shots('laser-admin', [
      ['b01-dashboard', 'Resumen del taller: ingresos, pendientes y puntualidad', 'Shop summary: income, pending jobs and punctuality', { desktop: false }],
      ['b04-trabajos', 'Trabajos con potencia, velocidad, horas y estado', 'Jobs with power, speed, hours and status', { desktop: false }],
      ['b05-clientes', 'Clientes y mejor cliente del periodo', 'Clients and best client of the period', { desktop: false }],
      ['b02-dashboard-maquina', 'Horas de máquina y próximo mantenimiento', 'Machine hours and next maintenance', { desktop: false }],
      ['b03-dashboard-graficos', 'Puntualidad, estados e ingresos de 14 días', 'Punctuality, statuses and 14-day income', { desktop: false }],
      ['b06-ajustes', 'Ajustes: temas, tamaño de letra y seguridad con huella', 'Settings: themes, font size and fingerprint security', { desktop: false }],
      ['b00-splash', 'Portada animada', 'Animated splash', { desktop: false }],
      ['01-splash', 'Animación: el láser recorta el logo', 'Animation: the laser cuts the logo', { ext: 'gif', mobile: false }],
    ]),
  },
  // ------------------------------------------------------------------ 15
  {
    slug: 'shaffer-laws',
    category: 'web',
    featured: false,
    year: 2025,
    name: { es: 'Abogados J-R — Firma legal', en: 'Abogados J-R — Law firm' },
    tagline: {
      es: 'Sitio corporativo con Astro: servicios, equipo, blog y contacto.',
      en: 'Corporate site with Astro: services, team, blog and contact.',
    },
    description: {
      es: 'Sitio web ultrarrápido para una firma de abogados construido con Astro: páginas dinámicas por servicio, perfil de cada abogado, blog legal con artículos destacados, formulario de contacto, sitemap automático, prefetch y transiciones de vista.',
      en: 'Blazing-fast website for a law firm built with Astro: dynamic pages per service, a profile for each lawyer, a legal blog with featured articles, contact form, automatic sitemap, prefetch and view transitions.',
    },
    features: {
      es: ['Generación estática con Astro (SEO 100)', 'Rutas dinámicas por servicio, abogado y artículo', 'Sitemap y prefetch al pasar el mouse'],
      en: ['Static generation with Astro (100 SEO)', 'Dynamic routes per service, lawyer and article', 'Sitemap and hover prefetch'],
    },
    stack: ['Astro', 'TypeScript', 'Sass', 'Iconify'],
    links: { github: `${GH}/portafolioAbogados`, demo: 'https://abogados-jr.netlify.app/' },
    shots: shots('shaffer-laws', [
      ['01-inicio', 'Inicio', 'Home'],
      ['02-areas', 'Áreas de práctica', 'Practice areas'],
      ['03-equipo-home', 'Equipo de abogados', 'Legal team'],
      ['04-servicios', 'Servicios', 'Services'],
      ['06-blog', 'Blog legal', 'Legal blog'],
      ['07-contacto', 'Contacto', 'Contact'],
    ]),
  },
  // ------------------------------------------------------------------ 16
  {
    slug: 'abogados-jr',
    category: 'web',
    featured: false,
    year: 2025,
    name: { es: 'Aurea Legal & Tech', en: 'Aurea Legal & Tech' },
    tagline: {
      es: 'Landing para asociación de abogados con portafolio de casos.',
      en: 'Landing for a lawyers association with a case portfolio.',
    },
    description: {
      es: 'Sitio en React + TypeScript para una asociación de abogados: presentación, servicios por especialidad, blog, horarios y contacto, y un portafolio de casos filtrable por área. Desplegado en GitHub Pages.',
      en: 'React + TypeScript site for a lawyers association: intro, services by specialty, blog, office hours and contact, plus a case portfolio filterable by practice area. Deployed on GitHub Pages.',
    },
    features: {
      es: ['Portafolio de casos con filtros', 'SCSS modular por componente', 'Deploy automatizado a GitHub Pages'],
      en: ['Case portfolio with filters', 'Modular per-component SCSS', 'Automated deploy to GitHub Pages'],
    },
    stack: ['React', 'TypeScript', 'Sass', 'React Router', 'Vite'],
    links: { github: `${GH}/AbogadosJR` },
    shots: shots('abogados-jr', [
      ['01-hero', 'Hero de la firma', 'Firm hero'],
      ['02-nosotros', 'Experiencia y compromiso', 'Experience and commitment'],
      ['03-servicios', 'Servicios por especialidad', 'Services by specialty'],
      ['04-equipo', 'Blog y publicaciones', 'Blog and posts'],
      ['06-portafolio', 'Portafolio de casos', 'Case portfolio'],
    ]),
  },
  // ------------------------------------------------------------------ 17
  {
    slug: 'catalogo-interactivo',
    category: 'web',
    featured: false,
    year: 2026,
    name: { es: 'Snowy Store — Catálogo interactivo', en: 'Snowy Store — Interactive catalog' },
    tagline: {
      es: 'Catálogo de productos con scroll cinematográfico y pedido por WhatsApp.',
      en: 'Product catalog with cinematic scrolling and WhatsApp ordering.',
    },
    description: {
      es: 'Catálogo premium donde cada producto aparece con animaciones guiadas por el scroll (GSAP + Lenis), fichas técnicas, precio y botón directo a WhatsApp. Ideal para tiendas que venden por redes sociales.',
      en: 'Premium catalog where each product appears with scroll-driven animations (GSAP + Lenis), tech specs, price and a direct WhatsApp button. Ideal for shops selling through social media.',
    },
    features: {
      es: ['Animaciones con GSAP ScrollTrigger', 'Smooth scroll con Lenis', 'Pedido directo por WhatsApp'],
      en: ['GSAP ScrollTrigger animations', 'Smooth scroll with Lenis', 'Direct WhatsApp ordering'],
    },
    stack: ['React', 'TypeScript', 'GSAP', 'Lenis', 'Vite'],
    links: { github: `${GH}/catalogo-interactivo` },
    
    shots: shots('catalogo-interactivo', [
      ['01-portada', 'Portada del catálogo', 'Catalog cover'],
      ['02-coleccion', 'Ficha de producto animada', 'Animated product card'],
      ['03-producto', 'Transición entre productos', 'Transition between products'],
      ['04-galeria', 'Producto destacado', 'Featured product'],
      ['05-cierre', 'Cierre del catálogo', 'Catalog closing'],
    ]),
  },
  // ------------------------------------------------------------------ 18
  {
    slug: 'campus-3d',
    category: '3d',
    featured: false,
    year: 2026,
    name: { es: 'Campus 3D — Tour virtual 360°', en: 'Campus 3D — 360° virtual tour' },
    tagline: {
      es: 'Recorrido virtual 360° por ambientes, ideal para inmobiliarias y campus.',
      en: '360° virtual walkthrough of spaces, ideal for real estate and campuses.',
    },
    description: {
      es: 'Tour virtual en el navegador: cada ambiente es una foto panorámica proyectada sobre una esfera 3D. Navegación por flechas, teclado o miniaturas, auto-giro y diseño adaptable a celular.',
      en: 'In-browser virtual tour: each room is a panoramic photo projected onto a 3D sphere. Navigate with arrows, keyboard or thumbnails, with auto-rotation and a phone-friendly layout.',
    },
    features: {
      es: ['Panorámicas 360° con Three.js', 'Navegación por miniaturas y teclado', 'Auto-giro y controles táctiles'],
      en: ['360° panoramas with Three.js', 'Thumbnail and keyboard navigation', 'Auto-rotate and touch controls'],
    },
    stack: ['React', 'TypeScript', 'Three.js', 'React Three Fiber'],
    links: { github: `${GH}/campus-3d-tour` },
    
    shots: shots('campus-3d', [
      ['01-recepcion', 'Recepción principal', 'Main reception'],
      ['02-sala', 'Sala de estar', 'Living room'],
      ['03-comedor', 'Comedor', 'Dining room'],
      ['04-eventos', 'Salón de eventos', 'Event hall'],
    ]),
  },
  // ------------------------------------------------------------------ 19
  {
    slug: 'umsenos-nuclear',
    category: 'ai',
    featured: false,
    year: 2025,
    name: { es: 'CCN — Monitoreo nuclear con IA', en: 'CCN — AI nuclear monitoring' },
    tagline: {
      es: 'Plataforma de monitoreo de variables críticas en una central nuclear.',
      en: 'Platform to monitor critical variables in a nuclear plant.',
    },
    description: {
      es: 'Propuesta de hackatón para monitorear en tiempo real temperatura, presión, radiación y flujo en una central nuclear, con alertas inteligentes y gráficos (Chart.js). Sitio institucional con servicios, equipo y proyecto.',
      en: 'Hackathon proposal to monitor temperature, pressure, radiation and flow in real time at a nuclear plant, with smart alerts and charts (Chart.js). Institutional site with services, team and project.',
    },
    features: {
      es: ['Dashboard de variables con Chart.js', 'Alertas por umbrales', 'Sitio institucional multipágina'],
      en: ['Variables dashboard with Chart.js', 'Threshold alerts', 'Multi-page institutional site'],
    },
    stack: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'Chart.js'],
    links: { github: `${GH}/Umse-os-Nuclear.github.io` },
    team: true,
    shots: shots('umsenos-nuclear', [
      ['01-inicio', 'Centro de control', 'Control center'],
      ['02-inicio-scroll', 'Demandas y soporte con IA', 'Demands and AI support'],
      ['04-servicios', 'Variables monitoreadas', 'Monitored variables'],
      ['05-equipo', 'Equipo', 'Team'],
    ]),
  },
  // ------------------------------------------------------------------ 20
  {
    slug: 'hand-tracking',
    category: 'ai',
    featured: false,
    year: 2026,
    name: { es: 'Hand Tracking — Partículas', en: 'Hand Tracking — Particles' },
    tagline: {
      es: 'Controla un sistema de partículas con las manos usando la cámara.',
      en: 'Control a particle system with your hands using the webcam.',
    },
    description: {
      es: 'Experimento de visión por computadora en el navegador: detecta los puntos de la mano con MediaPipe y los usa para mover, atraer y transformar miles de partículas en canvas, con HUD de FPS y estado.',
      en: 'In-browser computer-vision experiment: detects hand landmarks with MediaPipe and uses them to move, attract and morph thousands of particles on canvas, with an FPS and status HUD.',
    },
    features: {
      es: ['Detección de manos con MediaPipe', 'Miles de partículas a 60 FPS', 'Formas seleccionables'],
      en: ['Hand detection with MediaPipe', 'Thousands of particles at 60 FPS', 'Selectable shapes'],
    },
    stack: ['JavaScript', 'MediaPipe', 'Canvas API'],
    links: { github: `${GH}/hand-tracking-particulas` },
    
    shots: shots('hand-tracking', [['01-sistema', 'Sistema de partículas listo para la mano', 'Particle system ready for the hand']]),
  },
  // ------------------------------------------------------------------ 21
  {
    slug: 'pizarra-tactica',
    category: 'web',
    featured: false,
    year: 2026,
    name: { es: 'Pizarra Táctica Pro', en: 'Tactical Board Pro' },
    tagline: {
      es: 'Pizarra para entrenadores: formaciones, jugadas animadas y fútbol sala.',
      en: 'Coach board: formations, animated plays and futsal.',
    },
    description: {
      es: 'Herramienta para entrenadores: elige deporte (fútbol 11 o sala) y formaciones de cada equipo, arrastra fichas, traza destinos y reproduce la jugada animada con pausa y continuación. Funciona con mouse o táctil.',
      en: 'Tool for coaches: pick the sport (11-a-side or futsal) and each team formation, drag pieces, draw targets and play the animated move with pause and resume. Works with mouse or touch.',
    },
    features: {
      es: ['Formaciones predefinidas por equipo', 'Animación de jugadas', 'Soporte táctil en móvil'],
      en: ['Predefined formations per team', 'Animated plays', 'Touch support on mobile'],
    },
    stack: ['HTML', 'CSS', 'JavaScript'],
    links: { github: `${GH}/pizarra-tactica` },
    
    shots: shots('pizarra-tactica', [
      ['01-pizarra', 'Pizarra con formaciones 4-4-2', 'Board with 4-4-2 formations'],
      ['02-modo', 'Modo trazar destinos', 'Draw targets mode'],
      ['01b-cancha', 'Cancha adaptada al celular', 'Pitch adapted to phone', { desktop: false }],
    ]),
  },
  // ------------------------------------------------------------------ 22
  {
    slug: 'sportadmin',
    category: 'business',
    featured: false,
    year: 2025,
    name: { es: 'SportAdmin — Escuelas deportivas', en: 'SportAdmin — Sports schools' },
    tagline: {
      es: 'Gestión de inscripciones con estructuras de datos visualizadas.',
      en: 'Enrollment management with visualized data structures.',
    },
    description: {
      es: 'Sistema para escuelas deportivas que modela su dominio con estructuras de datos propias en Java (listas circulares, listas dobles, colas y pilas) y las visualiza en la web: escuelas, estudiantes activos, cola de espera e historial personal.',
      en: 'System for sports schools that models its domain with custom Java data structures (circular lists, doubly linked lists, queues and stacks) and visualizes them on the web: schools, active students, waiting queue and personal history.',
    },
    features: {
      es: ['Listas circulares/dobles, colas y pilas en Java', 'Visualización interactiva de cada estructura', 'Diseño responsive'],
      en: ['Circular/doubly linked lists, queues and stacks in Java', 'Interactive visualization of each structure', 'Responsive design'],
    },
    stack: ['Java', 'HTML', 'CSS', 'JavaScript'],
    links: { github: `${GH}/ProyectoEscuelasDeportivas` },
    shots: shots('sportadmin', [
      ['01-panel', 'Panel de escuelas y estructuras', 'Schools and structures panel'],
      ['02-scroll', 'Cola de espera e historial', 'Waiting queue and history'],
    ]),
  },
  // ------------------------------------------------------------------ 23
  {
    slug: 'jarvis',
    category: 'ai',
    featured: false,
    year: 2026,
    name: { es: 'Jarvis — Asistente de voz', en: 'Jarvis — Voice assistant' },
    tagline: {
      es: 'Asistente personal por voz con IA para escritorio y web.',
      en: 'AI voice personal assistant for desktop and web.',
    },
    description: {
      es: 'Asistente estilo "Jarvis": escucha por micrófono, entiende la intención con IA, responde con voz y ejecuta herramientas del sistema. Versión de escritorio en Python con interfaz animada (orbe) y versión web ligera, más un módulo de visión con MobileNet-SSD para detectar personas por cámara.',
      en: 'Jarvis-style assistant: listens through the mic, understands intent with AI, answers by voice and runs system tools. Desktop version in Python with an animated orb UI and a lightweight web version, plus a MobileNet-SSD vision module to detect people on camera.',
    },
    features: {
      es: ['Reconocimiento y síntesis de voz', 'Herramientas del sistema por comando', 'Detección de objetos con OpenCV DNN'],
      en: ['Speech recognition and synthesis', 'System tools by command', 'Object detection with OpenCV DNN'],
    },
    stack: ['Python', 'OpenCV', 'LLM API', 'JavaScript', 'Web Speech API'],
    links: { github: `${GH}/jarvis-asistente-voz` },
    
    shots: shots('jarvis', [
      ['02-en-espera', 'App de escritorio: orbe holográfico en espera', 'Desktop app: holographic orb idle', { mobile: false }],
      ['03-escuchando', 'Escuchando: la esfera reacciona al volumen de tu voz', 'Listening: the orb reacts to your voice volume', { mobile: false }],
      ['04-pensando', 'Pensando: transcribe tu orden y consulta a la IA', 'Thinking: transcribes your command and queries the AI', { mobile: false }],
      ['01-inicializando', 'Inicializando el modelo de voz (Whisper)', 'Loading the speech model (Whisper)', { mobile: false }],
      ['06-configuracion', 'Configuración: proveedor de IA (Gemini / DeepSeek) y modelo', 'Settings: AI provider (Gemini / DeepSeek) and model', { mobile: false }],
      ['07-modo-mini', 'Modo mini flotante', 'Floating mini mode', { mobile: false }],
      ['01-web', 'Versión web: Jarvis Core', 'Web version: Jarvis Core'],
    ]),
  },
  // ------------------------------------------------------------------ 24 (externos, sin capturas locales)
  {
    slug: 'poisson',
    category: 'ai',
    featured: false,
    year: 2024,
    name: { es: 'Predictor Copa Libertadores', en: 'Copa Libertadores Predictor' },
    tagline: { es: 'Predicción de resultados con el modelo de Poisson.', en: 'Match prediction with the Poisson model.' },
    description: {
      es: 'Sistema que estima la probabilidad de victoria, empate y derrota y el marcador más probable de cada partido de la Copa Libertadores a partir de la distribución de Poisson.',
      en: 'System that estimates win/draw/loss probabilities and the most likely score of each Copa Libertadores match using the Poisson distribution.',
    },
    features: { es: ['Modelo estadístico de Poisson', 'Probabilidades por partido'], en: ['Poisson statistical model', 'Per-match probabilities'] },
    stack: ['Python', 'Flask', 'HTML', 'CSS', 'JavaScript'],
    links: { github: `${GH}/Poisson_copa_libertadores`, demo: 'https://predicador-grupofav-z-s-z.onrender.com/' },
    shots: shots('poisson', [
      ['02-probabilidades', 'Probabilidades, goles esperados y marcadores probables', 'Probabilities, expected goals and likely scores'],
      ['04-clasico', 'Superclásico Boca vs River con historial', 'Boca vs River superclásico with history'],
      ['03-marcadores', 'Marcadores más probables y últimos enfrentamientos', 'Most likely scores and recent meetings'],
      ['01-selector', 'Selector de equipos con escudos', 'Team picker with crests'],
    ]),
  },
  {
    slug: 'integrales',
    category: 'ai',
    featured: false,
    year: 2024,
    name: { es: 'Calculadora de integrales', en: 'Integral calculator' },
    tagline: { es: 'Integrales definidas e indefinidas paso a paso.', en: 'Definite and indefinite integrals step by step.' },
    description: {
      es: 'Calculadora web de integrales definidas e indefinidas con un backend en Python para el cálculo simbólico.',
      en: 'Web calculator for definite and indefinite integrals with a Python backend for symbolic computation.',
    },
    features: { es: ['Cálculo simbólico en Python'], en: ['Symbolic computation in Python'] },
    stack: ['Python', 'HTML', 'CSS', 'JavaScript'],
    links: { github: `${GH}/calculadoraDeIntegrales`, demo: 'https://calculadoradeintegrales.onrender.com/' },
    shots: shots('integrales', [
      ['02-resultado', 'Integral indefinida y definida en LaTeX', 'Indefinite and definite integral in LaTeX'],
      ['03-geogebra', 'Área bajo la curva en GeoGebra con límites ajustables', 'Area under the curve in GeoGebra with adjustable limits'],
      ['01-calculadora', 'Calculadora con previsualización de la función', 'Calculator with live function preview'],
      ['04-funciones-extra', 'Explorador de funciones curiosas', 'Curious functions explorer'],
      ['05-estadistica', 'Estadística de rendimiento del curso', 'Course performance statistics'],
      ['06-tablas', 'Resumen académico', 'Academic summary'],
      ['07-formulario', 'Formulario de evaluación', 'Evaluation form'],
    ]),
  },

  // ------------------------------------------------------------------ Métodos numéricos (UMSA)
  {
    slug: 'hybrid-quant',
    category: 'science',
    featured: true,
    year: 2026,
    name: { es: 'Hybrid-Quant Engine — Finanzas cuantitativas', en: 'Hybrid-Quant Engine — Quant finance' },
    tagline: {
      es: 'Valoración de opciones con Crank-Nicolson, PCG aprendido y redes PINN, 100 % en el navegador.',
      en: 'Option pricing with Crank-Nicolson, learned PCG and PINNs, 100% in the browser.',
    },
    description: {
      es: 'Motor cuantitativo híbrido para valorar opciones (Black-Scholes y Heston). Resuelve la EDP con Crank-Nicolson y gradiente conjugado precondicionado, entrena un precondicionador SPAI con una red neuronal y un sustituto PINN de Feynman-Kac. Todo corre en un Web Worker: sin servidor. Incluye Griegas, benchmark de solvers con espectros, fundamentos matemáticos y exportación de código.',
      en: 'Hybrid quantitative engine to price options (Black-Scholes and Heston). Solves the PDE with Crank-Nicolson and preconditioned conjugate gradient, trains a neural SPAI preconditioner and a Feynman-Kac PINN surrogate. Everything runs in a Web Worker: no server. Includes Greeks, solver benchmark with spectra, math foundations and code export.',
    },
    features: {
      es: ['Black-Scholes analítico vs. Crank-Nicolson PCG', 'Precondicionador aprendido (SPAI neuronal)', 'Sustituto PINN para el modelo de Heston', 'Superficie de precio 3D y panel de Griegas', 'Cálculo en Web Worker, interfaz ES/EN'],
      en: ['Analytic Black-Scholes vs. Crank-Nicolson PCG', 'Learned preconditioner (neural SPAI)', 'PINN surrogate for the Heston model', '3D price surface and Greeks panel', 'Web Worker computation, ES/EN UI'],
    },
    stack: ['React', 'TypeScript', 'Tailwind', 'Web Workers', 'Redes neuronales', 'Métodos numéricos'],
    links: { github: `${GH}/desafio-finanzas`, demo: 'https://desafio-finanzas-livid.vercel.app' },
    shots: shots('hybrid-quant', [
      ['01-valoracion', 'Laboratorio de valoración con superficie de precio', 'Pricing lab with price surface'],
      ['02-benchmark', 'Benchmark de solvers: convergencia y espectros', 'Solver benchmark: convergence and spectra'],
      ['03-pinn', 'Red PINN y física de Feynman-Kac', 'PINN network and Feynman-Kac physics'],
      ['04-fundamentos', 'Fundamentos matemáticos', 'Math foundations'],
      ['05-codigo', 'Código y exportación', 'Code and export'],
    ]),
  },
  {
    slug: 'agua-segura-edo',
    category: 'science',
    featured: false,
    year: 2026,
    name: { es: 'Agua Segura — EDO con Heun y RK4', en: 'Safe Water — ODE with Heun and RK4' },
    tagline: {
      es: '¿Cuándo es seguro beber el agua del tanque comunitario? Modelado y simulación numérica.',
      en: 'When is the community tank water safe to drink? Modeling and numerical simulation.',
    },
    description: {
      es: 'Modela con una ecuación diferencial la dilución de un contaminante en el tanque de una comunidad rural y la resuelve con Heun, Runge-Kutta 4 y la solución analítica para responder en cuántas horas la concentración es segura. Datos editables en vivo, comparación de pasos, errores, tabla paso a paso y reportes exportables (PDF, JSON, CSV). Probado con tests en Node.js.',
      en: 'Models the dilution of a contaminant in a rural community tank with a differential equation and solves it with Heun, Runge-Kutta 4 and the analytic solution to answer in how many hours the concentration is safe. Live editable data, step comparison, errors, step-by-step table and exportable reports (PDF, JSON, CSV). Tested with Node.js.',
    },
    features: {
      es: ['Heun y RK4 frente a la solución exacta', 'Cálculo en vivo al teclear', 'Reportes PDF / JSON / CSV', 'Tests automatizados sin dependencias'],
      en: ['Heun and RK4 vs. the exact solution', 'Live computation while typing', 'PDF / JSON / CSV reports', 'Dependency-free automated tests'],
    },
    stack: ['JavaScript', 'Chart.js', 'Node.js', 'Métodos numéricos'],
    links: { github: `${GH}/edo-proyecto`, demo: 'https://edo-proyecto.vercel.app' },
    shots: shots('agua-segura-edo', [
      ['01-respuesta', 'Respuesta: 23.03 h para agua segura', 'Answer: 23.03 h to safe water'],
      ['02-grafico', 'Concentración en el tanque: Heun, RK4 y exacta', 'Tank concentration: Heun, RK4 and exact'],
      ['03-tabla', 'Errores e interpretación automática', 'Errors and automatic interpretation'],
      ['04-comparacion', 'Comparación de tamaños de paso', 'Step size comparison'],
    ]),
  },
  {
    slug: 'kero-tiwanaku',
    category: 'science',
    featured: true,
    year: 2026,
    name: { es: 'Kero Tiwanaku — Reconstrucción con splines', en: 'Tiwanaku Kero — Spline reconstruction' },
    tagline: {
      es: 'Reconstrucción digital de un vaso ceremonial roto con visión artificial y splines cúbicos.',
      en: 'Digital reconstruction of a broken ceremonial vessel with computer vision and cubic splines.',
    },
    description: {
      es: 'Reconstruye la zona faltante de un kero (vaso ceremonial Tiwanaku) partido en dos. OpenCV separa la pieza del fondo y detecta los bordes de fractura columna por columna; splines cúbicos naturales interpolan la silueta y, en cada columna, otro spline interpola el color entre ambos fragmentos. El resultado se anima en 3D: cada fotograma sale del modelo matemático, nada se dibuja a mano.',
      en: 'Rebuilds the missing area of a Tiwanaku kero (ceremonial vessel) broken in two. OpenCV separates the piece from the background and detects the fracture edges column by column; natural cubic splines interpolate the silhouette and, in each column, another spline interpolates the color between both fragments. The result is animated in 3D: every frame comes from the math model, nothing is hand-drawn.',
    },
    features: {
      es: ['Segmentación y bordes con OpenCV', 'Splines cúbicos naturales (continuidad C²)', 'Interpolación de color por columna', 'Animación 3D generada por el modelo'],
      en: ['Segmentation and edges with OpenCV', 'Natural cubic splines (C² continuity)', 'Per-column color interpolation', 'Model-generated 3D animation'],
    },
    stack: ['Python', 'OpenCV', 'NumPy', 'SciPy', 'Matplotlib'],
    links: { github: `${GH}/kero-tiwanaku-splines` },
    shots: shots('kero-tiwanaku', [
      ['g02-kero-reconstruido', 'Kero reconstruido digitalmente', 'Digitally rebuilt kero', { mobile: false }],
      ['g01-kero-roto', 'Pieza original rota en dos fragmentos', 'Original piece broken in two', { mobile: false }],
      ['f000035', 'OpenCV mide los bordes de fractura', 'OpenCV measures the fracture edges', { mobile: false }],
      ['f000100', 'Continuidad del spline en cada nodo', 'Spline continuity at each node', { mobile: false }],
      ['f000130', 'Sistema tridiagonal de los puntos de control', 'Tridiagonal system of the control points', { mobile: false }],
      ['f000150', 'Relleno de color columna por columna', 'Column-by-column color fill', { mobile: false }],
      ['f000215', 'Animación final generada por el modelo', 'Final model-generated animation', { mobile: false }],
      ['f000008', 'Presentación de la pieza', 'Piece overview', { mobile: false }],
    ]),
  },
  {
    slug: 'stochastigrid',
    category: 'science',
    featured: false,
    year: 2026,
    name: { es: 'StochastiGrid — IA + Romberg', en: 'StochastiGrid — AI + Romberg' },
    tagline: {
      es: 'Balance de redes eléctricas renovables integrando curvas de IA con cuadratura de Romberg.',
      en: 'Renewable grid balancing by integrating AI curves with Romberg quadrature.',
    },
    description: {
      es: 'Demostración interactiva de despacho de baterías (BESS): una capa estocástica (Ornstein-Uhlenbeck y Bi-LSTM) produce curvas continuas de potencia neta y la cuadratura de Romberg las integra con extrapolación de Richardson, logrando error 10⁻⁷ con 17 evaluaciones frente a 256 del trapecio. Incluye simulador de despacho y el algoritmo en TypeScript.',
      en: 'Interactive battery dispatch (BESS) demo: a stochastic layer (Ornstein-Uhlenbeck and Bi-LSTM) produces continuous net-power curves and Romberg quadrature integrates them with Richardson extrapolation, reaching 10⁻⁷ error with 17 evaluations vs. 256 for trapezoid. Includes a dispatch simulator and the TypeScript algorithm.',
    },
    features: {
      es: ['Cuadratura de Romberg con Richardson', 'Comparación de costo vs. trapecio', 'Simulador interactivo de despacho BESS'],
      en: ['Romberg quadrature with Richardson', 'Cost comparison vs. trapezoid', 'Interactive BESS dispatch simulator'],
    },
    stack: ['React', 'TypeScript', 'Vite', 'Métodos numéricos'],
    links: { github: `${GH}/stochastigrid-romberg` },
    shots: shots('stochastigrid', [
      ['01-inicio', 'StochastiGrid: IA y cuadratura de Romberg', 'StochastiGrid: AI and Romberg quadrature'],
      ['02-capa-ia', 'Capa estocástica de IA', 'Stochastic AI layer'],
      ['03-romberg', 'Motor de integración de Romberg', 'Romberg integration engine'],
      ['04-resultados', 'Simulador de despacho y algoritmo', 'Dispatch simulator and algorithm'],
    ]),
  },
  {
    slug: 'cohete-rk4',
    category: 'science',
    featured: false,
    year: 2026,
    name: { es: 'Simulador de cohete — Euler, Heun y RK4', en: 'Rocket simulator — Euler, Heun and RK4' },
    tagline: {
      es: 'Ascenso de un cohete con empuje, gravedad y resistencia, comparando 3 métodos numéricos.',
      en: 'Rocket ascent with thrust, gravity and drag, comparing 3 numerical methods.',
    },
    description: {
      es: 'Simula el lanzamiento vertical de un cohete experimental resolviendo su ecuación de movimiento con Euler, Heun y Runge-Kutta 4 frente a la solución analítica. Parámetros editables (masa, empuje, gravedad, resistencia, paso), gráficas de velocidad y altura, errores por método y tabla de iteraciones.',
      en: 'Simulates the vertical launch of an experimental rocket by solving its equation of motion with Euler, Heun and Runge-Kutta 4 against the analytic solution. Editable parameters (mass, thrust, gravity, drag, step), velocity and altitude charts, errors per method and iteration table.',
    },
    features: {
      es: ['Euler, Heun y RK4 vs. analítica', 'Velocidad terminal y errores por método', 'Tabla de iteraciones exportable'],
      en: ['Euler, Heun and RK4 vs. analytic', 'Terminal velocity and per-method errors', 'Exportable iteration table'],
    },
    stack: ['JavaScript', 'Chart.js', 'HTML', 'Métodos numéricos'],
    links: { github: `${GH}/desafio-cohete-nasa` },
    shots: shots('cohete-rk4', [
      ['01-simulador', 'Parámetros y velocidad vs. tiempo', 'Parameters and velocity vs. time'],
      ['02-altura', 'Altura del cohete por método', 'Rocket altitude per method'],
      ['03-tabla', 'Tabla de iteraciones', 'Iteration table'],
    ]),
  },
  {
    slug: 'desafio-financiero',
    category: 'science',
    featured: false,
    year: 2026,
    name: { es: 'Planificación financiera — Métodos numéricos', en: 'Financial planning — Numerical methods' },
    tagline: {
      es: 'Auditoría de errores, series de Taylor y sistemas lineales aplicados a una fintech.',
      en: 'Error auditing, Taylor series and linear systems applied to a fintech.',
    },
    description: {
      es: 'Plataforma interactiva para un caso de banca digital: audita errores absolutos y relativos de los recursos por área, pronostica un fondo con series de Taylor, resuelve los flujos entre departamentos con factorización LU, Jacobi y Gauss-Seidel (3×3 y 4×4), muestra cada paso y diagnostica el condicionamiento ante perturbaciones. Escenarios precargados, modo oscuro e impresión de reporte.',
      en: 'Interactive platform for a digital-banking case: audits absolute and relative errors per area, forecasts a fund with Taylor series, solves interdepartmental flows with LU factorization, Jacobi and Gauss-Seidel (3×3 and 4×4), shows every step and diagnoses conditioning under perturbations. Preloaded scenarios, dark mode and report printing.',
    },
    features: {
      es: ['LU, Jacobi y Gauss-Seidel paso a paso', 'Series de Taylor con error de truncamiento', 'Diagnóstico de mal condicionamiento', '8 escenarios precargados'],
      en: ['Step-by-step LU, Jacobi and Gauss-Seidel', 'Taylor series with truncation error', 'Ill-conditioning diagnosis', '8 preloaded scenarios'],
    },
    stack: ['HTML', 'CSS', 'JavaScript', 'Métodos numéricos'],
    links: { github: `${GH}/desafio2_met_num`, demo: 'https://desafio2-met-num.vercel.app' },
    shots: shots('desafio-financiero', [
      ['01-enunciado', 'Caso de aplicación financiera', 'Financial application case'],
      ['02-errores', 'Auditoría de errores', 'Error auditing'],
      ['03-taylor', 'Pronóstico con series de Taylor', 'Taylor series forecast'],
      ['04-sistemas', 'Sistemas lineales 3×3 y 4×4', '3×3 and 4×4 linear systems'],
      ['05-pasos', 'Factorización LU paso a paso', 'Step-by-step LU factorization'],
      ['06-diagnostico', 'Diagnóstico de sensibilidad', 'Sensitivity diagnosis'],
    ]),
  },
];

// Mini-demos en video (WebM VP9): web con scripts/record_demo.py, apps Android con scripts/adb_record.py
const VIDEOS = new Set([
  'menuqr-restaurantes', 'ventafacil-pos', 'educontrol-colegios', 'kira-store', 'asistente-ia', 'bordacotiza', 'farmacontrol',
  'ferrestock', 'tallerpro', 'gymaccess', 'dentagenda', 'preventago', 'studiobook', 'snowy-ventas', 'zequitex-ecommerce', 'cotizador-zequitex', 'gestion-universitaria', 'dental-crm', 'radioguard',
  'ajedrez-3d', 'campus-3d', 'catalogo-interactivo', 'shaffer-laws', 'pizarra-tactica', 'poisson', 'integrales',
  'hybrid-quant', 'agua-segura-edo', 'kero-tiwanaku', 'stochastigrid', 'cohete-rk4', 'desafio-financiero',
  'ares-twin', 'abogados-jr', 'umsenos-nuclear', 'sportadmin', 'locky', 'kivva', 'luchopolis',
]);
// Grabadas en el teléfono real: 'phone' (vertical) o 'landscape'
const APP_VIDEOS = { 'laser-admin': 'phone', kivva: 'phone', luchopolis: 'landscape' };

projects.forEach((p) => {
  const base = `/projects/${p.slug}`;
  p.videos = [];
  if (APP_VIDEOS[p.slug]) p.videos.push({ src: `${base}/demo-app.webm`, poster: `${base}/demo-app-poster.webp`, frame: APP_VIDEOS[p.slug] });
  if (VIDEOS.has(p.slug)) p.videos.push({ src: `${base}/demo.webm`, poster: `${base}/demo-poster.webp`, frame: 'browser' });
  // Vista previa de la tarjeta: el primer video horizontal
  p.video = p.videos.find((v) => v.frame !== 'phone');
});
