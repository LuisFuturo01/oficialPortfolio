import React from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';

/** Botón destacado "Ver CV" (lleva al visor /cv). compact = versión corta para la barra superior. */
const CvButton = ({ ui, compact = false, block = false, className = '' }) => (
  <Link to="/cv" className={`btn btn--cv ${compact ? 'btn--cv-compact' : 'btn--lg'} ${block ? 'btn--block' : ''} ${className}`} aria-label={ui.view_cv}>
    <span className="btn--cv__icon"><FileText size={compact ? 15 : 20} /></span>
    {compact ? <span>CV</span> : (
      <span className="btn--cv__text"><strong>{ui.view_cv}</strong><small>{ui.cv_hint}</small></span>
    )}
  </Link>
);

export default CvButton;
