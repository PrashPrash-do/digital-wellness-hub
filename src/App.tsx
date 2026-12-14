import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { vitals, keys, next, isOut, type Sample } from './sim';
import Trace, { ecg, pleth, breath } from './Trace';

const seed = () => { const out: Sample[] = []; for (let i = 59; i >= 0; i--) out.push({ ...next(out[out.length - 1], false), t: Date.now() - i * 1000 }); return out; };
const time = (t: number) => new Date(t).toLocaleTimeString('en-IN');

function Spark({ values, color }: { values: number[]; color: string }) {
  const min = Math.min(...values), span = Math.max(...values) - min || 1;
  return <svg viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke={color} strokeWidth="1.8" vectorEffect="non-scaling-stroke" points={values.map((v, i) => `${i / (values.length - 1) * 120},${30 - (v - min) / span * 28}`).join(' ')} /></svg>;
}

export default function App() {
  const [data, setData] = useState<Sample[]>(seed);
  const [running, setRunning] = useState(true);
  const [episode, setEpisode] = useState(false);
  const [sound, setSound] = useState(false);
  const [log, setLog] = useState<{ t: number; text: string }[]>([]);
  const [order, setOrder] = useState(keys);
  const [boot, setBoot] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => { const id = setTimeout(() => setBoot(false), 1700); return () => clearTimeout(id); }, []);
  const now = data[data.length - 1];
  const out = keys.filter((k) => isOut(k, now[k]));
  const was = useRef(new Set<string>());
  const audio = useRef<AudioContext>();

  const wanted = [...keys].sort((a, b) => +isOut(b, now[b]) - +isOut(a, now[a]));
  useEffect(() => {
    if (wanted.join() === order.join()) return;
    const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    const move = () => flushSync(() => setOrder(wanted));
    if (d.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) d.startViewTransition(move); else move();
  }, [wanted.join()]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setData((d) => [...d.slice(-119), next(d[d.length - 1], episode)]), 1000);
    return () => clearInterval(id);
  }, [running, episode]);

  useEffect(() => {
    const fresh = out.filter((k) => !was.current.has(k));
    was.current = new Set(out);
    if (!fresh.length) return;
    setLog((l) => [...fresh.map((k) => ({ t: now.t, text: `${vitals[k].label} ${now[k] > vitals[k].hi ? 'high' : 'low'}: ${now[k]} ${vitals[k].unit}` })), ...l].slice(0, 30));
    if (sound && audio.current) { const a = audio.current, o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = .06; o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + .18); }
  }, [now.t]);

  const csv = () => {
    const rows = ['time,' + keys.join(','), ...data.map((s) => [new Date(s.t).toISOString(), ...keys.map((k) => s[k])].join(','))];
    const url = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'vitals.csv' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const channels = [
    { k: 'hr' as const, wave: ecg, perMin: now.hr, name: 'ECG' },
    { k: 'spo2' as const, wave: pleth, perMin: now.hr, name: 'Pulse wave' },
    { k: 'resp' as const, wave: breath, perMin: now.resp, name: 'Breathing' },
  ];

  return (
    <main>
      {boot && <div className="boot" aria-hidden="true"><svg viewBox="0 0 300 80"><path d="M0 45h80l12-9 12 9h22l10 22 14-58 14 48 8-12h24c10 0 16-18 26-18s14 18 26 18h52" /></svg><p>Running self-test</p></div>}
      <header>
        <div><h1>Vitals monitor</h1><p>Simulated readings for a sample patient. Not a medical device.</p></div>
        <div className="controls">
          <button onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Resume'}</button>
          <button className="hot" aria-pressed={episode} onClick={() => { setEpisode(!episode); setRunning(true); }}>{episode ? 'End episode' : 'Simulate an episode'}</button>
          <button aria-pressed={sound} onClick={() => { audio.current ??= new AudioContext(); setSound(!sound); }}>Alarm sound {sound ? 'on' : 'off'}</button>
          <button onClick={csv}>Export CSV</button>
        </div>
      </header>

      <section className={`screen ${out.length ? 'alarm' : ''}`} aria-label="Live monitor">
        <div className="banner" role="status">{out.length ? `Check patient: ${out.map((k) => vitals[k].label.toLowerCase()).join(', ')} out of range` : 'All readings in range'}<span>Patient P-12345 {running ? time(now.t) : 'paused'}</span></div>
        {channels.map((c) => (
          <div className="channel" key={c.k} style={{ color: vitals[c.k].color }}>
            <div className="wave"><b>{c.name}</b><Trace wave={c.wave} perMin={c.perMin} color={vitals[c.k].color} running={running} label={`${c.name} waveform`} /></div>
            <div className={`big ${isOut(c.k, now[c.k]) ? 'bad' : ''}`}><span>{vitals[c.k].label}</span><strong>{now[c.k]}</strong><small>{vitals[c.k].unit}, normal {vitals[c.k].lo} to {vitals[c.k].hi}</small></div>
          </div>
        ))}
      </section>

      <section className="cards">
        {order.map((k) => (
          <article key={k} style={{ viewTransitionName: `v-${k}` }} className={isOut(k, now[k]) ? 'bad' : ''}>
            <h2>{vitals[k].label}</h2>
            <p><strong>{now[k].toFixed(vitals[k].dp)}</strong> {vitals[k].unit}</p>
            <Spark values={data.slice(-60).map((s) => s[k])} color="#4a6472" />
            <small>{isOut(k, now[k]) ? 'Out of range' : 'Normal'}, last minute {Math.min(...data.slice(-60).map((s) => s[k]))} to {Math.max(...data.slice(-60).map((s) => s[k]))}</small>
          </article>
        ))}
      </section>

      <section className="log">
        <h2>Alarm history</h2>
        {!log.length && <p>No alarms yet. Use "Simulate an episode" to see how they appear.</p>}
        <ul>{log.map((e, i) => <li key={`${e.t}-${i}`}><time>{time(e.t)}</time>{e.text}</li>)}</ul>
      </section>
      <footer>A portfolio demo built by Prashanth Gowda S.</footer>
    </main>
  );
}
