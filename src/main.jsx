import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { CartProvider } from './context/CartContext.jsx';
import { LanguageProvider } from './i18n/LanguageContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { readRestaurantCache } from './api/restaurant-cache.js';
import { applyThemeFromRestaurant } from './api/theme.js';
import './index.css';

// Apply the cached restaurant theme BEFORE React renders the first paint,
// so subsequent reloads never flash the default orange palette.
applyThemeFromRestaurant(readRestaurantCache());

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>
);
