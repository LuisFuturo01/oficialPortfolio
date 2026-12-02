import React, { useRef } from 'react';
import portrait from '../data/portraitPaths.json';
import photo from '../assets/images/profile.jpeg';

/**
 * Retrato "tech": la foto se traza como dibujo de líneas (generado con OpenCV, ver
 * scripts/portrait_svg.py), un anillo y rayos de circuito se encienden y finalmente
 * la foto aparece con un barrido de escáner. Las capas se desplazan con el mouse.
 */
const TechPortrait = ({ alt }) => {
  const ref = useRef(null);
  const { size, lines, rays } = portrait;
  const c = size / 2;
  const r = size * 0.47;

  const onMove = (e) => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const b = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--px', ((e.clientX - b.left) / b.width - 0.5).toFixed(3));
    ref.current.style.setProperty('--py', ((e.clientY - b.top) / b.height - 0.5).toFixed(3));
  };
  const onLeave = () => {
    ref.current.style.setProperty('--px', 0);
    ref.current.style.setProperty('--py', 0);
  };

  return (
    <div ref={ref} className="portrait" onPointerMove={onMove} onPointerLeave={onLeave} role="img" aria-label={alt}>
      <svg viewBox={`-140 -140 ${size + 280} ${size + 280}`} className="portrait__svg" aria-hidden="true">
        <defs>
          <clipPath id="portrait-clip"><circle cx={c} cy={c} r={r} /></clipPath>
          <linearGradient id="portrait-stroke" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#34d399" />
            <stop offset="0.5" stopColor="#22d3ee" />
            <stop offset="1" stopColor="#a78bfa" />
          </linearGradient>
          <radialGradient id="portrait-glow">
            <stop offset="0.6" stopColor="#22d3ee" stopOpacity="0" />
            <stop offset="1" stopColor="#22d3ee" stopOpacity="0.25" />
          </radialGradient>
        </defs>

        <g className="portrait__rays">
          {rays.map((ray, i) => (
            <g key={ray.d} style={{ '--i': i }}>
              <path d={ray.d} pathLength="1" className="portrait__ray" />
              <path d={ray.d} pathLength="1" className="portrait__pulse" />
              <circle cx={ray.node[0]} cy={ray.node[1]} r="5" className="portrait__node" />
            </g>
          ))}
        </g>

        <circle cx={c} cy={c} r={r + 14} className="portrait__halo" fill="url(#portrait-glow)" />
        <circle cx={c} cy={c} r={r} pathLength="1" className="portrait__ring" />
        <circle cx={c} cy={c} r={r + 22} pathLength="1" className="portrait__ring portrait__ring--outer" />

        <g clipPath="url(#portrait-clip)">
          <image href={photo} x="0" y="0" width={size} height={size} className="portrait__photo" preserveAspectRatio="xMidYMid slice" />
          <rect x="0" y="0" width={size} height="3" className="portrait__scan" />
        </g>

        <g className="portrait__lines" clipPath="url(#portrait-clip)">
          {lines.map((d, i) => (
            <path key={d.slice(0, 24) + i} d={d} pathLength="1" style={{ '--i': i }} />
          ))}
        </g>
      </svg>
    </div>
  );
};

export default TechPortrait;
