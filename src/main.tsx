import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { useStore } from './services/store';

const root = createRoot(document.getElementById('root')!);
// Render dopiero po odczycie danych, żeby domyślny stan ich nie nadpisał.
const start = () => root.render(<App />);
if (useStore.persist.hasHydrated()) start();
else useStore.persist.onFinishHydration(start);
