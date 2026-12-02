import React, { useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, Printer } from 'lucide-react';
import { SectionHeader } from './UI';

// El CV es una hoja carta fija (8,5 × 11 in = 816 × 1056 px): se escala para caber en cualquier pantalla
const PAGE_W = 816;
const PAGE_H = 1056;

const CvPage = ({ content, lang }) => {
  const { cvPage: t, personal_data: me } = content;
  const wrap = useRef(null);
  const frame = useRef(null);
  const [scale, setScale] = useState(1);
  const html = `/assets/datos-certificados/cv-${lang === 'en' ? 'en' : 'es'}.html`;
  const pdf = me.links.cv;

  useEffect(() => {
    const el = wrap.current;
    const fit = () => setScale(Math.min(1.15, el.clientWidth / PAGE_W));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const print = () => frame.current?.contentWindow?.print();
  // Los enlaces del CV (proyectos, certificados, GitHub) se abren en otra pestaña, no dentro del visor
  const onLoad = () => {
    try { frame.current.contentDocument.querySelectorAll('a[href]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; }); } catch { /* otro origen */ }
  };

  return (
    <section className="section section--page cv-page">
      <div className="container">
        <SectionHeader eyebrow={t.eyebrow} title={t.title} sub={t.sub} />

        <div className="cv-page__toolbar">
          <a className="btn btn--primary" href={pdf} download={pdf.split('/').pop()}><Download size={16} /> {t.download}</a>
          <button className="btn btn--ghost" onClick={print}><Printer size={16} /> {t.print}</button>
          <a className="btn btn--ghost" href={pdf} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> {t.open_pdf}</a>
        </div>

        <div className="cv-page__viewer" ref={wrap}>
          <div className="cv-page__sheet" style={{ width: PAGE_W * scale, height: PAGE_H * scale }}>
            <iframe
              ref={frame}
              key={html}
              src={html}
              title={t.title}
              width={PAGE_W}
              height={PAGE_H}
              style={{ transform: `scale(${scale})` }}
              loading="eager"
              onLoad={onLoad}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default CvPage;
