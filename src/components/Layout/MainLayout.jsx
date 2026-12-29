import { useState } from 'react';
import { CalendarOutlined, FileTextOutlined, GiftOutlined, HomeOutlined, LogoutOutlined, MenuOutlined, PlusOutlined, TagsOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons';
import { Button, Drawer, Tooltip } from 'antd';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { DatosComunesProvider } from '../../hooks/useDatosComunes';
import { authService } from '../../services/auth';
import ParceraSelector from '../Shared/ParceraSelector';
import './MainLayout.css';

const SECCIONES = [
  ['/dashboard', 'Inicio', HomeOutlined],
  ['/parceras', 'Parceras', TeamOutlined],
  ['/caracterizacion', 'Caracterización', FileTextOutlined],
  ['/seguimientos', 'Seguimientos', CalendarOutlined],
  ['/oportunidades', 'Oportunidades', GiftOutlined],
];
const ADMINISTRACION = [
  ['/psicologos', 'Psicólogos', UserOutlined],
  ['/catalogos', 'Catálogos', TagsOutlined],
];

const Menu = ({ user, alNavegar }) => {
  const enlaces = (lista) => lista.map(([ruta, titulo, Icono]) => (
    <NavLink key={ruta} to={ruta} onClick={alNavegar}><Icono /> {titulo}</NavLink>
  ));
  return (
    <nav className="menu" aria-label="Principal">
      <Link to="/dashboard" className="marca" onClick={alNavegar}>Parceras</Link>
      {enlaces(SECCIONES)}
      {user?.rol === 'ADMIN' && <><h2>Administración</h2>{enlaces(ADMINISTRACION)}</>}
      <div className="menu-cuenta">
        <div>
          <strong>{user?.nombre_completo || 'Usuario'}</strong>
          <p>{user?.rol === 'ADMIN' ? 'Administración' : 'Psicología'}</p>
        </div>
        <Tooltip title="Cerrar sesión">
          <Button type="text" shape="circle" icon={<LogoutOutlined />} aria-label="Cerrar sesión" onClick={authService.logout} />
        </Tooltip>
      </div>
    </nav>
  );
};

const AVISO = 'Demo con datos ficticios, sin guardar cambios';

const MainLayout = () => {
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);
  const user = authService.getCurrentUser();

  return (
    <div className="marco">
      <aside className="lateral vidrio no-imprimir"><Menu user={user} /></aside>
      <Drawer open={abierto} onClose={() => setAbierto(false)} placement="left" size={288} closable={false} styles={{ body: { padding: '1.5rem 0.85rem 1rem' } }}>
        <Menu user={user} alNavegar={() => setAbierto(false)} />
      </Drawer>

      <div>
        <DatosComunesProvider>
          <header className="barra vidrio no-imprimir">
            <Button className="abrir-menu" type="text" shape="circle" icon={<MenuOutlined />} aria-label="Abrir menú" onClick={() => setAbierto(true)} />
            <Link to="/dashboard" className="marca">Parceras</Link>
            <ParceraSelector compacto placeholder="Buscar una parcera" onChange={(documento) => navigate(`/parceras/${documento}`)} />
            {user?.solo_lectura && <span className="aviso">{AVISO}</span>}
            <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/parceras', { state: { nueva: Date.now() } })}>Nueva parcera</Button>
          </header>
          <main className="contenido">
            {/* En celular la barra no tiene espacio para el aviso */}
            {user?.solo_lectura && <p className="aviso no-imprimir">{AVISO}</p>}
            <Outlet />
          </main>
        </DatosComunesProvider>
      </div>
    </div>
  );
};

export default MainLayout;
