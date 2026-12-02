import React, { useRef } from 'react';
import portrait from '../data/portraitPaths.json';

const photo = '/profile.webp';

/**
 * Retrato "tech" en capas (generadas con OpenCV, ver scripts/portrait_svg.py):
 * 1. anillo, escala graduada y contornos principales se dibujan
 * 2. trazos finos (cabello, cejas, ojos, traje) y curvas de nivel del rostro
 * 3. malla triangular + mira que "detecta" el rostro, con lectura de datos
 * 4. rayos de circuito con pulsos y la foto aparece con un barrido de escáner
 * Las capas se desplazan con el mouse a distinta profundidad (parallax).
 */
const TICKS = Array.from({ length: 120 }, (_, i) => i);
const LABELS = [
  { a: -128, text: 'ID · LZ-01' },
  { a: -52, text: 'FULL STACK · IA' },
  { a: 140, text: '16.50°S 68.15°W' },
];

const TechPortrait = ({ alt }) => {
  const ref = useRef(null);
  const { size, face, lines, detail, topo, mesh, nodes, rays } = portrait;
  const c = size / 2;
  const r = size * 0.47;
  const [fx, fy, fw, fh] = face;
  const k = 26; // largo de las esquinas de la mira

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
          {LABELS.map(({ a }, i) => {
            const rr = r + 44;
            const a0 = ((a - 22) * Math.PI) / 180;
            const a1 = ((a + 22) * Math.PI) / 180;
            return <path key={a} id={`portrait-arc-${i}`} d={`M${c + rr * Math.cos(a0)},${c + rr * Math.sin(a0)} A${rr},${rr} 0 0 1 ${c + rr * Math.cos(a1)},${c + rr * Math.sin(a1)}`} />;
          })}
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

        {/* HUD: escala graduada, arcos que giran y lecturas sobre el anillo */}
        <g className="portrait__hud">
          <g className="portrait__ticks">
            {TICKS.map((i) => {
              const a = (i / TICKS.length) * Math.PI * 2;
              const long = i % 10 === 0;
              const r0 = r + 30;
              const r1 = r0 + (long ? 12 : 5);
              return <line key={i} x1={c + r0 * Math.cos(a)} y1={c + r0 * Math.sin(a)} x2={c + r1 * Math.cos(a)} y2={c + r1 * Math.sin(a)} className={long ? 'is-long' : ''} style={{ '--i': i }} />;
            })}
          </g>
          <circle cx={c} cy={c} r={r + 62} pathLength="100" className="portrait__arc portrait__arc--a" />
          <circle cx={c} cy={c} r={r + 70} pathLength="100" className="portrait__arc portrait__arc--b" />
          {LABELS.map(({ text }, i) => (
            <text key={text} className="portrait__label" style={{ '--i': i }}>
              <textPath href={`#portrait-arc-${i}`} startOffset="50%" textAnchor="middle">{text}</textPath>
            </text>
          ))}
        </g>

        <circle cx={c} cy={c} r={r + 14} className="portrait__halo" fill="url(#portrait-glow)" />
        <circle cx={c} cy={c} r={r} pathLength="1" className="portrait__ring" />
        <circle cx={c} cy={c} r={r + 22} pathLength="1" className="portrait__ring portrait__ring--outer" />

        <g clipPath="url(#portrait-clip)">
          <image href={photo} x="0" y="0" width={size} height={size} className="portrait__photo" preserveAspectRatio="xMidYMid slice" />
          <rect x="0" y="0" width={size} height="3" className="portrait__scan" />
        </g>

        <g className="portrait__layers" clipPath="url(#portrait-clip)">
          <g className="portrait__topo">
            {topo.map((d, i) => <path key={`t${i}`} d={d} pathLength="1" style={{ '--i': i }} />)}
          </g>
          <path d={mesh} className="portrait__mesh" />
          <g className="portrait__dots">
            {nodes.map(([x, y], i) => <circle key={`n${i}`} cx={x} cy={y} r="1.6" style={{ '--i': i }} />)}
          </g>
          <g className="portrait__detail">
            {detail.map((d, i) => <path key={`d${i}`} d={d} pathLength="1" style={{ '--i': i }} />)}
          </g>
          <g className="portrait__lines">
            {lines.map((d, i) => <path key={`l${i}`} d={d} pathLength="1" style={{ '--i': i }} />)}
          </g>
        </g>

        {/* Mira de detección del rostro */}
        <g className="portrait__target" style={{ transformOrigin: `${fx + fw / 2}px ${fy + fh / 2}px` }}>
          <path d={`M${fx},${fy + k} V${fy} H${fx + k} M${fx + fw - k},${fy} H${fx + fw} V${fy + k} M${fx + fw},${fy + fh - k} V${fy + fh} H${fx + fw - k} M${fx + k},${fy + fh} H${fx} V${fy + fh - k}`} />
          <line x1={fx + fw / 2 - 8} y1={fy + fh / 2} x2={fx + fw / 2 + 8} y2={fy + fh / 2} />
          <line x1={fx + fw / 2} y1={fy + fh / 2 - 8} x2={fx + fw / 2} y2={fy + fh / 2 + 8} />
          <text x={fx} y={fy - 10} className="portrait__readout">ROSTRO · 99.2%</text>
          <text x={fx + fw} y={fy + fh + 20} textAnchor="end" className="portrait__readout">MESH {nodes.length} PTS</text>
        </g>
      </svg>
    </div>
  );
};

export default TechPortrait;
