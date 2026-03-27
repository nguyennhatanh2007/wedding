import React from 'react';
import ReactDOM from 'react-dom/client';
import AOS from 'aos';
import App from './App';
import './index.css';
import 'aos/dist/aos.css';

AOS.init({
  duration: 900,
  easing: 'ease-out-cubic',
  once: true,
  offset: 40,
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
