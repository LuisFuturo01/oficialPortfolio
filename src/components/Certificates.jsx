import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Award, ChevronLeft, ChevronRight, Download, Images, Maximize2, X } from 'lucide-react';
import { CERT_GROUPS, CERT_PDF, certificates } from '../data/certificates';
import { useLockBody } from '../hooks/usePortfolioHooks';
import { Reveal, SectionHeader } from './UI';
import { preload, thumb } from '../utils/media';
import ScrollRow from './ScrollRow';

const Lightbox = ({ cert, lang, ui, onClose, onPrev, onNext }) => {
  useLockBody(true);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onNext, onPrev]);
  return createPortal(
    <div className="cert-lightbox" role="dialog" aria-modal="true" aria-label={cert.title[lang]} onClick={onClose}>
      <button className="icon-btn cert-lightbox__close" onClick={onClose} aria-label={ui.close}><X size={20} /></button>
      <button className="stage__nav cert-lightbox__nav cert-lightbox__nav--prev" onClick={(e) => { e.stopPropagation(); onPrev(); }} aria-label={ui.prev}><ChevronLeft size={22} /></button>
      <figure onClick={(e) => e.stopPropagation()}>
        <img key={cert.img} src={cert.img} alt={cert.title[lang]} decoding="async" style={{ backgroundImage: `url(${thumb(cert.img)})`, '--ar': cert.ar }} />
        <figcaption><strong>{cert.title[lang]}</strong><span>{[cert.issuer, cert.date].filter(Boolean).join(' · ')}</span></figcaption>
      </figure>
      <button className="stage__nav cert-lightbox__nav cert-lightbox__nav--next" onClick={(e) => { e.stopPropagation(); onNext(); }} aria-label={ui.next}><ChevronRight size={22} /></button>
    </div>,
    document.body,
  );
};

// Visor de todos los certificados: las páginas del PDF como imágenes en scroll (se ve igual en cualquier celular)
const AllViewer = ({ lang, t, ui, onClose }) => {
  useLockBody(true);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return createPortal(
    <div className="cert-viewer" role="dialog" aria-modal="true" aria-label={t.viewer_title}>
      <header className="cert-viewer__bar">
        <div><strong>{t.viewer_title}</strong><span>{certificates.length} · {t.viewer_hint}</span></div>
        <a className="btn btn--primary btn--sm" href={CERT_PDF} download="Certificados_Luis_Zeballos.pdf"><Download size={15} /> {t.download_pdf}</a>
        <button className="icon-btn" onClick={onClose} aria-label={ui.close}><X size={20} /></button>
      </header>
      <div className="cert-viewer__pages">
        {certificates.map((cert, i) => (
          <figure key={cert.id} className="cert-viewer__page">
            <img src={cert.img} alt={cert.title[lang]} loading={i < 2 ? 'eager' : 'lazy'} decoding="async"
              style={{ aspectRatio: cert.ar, backgroundImage: `url(${thumb(cert.img)})` }} />
            <figcaption><span>{i + 1}</span> {cert.title[lang]}<small>{[cert.issuer, cert.date].filter(Boolean).join(' · ')}</small></figcaption>
          </figure>
        ))}
      </div>
    </div>,
    document.body,
  );
};

const Certificates = ({ content, lang, page = false }) => {
  const { ui, certificates: t } = content;
  const [group, setGroup] = useState('all');
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [paused, setPaused] = useState(false);
  const [all, setAll] = useState(false);
  const touch = useRef(null);

  const list = useMemo(() => certificates.filter((x) => group === 'all' || x.group === group), [group]);
  const total = list.length;
  const go = useCallback((d) => setIndex((i) => (i + d + total) % total), [total]);
  useEffect(() => setIndex(0), [group]);

  // Avance automático (se pausa con el mouse encima o con el visor abierto)
  useEffect(() => {
    if (paused || zoom || all || total < 2) return undefined;
    const id = setInterval(() => go(1), 4200);
    return () => clearInterval(id);
  }, [paused, zoom, all, total, go]);

  const counts = useMemo(() => {
    const m = { all: certificates.length };
    certificates.forEach((x) => { m[x.group] = (m[x.group] || 0) + 1; });
    return m;
  }, []);

  const current = list[index];
  // Miniaturas vecinas listas antes de que el carrusel avance; en el visor, la imagen completa
  useEffect(() => {
    [1, 2, -1].forEach((d) => preload(thumb(list[(index + d + total) % total]?.img)));
    if (zoom) [1, -1].forEach((d) => preload(list[(index + d + total) % total]?.img));
  }, [index, total, list, zoom]);
  const offset = (i) => {
    let d = i - index;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  };

  return (
    <section className={`section ${page ? 'section--page' : 'section--alt'}`} id="certificates">
      <div className="container">
        <SectionHeader eyebrow={`${certificates.length} ${t.eyebrow}`} title={t.title} sub={t.sub} />

        <Reveal>
          <ScrollRow className="cert-filters" activeKey={group} label={t.title}>
            {CERT_GROUPS.map((g) => (
              <button key={g.id} role="tab" aria-selected={group === g.id} className={`filter ${group === g.id ? 'is-active' : ''}`} onClick={() => setGroup(g.id)}>
                {g[lang]} <span>{counts[g.id] || 0}</span>
              </button>
            ))}
          </ScrollRow>
        </Reveal>

        <div
          className="coverflow"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; setPaused(true); }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - (touch.current ?? 0);
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
            touch.current = null;
          }}
        >
          <button className="stage__nav coverflow__nav coverflow__nav--prev" onClick={() => go(-1)} aria-label={ui.prev}><ChevronLeft size={22} /></button>
          <div className="coverflow__track">
            {list.map((cert, i) => {
              const d = offset(i);
              const hidden = Math.abs(d) > 2;
              return (
                <button
                  key={cert.id}
                  className={`coverflow__item ${d === 0 ? 'is-active' : ''}`}
                  style={{ '--d': d, '--ad': Math.abs(d), '--ar': cert.ar, visibility: hidden ? 'hidden' : 'visible' }}
                  onClick={() => (d === 0 ? setZoom(true) : setIndex(i))}
                  aria-label={cert.title[lang]}
                  tabIndex={d === 0 ? 0 : -1}
                >
                  <img src={thumb(cert.img)} alt="" loading={Math.abs(d) <= 1 ? 'eager' : 'lazy'} decoding="async" />
                  {cert.highlight && <span className="coverflow__badge"><Award size={13} /> {t.highlight}</span>}
                  {d === 0 && <span className="coverflow__zoom"><Maximize2 size={16} /></span>}
                </button>
              );
            })}
          </div>
          <button className="stage__nav coverflow__nav coverflow__nav--next" onClick={() => go(1)} aria-label={ui.next}><ChevronRight size={22} /></button>
        </div>

        {current && (
          <div className="cert-info" aria-live="polite">
            <span className="cert-info__count">{index + 1} / {total}</span>
            <h3>{current.title[lang]}</h3>
            <p>{[current.issuer, current.date].filter(Boolean).join(' · ')}</p>
          </div>
        )}

        <div className="cert-dots" role="tablist">
          {list.map((cert, i) => (
            <button key={cert.id} className={i === index ? 'is-active' : ''} onClick={() => setIndex(i)} aria-label={cert.title[lang]} />
          ))}
        </div>

        <div className="cert-actions">
          <button className="btn btn--primary" onClick={() => setAll(true)}><Images size={16} /> {t.open_pdf}</button>
          <a className="btn btn--ghost" href={CERT_PDF} download="Certificados_Luis_Zeballos.pdf"><Download size={16} /> {t.download_pdf}</a>
        </div>
      </div>

      {all && <AllViewer lang={lang} t={t} ui={ui} onClose={() => setAll(false)} />}
      {zoom && current && (
        <Lightbox cert={current} lang={lang} ui={ui} onClose={() => setZoom(false)} onPrev={() => go(-1)} onNext={() => go(1)} />
      )}
    </section>
  );
};

export default Certificates;
