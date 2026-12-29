import { Suspense, lazy } from 'react';
import { ConfigProvider, Spin } from 'antd';
import esES from 'antd/locale/es_ES';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import '@fontsource-variable/rethink-sans';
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

// Mismos colores que index.css: aquí van en hexadecimal porque Ant Design calcula variantes con ellos
const VINO = '#330716';
const ROSA = '#d9346a';
const theme = {
  token: {
    colorPrimary: ROSA,
    colorLink: '#c02259',
    colorText: VINO,
    colorTextBase: VINO,
    colorTextSecondary: '#79525f',
    colorTextTertiary: '#79525f',
    colorTextDescription: '#79525f',
    colorTextPlaceholder: '#8a6774',
    colorBorder: '#e6c9d1',
    colorBorderSecondary: '#f3dfe4',
    colorBgLayout: '#fff4f5',
    colorError: '#b3173a',
    colorErrorBg: '#fdeaee',
    colorErrorBorder: '#efb3c0',
    colorSuccess: '#2f7d4f',
    colorInfoBg: '#fff4f5',
    colorInfoBorder: '#f3dfe4',
    colorInfo: ROSA,
    fontFamily: "'Rethink Sans Variable', system-ui, sans-serif",
    fontSize: 15,
    borderRadius: 12,
    borderRadiusLG: 14,
  },
  components: {
    Button: { colorPrimary: VINO, colorPrimaryHover: '#5a1730', colorPrimaryActive: '#1f040d', primaryShadow: 'none', defaultShadow: 'none', borderRadius: 99, borderRadiusLG: 99, borderRadiusSM: 99, fontWeight: 600 },
    Card: { borderRadiusLG: 20, headerFontSize: 18 },
    Table: { headerBg: '#fff', headerSplitColor: 'transparent', rowHoverBg: '#fff8f9' },
    Modal: { borderRadiusLG: 24, titleFontSize: 20 },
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
