import {createRoot} from 'react-dom/client';
import DemoApp from './DemoApp';
import '../styles.css';

const local=import.meta.env.DEV&&['localhost','127.0.0.1'].includes(window.location.hostname);
createRoot(document.getElementById('root')!).render(local?<DemoApp/>:<p>La demostración solo está disponible en desarrollo local.</p>);
