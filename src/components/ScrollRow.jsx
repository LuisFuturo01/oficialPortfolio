import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const SPEED = 26;       // px/s del deslizado automático
const EDGE_PAUSE = 1400; // ms de pausa en cada extremo
const IDLE = 4500;       // ms sin tocar para retomar el deslizado

/**
 * Fila horizontal de opciones (filtros). Si no caben en pantalla:
 * - se desliza sola de ida y vuelta para mostrar que hay más opciones,
 * - se detiene al tocarla y retoma tras unos segundos sin uso,
 * - muestra difuminado + flecha en el lado donde hay más contenido (la flecha también desplaza),
 * - centra la opción activa cuando cambia.
 */
const ScrollRow = ({ children, activeKey, className = '', label }) => {
  const ref = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  const state = useRef({ dir: 1, pausedUntil: 0, visible: true, pos: 0 });

  // Indicadores de "hay más" según la posición
  useEffect(() => {
    const el = ref.current;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft < max - 4 });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', update); ro.disconnect(); };
  }, []);

  // Deslizado automático (solo si hay desborde, la fila está en pantalla y no se pidió reducir movimiento)
  useEffect(() => {
    const el = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const s = state.current;
    const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; });
    io.observe(el);
    const hold = (ms = IDLE) => { s.pausedUntil = performance.now() + ms; };
    const onUser = () => hold();
    ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach((ev) => el.addEventListener(ev, onUser, { passive: true }));

    let raf;
    let last = performance.now();
    s.pos = el.scrollLeft;
    hold(1500); // primero se ve la fila quieta
    const tick = (now) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      const max = el.scrollWidth - el.clientWidth;
      if (max > 8 && s.visible && now > s.pausedUntil) {
        s.pos += s.dir * SPEED * dt;
        if (s.pos >= max) { s.pos = max; s.dir = -1; hold(EDGE_PAUSE); }
        if (s.pos <= 0) { s.pos = 0; s.dir = 1; hold(EDGE_PAUSE); }
        el.scrollLeft = s.pos;
      } else {
        s.pos = el.scrollLeft; // mientras está en pausa sigue la posición que dejó el usuario
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach((ev) => el.removeEventListener(ev, onUser));
    };
  }, []);

  // Centra la opción activa cuando cambia (si ya está a la vista, no hace nada)
  useEffect(() => {
    const el = ref.current;
    const active = el.querySelector('.is-active');
    if (!active || el.scrollWidth <= el.clientWidth) return;
    const max = el.scrollWidth - el.clientWidth;
    const left = Math.max(0, Math.min(max, active.offsetLeft - (el.clientWidth - active.offsetWidth) / 2));
    if (Math.abs(left - el.scrollLeft) < 4) return; // ya está a la vista: no pausa el deslizado
    el.scrollTo({ left, behavior: 'smooth' });
    state.current.pausedUntil = performance.now() + IDLE * 1.5;
  }, [activeKey]);

  const nudge = (d) => {
    const el = ref.current;
    state.current.pausedUntil = performance.now() + IDLE;
    el.scrollBy({ left: d * el.clientWidth * 0.6, behavior: 'smooth' });
  };

  return (
    <div className={`scroll-row ${edges.left ? 'has-left' : ''} ${edges.right ? 'has-right' : ''} ${className}`}>
      <button type="button" className="scroll-row__hint scroll-row__hint--left" onClick={() => nudge(-1)} aria-label="←" tabIndex={-1}><ChevronLeft size={16} /></button>
      <div ref={ref} className="scroll-row__track" role="tablist" aria-label={label}>
        {children}
      </div>
      <button type="button" className="scroll-row__hint scroll-row__hint--right" onClick={() => nudge(1)} aria-label="→" tabIndex={-1}><ChevronRight size={16} /></button>
    </div>
  );
};

export default ScrollRow;
