import { ArrowLeftOutlined, SearchOutlined, TeamOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Empty, Space, Spin, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useDatosComunes } from '../../hooks/useDatosComunes';
import ParceraSelector from './ParceraSelector';

const { Title, Text } = Typography;

/** Marco común de caracterización, seguimientos y oportunidades: primero elegir la parcera, después su contenido. */
const PaginaParcera = ({ seccion, titulo, icono, descripcion, seleccion, resumen, extra, children }) => {
  const navigate = useNavigate();
  const { etiqueta } = useDatosComunes();
  const { documento, parcera, loading } = seleccion;

  if (!documento) {
    return (
      <div>
        <div style={{ marginBottom: '24px' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/dashboard')}>Volver al inicio</Button>
          <Title level={3} style={{ margin: '16px 0 0 0' }}><span style={{ color: 'var(--rosa)' }}>{icono}</span> {titulo}</Title>
          <Text type="secondary">Selecciona una parcera para {descripcion}</Text>
        </div>
        <Card>
          <ParceraSelector onChange={(valor) => navigate(`/${seccion}/${valor}`)} placeholder="Busca por documento, nombre o comuna..." />
          <Empty
            image={<SearchOutlined style={{ fontSize: '48px', color: '#d9d9d9' }} />}
            styles={{ image: { height: 80 } }}
            style={{ padding: '60px 20px' }}
            description={<Text type="secondary">Usa el selector de arriba para elegir una parcera</Text>}
          >
            <Button type="primary" onClick={() => navigate('/parceras')} icon={<TeamOutlined />}>Ver todas las Parceras</Button>
          </Empty>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <Space wrap>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(`/${seccion}`)}>Cambiar Parcera</Button>
          <Button icon={<TeamOutlined />} onClick={() => navigate('/parceras')}>Ver todas las Parceras</Button>
        </Space>
        <Title level={3} style={{ margin: '16px 0 0 0' }}><span style={{ color: 'var(--rosa)' }}>{icono}</span> {titulo} - {parcera?.nombre_completo ?? 'Cargando...'}</Title>
        <Text type="secondary">Documento: {documento}{resumen && ` | ${resumen}`}</Text>
      </div>
      <Card>
        {loading ? <div className="loading-container"><Spin size="large" /></div> : (
          <>
            <Alert
              type={parcera.archivada_at ? 'warning' : 'info'}
              showIcon
              style={{ marginBottom: '24px' }}
              title={
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Text strong>{parcera.nombre_completo}{parcera.archivada_at && ' (archivada: solo lectura)'}</Text>
                    <div style={{ fontSize: '12px', color: 'var(--vino-suave)' }}>
                      Edad: {parcera.edad ?? 'N/A'} | Comuna: {etiqueta('comuna', parcera.comuna) ?? 'N/A'} | Teléfono: {parcera.telefono ?? 'N/A'} | Psicólogo: {parcera.psicologo_nombre}
                    </div>
                  </div>
                  <Space wrap>{extra}</Space>
                </div>
              }
            />
            {children}
          </>
        )}
      </Card>
    </div>
  );
};

export default PaginaParcera;
