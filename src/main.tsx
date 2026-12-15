import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';
createRoot(document.getElementById('root')!).render(<App />);
document.addEventListener('pointermove', (e) => { const t = (e.target as Element).closest?.<HTMLElement>('article, .log'); if (!t) return; const r = t.getBoundingClientRect(); t.style.setProperty('--mx', e.clientX - r.x + 'px'); t.style.setProperty('--my', e.clientY - r.y + 'px'); });
