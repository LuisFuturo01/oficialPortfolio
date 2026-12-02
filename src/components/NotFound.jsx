import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

// Si el teléfono tiene en caché una versión vieja del sitio (service worker), una ruta nueva
// como /certificates o /cv cae aquí: se busca la versión nueva y se recarga una sola vez.
const useRecoverStaleVersion = () => {
  useEffect(() => {
    const sw = navigator.serviceWorker;
    if (!sw || sessionStorage.getItem('lz_nf_retry') === location.pathname) return undefined;
    sessionStorage.setItem('lz_nf_retry', location.pathname);
    const reload = () => location.reload();
    sw.addEventListener('controllerchange', reload);
    sw.getRegistration().then((reg) => {
      if (!reg) return;
      reg.update().then(() => {
        const waiting = reg.waiting || reg.installing;
        if (waiting) waiting.postMessage({ type: 'SKIP_WAITING' });
      }).catch(() => {});
    });
    return () => sw.removeEventListener('controllerchange', reload);
  }, []);
};

const NotFound = ({ content }) => {
  useRecoverStaleVersion();
  return (
    <section className="section section--page notfound">
      <div className="container center">
        <p className="notfound__code gradient-text">404</p>
        <h1 className="section-title">{content.notFound.title}</h1>
        <p className="section-sub">{content.notFound.desc}</p>
        <Link to="/" className="btn btn--primary btn--lg"><Home size={18} /> {content.notFound.btn}</Link>
      </div>
    </section>
  );
};

export default NotFound;
