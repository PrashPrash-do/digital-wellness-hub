export type Key = 'hr' | 'spo2' | 'resp' | 'sys' | 'dia' | 'temp';
export interface Vital { label: string; unit: string; base: number; step: number; lo: number; hi: number; dp: number; color: string }
export const vitals: Record<Key, Vital> = {
  hr: { label: 'Heart rate', unit: 'bpm', base: 74, step: 2, lo: 60, hi: 100, dp: 0, color: '#3dfc9a' },
  spo2: { label: 'Oxygen saturation', unit: '%', base: 98, step: .5, lo: 94, hi: 100, dp: 0, color: '#38d9ff' },
  resp: { label: 'Breathing rate', unit: '/min', base: 15, step: .7, lo: 12, hi: 20, dp: 0, color: '#ffd84d' },
  sys: { label: 'Systolic pressure', unit: 'mmHg', base: 118, step: 2.5, lo: 90, hi: 130, dp: 0, color: '#ff9f68' },
  dia: { label: 'Diastolic pressure', unit: 'mmHg', base: 78, step: 1.8, lo: 60, hi: 85, dp: 0, color: '#ffb68a' },
  temp: { label: 'Temperature', unit: '°C', base: 36.8, step: .08, lo: 36.1, hi: 37.5, dp: 1, color: '#c7a6ff' },
};
export const keys = Object.keys(vitals) as Key[];
export type Sample = Record<Key, number> & { t: number };
const episodeTarget: Partial<Record<Key, number>> = { hr: 132, spo2: 89, resp: 26, sys: 142 };
export function next(prev: Sample | undefined, episode: boolean): Sample {
  const s = { t: Date.now() } as Sample;
  for (const k of keys) {
    const v = vitals[k];
    const goal = (episode && episodeTarget[k]) || v.base;
    const was = prev?.[k] ?? v.base;
    let n = was + (goal - was) * .22 + (Math.random() - .5) * v.step;
    if (k === 'spo2') n = Math.min(100, n);
    s[k] = +n.toFixed(v.dp);
  }
  return s;
}
export const isOut = (k: Key, n: number) => n < vitals[k].lo || n > vitals[k].hi;
