import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext.js';
import { SocketProvider } from './context/SocketContext.js';
import { NotificationProvider } from './context/NotificationContext.js'; // IMPORT
import { ToastContainer } from 'react-toastify'; // IMPORT TOAST
import 'react-toastify/dist/ReactToastify.css'; // IMPORT TOAST CSS

// Import Bootstrap CSS
import 'bootstrap/dist/css/bootstrap.min.css';
// Import custom "Professional Blue" styles
import './App.css';
// Import Animate.css for subtle animations
import 'animate.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        {/* NotificationProvider MUST be outside SocketProvider */}
        <NotificationProvider>
          <SocketProvider>
            <App />
            <ToastContainer 
              position="bottom-right"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="light"
            />
          </SocketProvider>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);