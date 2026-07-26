import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { MainLayout } from './app/layouts/main-layout/MainLayout';
import { MainProvider } from './app/providers/MainProvider';
import './index.css';
import { Jobs } from './pages/jobs/Jobs';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MainProvider>
      <BrowserRouter>
        <MainLayout>
          <Routes>
            <Route path='/' element={<Jobs />} />
            <Route path='*' element={<Navigate to='/' replace />} />
          </Routes>
        </MainLayout>
      </BrowserRouter>
    </MainProvider>
  </StrictMode>
);
