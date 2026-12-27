'use client';
import { useState } from 'react';
/** The trip drawn as a mountain line: one point a day, at its real height. Tap a day to read it. */
export function Profile({ days }: { days: { title: string; text: string; m: number }[] }) {
  const top = Math.max(...days.map(d => d.m)), [at, setAt] = useState(days.findIndex(d => d.m === top)), n = days.length, d = days[at];
  const H = 250, x = (i: number) => ((i + .5) / n) * 1000, y = (m: number) => H - (m / top) * (H - 26);
  const p = days.map((v, i) => [x(i), y(v.m)]), line = `M0 ${p[0][1] + 14} C ${p[0][0] / 2} ${p[0][1] + 10} ${p[0][0] / 2} ${p[0][1]} ${p[0][0]} ${p[0][1]}` + p.slice(1).map(([a, b], i) => { const [c, e] = p[i], m = (a + c) / 2; return ` C ${m} ${e} ${m} ${b} ${a} ${b}`; }).join('') + ` S 990 ${p[n - 1][1] + 10} 1000 ${p[n - 1][1] + 14}`;
  return <section className="ridge" aria-label="How high you go each day">
    <div className="ridge-say" aria-live="polite"><h2>Day {at + 1}: {d.title}</h2><p>{d.text}</p><b>{d.m.toLocaleString('en-IN')} m{d.m === top ? ', the highest point of the trip' : ''}</b></div>
    <div className="ridge-map"><svg viewBox={`0 0 1000 ${H}`} preserveAspectRatio="none" aria-hidden="true"><path d={`${line} V${H} H0 Z`} fill="var(--deep)" /><path d={line} fill="none" stroke="#8cc7ca" strokeWidth="2.5" vectorEffect="non-scaling-stroke" /></svg>
      {days.map((v, i) => <button type="button" key={i} aria-pressed={i === at} aria-label={`Day ${i + 1}, ${v.title}, ${v.m} metres`} onClick={() => setAt(i)} style={{ left: `${(i / n) * 100}%`, width: `${100 / n}%` }}><i style={{ top: `calc(var(--h) * ${(y(v.m) / H).toFixed(4)})` }} /><span><em>Day </em>{i + 1}</span></button>)}</div></section>;
}
