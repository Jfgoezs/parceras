import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import esES from 'antd/locale/es_ES';
import './App.css';

// Layout y componentes
import MainLayout from './components/Layout/MainLayout';
import PrivateRoute from './components/Layout/PrivateRoute';

// Páginas
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ParcerasPage from './pages/ParcerasPage';
import CaracterizacionPage from './pages/CaracterizacionPage';
import SeguimientosPage from './pages/SeguimientosPage';
import OportunidadesPage from './pages/OportunidadesPage';

// Configuración del tema Ant Design
const theme = {
  token: {
    colorPrimary: '#db75ac',
    borderRadius: 6,
    colorBgContainer: '#ffffff',
  },
};

function App() {
  return (
    <ConfigProvider locale={esES} theme={theme}>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/" element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="parceras" element={<ParcerasPage />} />
            <Route path="caracterizacion/:documento?" element={<CaracterizacionPage />} />
            <Route path="seguimientos/:documento?" element={<SeguimientosPage />} />
            <Route path="oportunidades/:documento?" element={<OportunidadesPage />} />
          </Route>
        </Routes>
      </Router>
    </ConfigProvider>
  );
}

export default App;