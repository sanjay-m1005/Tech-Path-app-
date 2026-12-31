import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { PortalProvider } from './context/PortalContext';
import { ScheduleProvider } from './context/ScheduleContext';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <PortalProvider>
        <ScheduleProvider>
          <App />
        </ScheduleProvider>
      </PortalProvider>
    </BrowserRouter>
  </StrictMode>
);
