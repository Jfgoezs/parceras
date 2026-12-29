import { useCallback, useEffect, useState } from 'react';
import { Button, Empty, Result, Spin } from 'antd';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { Link } from 'react-router-dom';
import Alertas, { Destacado } from '../components/Dashboard/Alertas';
import { Comunas, MapaRiesgos, Oportunidades, SeguimientosPorMes } from '../components/Dashboard/Graficas';
import StatsCards from '../components/Dashboard/StatsCards';
import { dashboardAPI, mensajeError } from '../services/api';
import '../components/Dashboard/Dashboard.css';

dayjs.extend(relativeTime);

const Actividad = ({ actividad }) => (
  <section className="tarjeta">
    <h2 style={{ marginBottom: '0.75rem' }}>Actividad reciente</h2>
    {actividad.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Aún no hay actividad" />}
    <ul className="actividad">
      {actividad.map(({ id, ruta, texto, detalle, fecha }) => (
        <li key={id}>
          <Link to={ruta}><span>{texto}<small>{detalle}</small></span><time dateTime={fecha}>{dayjs(fecha).fromNow()}</time></Link>
        </li>
      ))}
    </ul>
  </section>
);

const DashboardPage = () => {
  const [panel, setPanel] = useState(null);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState('todas');

  const cargar = useCallback(async () => {
    setError('');
    try {
      setPanel((await dashboardAPI.get()).data);
    } catch (fallo) {
      setError(mensajeError(fallo, 'No se pudo cargar el panel'));
    }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  if (error) return <Result status="warning" title={error} extra={<Button type="primary" onClick={cargar}>Reintentar</Button>} />;
  if (!panel) return <div className="loading-container"><Spin size="large" /></div>;

  const { stats, alertas, actividad, graficas } = panel;
  return (
    <div className="panel">
      <Destacado alertas={alertas} filtro={filtro} onFiltrar={setFiltro} />
      <StatsCards stats={stats} />
      <Alertas alertas={alertas} filtro={filtro} />
      <div className="pila">
        <SeguimientosPorMes meses={graficas.meses} />
        <Actividad actividad={actividad} />
      </div>
      <MapaRiesgos riesgos={graficas.riesgos} meses={graficas.meses} />
      <div className="pila">
        <Oportunidades estados={graficas.estados} />
        <Comunas comunas={graficas.comunas} />
      </div>
    </div>
  );
};

export default DashboardPage;
