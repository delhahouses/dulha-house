import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Prevent unhandled promise rejections and errors from crashing the UI
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    const msg = event.message || '';
    if (msg.includes('websocket') || msg.includes('WebSocket') || msg.includes('HMR') || msg.includes('hmr')) {
      event.preventDefault();
      return;
    }
    console.warn('[Global Browser Error Captured]:', event.error || msg);
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reasonStr = String(event.reason?.message || event.reason || '');
    if (reasonStr.includes('websocket') || reasonStr.includes('WebSocket') || reasonStr.includes('HMR') || reasonStr.includes('hmr')) {
      event.preventDefault();
      return;
    }
    console.warn('[Global Unhandled Rejection Captured]:', event.reason);
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

