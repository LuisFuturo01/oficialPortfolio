// Utilidades de carga de imágenes: miniaturas (scripts/make-thumbs.py) y precarga en segundo plano
export const thumb = (src) => (src && (src.startsWith('/projects/') || src.startsWith('/certificates/')) ? `/thumbs${src}` : src);

const seen = new Set();
// Descarga la imagen en caché sin bloquear (prioridad baja)
export const preload = (src) => {
  if (!src || seen.has(src) || typeof Image === 'undefined') return;
  seen.add(src);
  const img = new Image();
  img.decoding = 'async';
  if ('fetchPriority' in img) img.fetchPriority = 'low';
  img.src = src;
};

// Ejecuta cuando el navegador esté libre
export const whenIdle = (fn) => (window.requestIdleCallback ? window.requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 1200));
