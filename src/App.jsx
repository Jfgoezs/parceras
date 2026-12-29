import { Suspense, lazy } from 'react';
import { ConfigProvider, Spin } from 'antd';
import esES from 'antd/locale/es_ES';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import PrivateRoute from './components/Layout/PrivateRoute';
import LoginPage from './pages/LoginPage';

const MainLayout = lazy(() => import('./components/Layout/MainLayout'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ParcerasPage = lazy(() => import('./pages/ParcerasPage'));
const ParceraFichaPage = lazy(() => import('./pages/ParceraFichaPage'));
const CaracterizacionPage = lazy(() => import('./pages/CaracterizacionPage'));
const SeguimientosPage = lazy(() => import('./pages/SeguimientosPage'));
const OportunidadesPage = lazy(() => import('./pages/OportunidadesPage'));
const PsicologosPage = lazy(() => import('./pages/PsicologosPage'));
const CatalogosPage = lazy(() => import('./pages/CatalogosPage'));

dayjs.locale('es');

const theme = {
  token: {
    colorPrimary: '#db75ac',
    borderRadius: 6,
    colorBgContainer: '#ffffff',
  },
};

const App = () => (
  <ConfigProvider locale={esES} theme={theme}>
    <BrowserRouter>
      <Suspense fallback={<div className="loading-container"><Spin size="large" /></div>}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="parceras" element={<ParcerasPage />} />
            <Route path="parceras/:documento" element={<ParceraFichaPage />} />
            <Route path="caracterizacion/:documento?" element={<CaracterizacionPage />} />
            <Route path="seguimientos/:documento?" element={<SeguimientosPage />} />
            <Route path="oportunidades/:documento?" element={<OportunidadesPage />} />
            <Route path="psicologos" element={<PrivateRoute soloAdmin><PsicologosPage /></PrivateRoute>} />
            <Route path="catalogos" element={<PrivateRoute soloAdmin><CatalogosPage /></PrivateRoute>} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  </ConfigProvider>
);

export default App;
