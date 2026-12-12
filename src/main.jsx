import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './index.css';
import './gallerySliderEffect.css';
import './gallerySliderEffect.js';

const App = lazy(() => import('./App.jsx'));
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));
const LocationPage = lazy(() => import('./LocationPage.jsx'));
const ServicePage = lazy(() => import('./ServicePage.jsx'));
const StudioPage = lazy(() => import('./StudioPage.jsx'));
const GuidePage = lazy(() => import('./GuidePage.jsx'));

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/admin/*" element={<AdminApp />} />
          <Route path="/services/:slug/" element={<ServicePage />} />
          <Route path="/studio/" element={<StudioPage />} />
          <Route path="/guides/:slug/" element={<GuidePage />} />
          <Route path="/locations/:slug/" element={<LocationPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </React.StrictMode>
);
