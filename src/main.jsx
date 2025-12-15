import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

console.log('🚀 main.jsx starting...');

const rootElement = document.getElementById('root');

if (!rootElement) {
  console.error('❌ No #root element found!');
  document.body.innerHTML = '<h1 style="color:red;padding:40px;">ERROR: No root element</h1>';
} else {
  const root = createRoot(rootElement);
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
  console.log('✅ React app rendered');
}