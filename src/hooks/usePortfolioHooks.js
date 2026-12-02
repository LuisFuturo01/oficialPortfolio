import { useState, useEffect, useMemo, useRef } from 'react';

// Hook para título dinámico optimizado (pausa en segundo plano)
export const useDynamicTitle = (name) => {
    const titles = useMemo(() => [
        `${name} | Desarrollador Full Stack`,
        `[STATUS: ONLINE]`,
        `Luis Zeballos | Portfolio`,
    ], [name]);

    useEffect(() => {
        let interval;
        
        const cycleTitle = () => {
            let index = 0;
            interval = setInterval(() => {
                // Solo actualiza si la página es visible para ahorrar recursos
                if (!document.hidden) {
                    document.title = titles[index];
                    index = (index + 1) % titles.length;
                }
            }, 5000);
        };

        cycleTitle();

        const handleVisibility = () => {
            if (document.hidden) {
                clearInterval(interval);
                document.title = titles[0]; 
            } else {
                cycleTitle();
            }
        };

        document.addEventListener('visibilitychange', handleVisibility);
        return () => {
            clearInterval(interval);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [titles]);
};

// Detector de visibilidad por posición (un único listener compartido).
// No usa IntersectionObserver porque Chrome descuenta el clip-path propio del elemento,
// y la animación de revelado parte de un elemento 100 % recortado.
const watchers = new Set();
let ticking = false;
const checkAll = () => {
    ticking = false;
    const limit = window.innerHeight * 0.92;
    watchers.forEach((w) => {
        const r = w.el.getBoundingClientRect();
        if (r.top < limit && r.bottom > 0) { w.onVisible(); watchers.delete(w); }
    });
    if (!watchers.size) {
        window.removeEventListener('scroll', schedule);
        window.removeEventListener('resize', schedule);
    }
};
function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(checkAll); } }

export const useIntersectionObserver = () => {
    const [isIntersecting, setIntersecting] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const w = { el, onVisible: () => setIntersecting(true) };
        if (!watchers.size) {
            window.addEventListener('scroll', schedule, { passive: true });
            window.addEventListener('resize', schedule);
        }
        watchers.add(w);
        schedule();
        return () => { watchers.delete(w); };
    }, []);

    return [ref, isIntersecting];
};

// Hook MouseTracker con Throttling vía requestAnimationFrame (Mejora Crítica de Rendimiento)
export const useMouseTracker = () => {
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const requestRef = useRef();

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (requestRef.current) return;
            
            requestRef.current = requestAnimationFrame(() => {
                setPosition({ x: e.clientX, y: e.clientY });
                requestRef.current = null;
            });
        };

        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, []);

    return position;
};
// Bloquea el scroll del body mientras un modal está abierto
export const useLockBody = (locked) => {
    useEffect(() => {
        if (!locked) return undefined;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = prev; };
    }, [locked]);
};
