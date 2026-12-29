import { useState } from 'react';
import { ClockCircleOutlined, WarningOutlined } from '@ant-design/icons';
import { Badge, Button, Card, Empty, Tag } from 'antd';
import { Link } from 'react-router-dom';
import { DIAS_SIN_SEGUIMIENTO, RIESGOS } from '../../../shared/dominio';
import './Graficas.css';

const VISIBLES = 5;

const Alertas = ({ alertas }) => {
  const [todas, setTodas] = useState(false);
  return (
    <Card title={<>Requieren atención <Badge count={alertas.length} color="#a8071a" overflowCount={999} style={{ marginLeft: 8 }} /></>} className="grafica-tarjeta">
      <div className="grafica-nota">Con riesgos en su último seguimiento o más de {DIAS_SIN_SEGUIMIENTO} días sin acompañamiento.</div>
      {alertas.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Todas las parceras están al día" />}
      <ul className="alertas">
        {(todas ? alertas : alertas.slice(0, VISIBLES)).map(({ documento, nombre_completo: nombre, riesgos, dias, sin_seguimientos: sinSeguimientos }) => (
          <li key={documento}>
            <div className="cabecera">
              <Link to={`/parceras/${documento}`}><strong>{nombre}</strong></Link>
              <span style={{ color: '#595959', fontSize: '12px', whiteSpace: 'nowrap' }}>
                {sinSeguimientos ? 'Sin seguimientos' : `Hace ${dias} ${dias === 1 ? 'día' : 'días'}`}
              </span>
            </div>
            {dias > DIAS_SIN_SEGUIMIENTO && <Tag icon={<ClockCircleOutlined />} color="orange">{sinSeguimientos ? `Registrada hace ${dias} días` : 'Seguimiento vencido'}</Tag>}
            {riesgos.map((campo) => <Tag key={campo} icon={<WarningOutlined />} color="red">{RIESGOS.find((r) => r.campo === campo).etiqueta}</Tag>)}
          </li>
        ))}
      </ul>
      {alertas.length > VISIBLES && <Button type="link" onClick={() => setTodas(!todas)} style={{ padding: 0 }}>{todas ? 'Ver menos' : `Ver las ${alertas.length}`}</Button>}
    </Card>
  );
};

export default Alertas;
