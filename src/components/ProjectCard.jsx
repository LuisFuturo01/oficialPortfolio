import React, { useRef } from 'react';
import { ArrowUpRight, Github, Images, Lock, Monitor, PlayCircle, Smartphone, TabletSmartphone, Users } from 'lucide-react';
import { Tilt } from './Effects';
import { preload, thumb } from '../utils/media';

const ProjectCard = ({ project, lang, ui, onOpen, large = false, eager = false }) => {
  const videoRef = useRef(null);
  // Vista previa: el video solo se descarga y reproduce al pasar el mouse
  const play = () => {
    const v = videoRef.current; if (v) { v.preload = 'auto'; v.play().catch(() => {}); }
    // Anticipa el modal: precarga la primera captura en tamaño completo
    [cover, ...(project.shots.desktop.slice(0, 2))].forEach((s) => s && preload(s.src));
  };
  const stop = () => { const v = videoRef.current; if (v) { v.pause(); v.currentTime = 0; } };
  const android = project.shots.android || [];
  const preferred = project.primary && (project.shots[project.primary] || [])[0];
  const cover = preferred || project.shots.desktop[0] || android[0] || project.shots.mobile[0];
  const mobileCover = project.shots.mobile[0];
  const count = project.shots.desktop.length + project.shots.mobile.length + android.length;
  const portrait = project.primary === 'mobile' || (!project.shots.desktop.length && !android.length);
  // Demos de producto: muestran lo destacado en lugar de las tecnologías
  const chips = project.tags?.[lang] || project.stack;

  return (
    <Tilt className="project-tilt" max={6}>
    <article className={`project-card ${large ? 'project-card--large' : ''}`}>
      <button className="project-card__media" onClick={() => onOpen(project)} onPointerEnter={play} onPointerLeave={stop} aria-label={`${ui.details}: ${project.name[lang]}`}>
        {project.video && (
          <>
            <video ref={videoRef} className="project-card__video" src={project.video.src} muted loop playsInline preload="none" aria-hidden="true" />
            <span className="project-card__badge-video"><PlayCircle size={13} /> {ui.video}</span>
          </>
        )}
        {cover ? (
          <>
            <img src={thumb(cover.src)} alt={cover.caption[lang]} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" className={portrait ? 'is-portrait' : ''} />
            {!portrait && mobileCover && (
              <span className="project-card__phone" aria-hidden="true"><img src={thumb(mobileCover.src)} alt="" loading="lazy" decoding="async" /></span>
            )}
          </>
        ) : (
          <span className="project-card__placeholder">{project.name[lang]}</span>
        )}
        <span className="project-card__overlay"><ArrowUpRight size={18} /> {ui.details}</span>
      </button>

      <div className="project-card__body">
        <div className="project-card__meta">
          {count > 0 && <span><Images size={13} /> {count} {ui.screens}</span>}
          {project.shots.desktop.length > 0 && <Monitor size={13} aria-label={ui.desktop} />}
          {project.shots.mobile.length > 0 && <Smartphone size={13} aria-label={ui.mobile} />}
          {android.length > 0 && <TabletSmartphone size={13} aria-label={ui.android} />}
          {project.team && <span><Users size={13} /> {ui.team}</span>}
        </div>
        <h3 className="project-card__title">
          <button onClick={() => onOpen(project)}>{project.name[lang]}</button>
        </h3>
        <p className="project-card__tagline">{project.tagline[lang]}</p>
        <div className="chips chips--sm">
          {chips.slice(0, large ? 6 : 4).map((t) => <span key={t} className="chip">{t}</span>)}
          {chips.length > (large ? 6 : 4) && <span className="chip chip--muted">+{chips.length - (large ? 6 : 4)}</span>}
        </div>
        <div className="project-card__links">
          {project.links.github ? (
            <a href={project.links.github} target="_blank" rel="noopener noreferrer"><Github size={15} /> {ui.code}</a>
          ) : !project.hideCode && (
            <span className="muted"><Lock size={14} /> {ui.private}</span>
          )}
          {project.links.demo && (
            <a href={project.links.demo} target="_blank" rel="noopener noreferrer"><ArrowUpRight size={15} /> {ui.demo}</a>
          )}
        </div>
      </div>
    </article>
    </Tilt>
  );
};

export default ProjectCard;
