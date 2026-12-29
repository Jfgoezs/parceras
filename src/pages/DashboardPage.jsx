import { useState, useEffect } from 'react';
import { Row, Col, Card, Empty, Typography, Space, Spin, Button, message } from 'antd';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useNavigate } from 'react-router-dom';
import { dashboardAPI, mensajeError } from '../services/api';
import Alertas from '../components/Dashboard/Alertas';
import Graficas, { SeguimientosPorMes } from '../components/Dashboard/Graficas';
import StatsCards from '../components/Dashboard/StatsCards';
import { 
  TeamOutlined, 
  FileTextOutlined, 
  CalendarOutlined, 
  GiftOutlined,
  ArrowRightOutlined,
  UserAddOutlined
} from '@ant-design/icons';

const { Text } = Typography;
dayjs.extend(relativeTime);

const DashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    parceras: 0,
    caracterizaciones: 0,
    seguimientos: 0,
    oportunidades: 0
  });
  const [actividad, setActividad] = useState([]);
  const [panel, setPanel] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const { data } = await dashboardAPI.get();
      setStats(data.stats);
      setActividad(data.actividad);
      setPanel(data);
    } catch (error) {
      message.error(mensajeError(error, 'Error al cargar el dashboard'));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        textAlign: 'center', 
        padding: '100px 20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <Spin size="large" />
        <Text type="secondary" style={{ marginTop: '16px' }}>
          Cargando dashboard...
        </Text>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      {/* Cards de estadísticas */}
      <div style={{ marginBottom: '40px' }}>
        <StatsCards stats={stats} />
      </div>

      {panel && (
        <>
          <Row gutter={[24, 24]} style={{ marginBottom: '24px' }}>
            <Col xs={24} lg={12}><Alertas alertas={panel.alertas} /></Col>
            <Col xs={24} lg={12}><SeguimientosPorMes meses={panel.graficas.meses} /></Col>
          </Row>
          <Graficas graficas={panel.graficas} />
        </>
      )}

      {/* Acciones rápidas */}
      <Row gutter={[24, 24]} style={{ marginBottom: '40px' }}>
        <Col xs={24} md={12}>
          <Card 
            title={
              <Space>
                <TeamOutlined style={{ color: '#db75ac' }} />
                <span>Gestión de Parceras</span>
              </Space>
            }
            style={{ 
              borderRadius: '12px',
              border: '1px solid #f0f0f0',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}
            extra={
              <Button 
                type="link" 
                icon={<ArrowRightOutlined />}
                onClick={() => navigate('/parceras')}
              >
                Ver todas
              </Button>
            }
          >
            <Space orientation="vertical" style={{ width: '100%' }}>
              <Button 
                type="primary" 
                block 
                size="large"
                icon={<UserAddOutlined />}
                onClick={() => navigate('/parceras', { state: { nueva: true } })}
                style={{ 
                  marginBottom: '12px',
                  height: '48px',
                  borderRadius: '8px'
                }}
              >
                Registrar Nueva Parcera
              </Button>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: '1fr 1fr', 
                gap: '12px',
                marginTop: '16px'
              }}>
                <Card 
                  size="small" 
                  hoverable
                  onClick={() => navigate('/caracterizacion')}
                  style={{ textAlign: 'center', borderRadius: '8px' }}
                >
                  <FileTextOutlined style={{ fontSize: '24px', color: '#52c41a', marginBottom: '8px' }} />
                  <div style={{ fontSize: '12px', fontWeight: '500' }}>Caracterización</div>
                </Card>
                <Card 
                  size="small" 
                  hoverable
                  onClick={() => navigate('/seguimientos')}
                  style={{ textAlign: 'center', borderRadius: '8px' }}
                >
                  <CalendarOutlined style={{ fontSize: '24px', color: '#1890ff', marginBottom: '8px' }} />
                  <div style={{ fontSize: '12px', fontWeight: '500' }}>Seguimientos</div>
                </Card>
                <Card 
                  size="small" 
                  hoverable
                  onClick={() => navigate('/oportunidades')}
                  style={{ textAlign: 'center', borderRadius: '8px' }}
                >
                  <GiftOutlined style={{ fontSize: '24px', color: '#faad14', marginBottom: '8px' }} />
                  <div style={{ fontSize: '12px', fontWeight: '500' }}>Oportunidades</div>
                </Card>
                <Card 
                  size="small" 
                  hoverable
                  onClick={() => navigate('/parceras')}
                  style={{ textAlign: 'center', borderRadius: '8px' }}
                >
                  <TeamOutlined style={{ fontSize: '24px', color: '#db75ac', marginBottom: '8px' }} />
                  <div style={{ fontSize: '12px', fontWeight: '500' }}>Lista Completa</div>
                </Card>
              </div>
            </Space>
          </Card>
        </Col>
        
        <Col xs={24} md={12}>
          <Card 
            title="Actividad Reciente"
            style={{ 
              borderRadius: '12px',
              border: '1px solid #f0f0f0',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }}
          >
            <Space orientation="vertical" style={{ width: '100%' }}>
              {actividad.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Aún no hay actividad" />}
              {actividad.map((item) => (
                <div 
                  key={item.id}
                  role="link"
                  tabIndex={0}
                  onClick={() => navigate(item.ruta)}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(item.ruta)}
                  style={{ 
                    padding: '12px', 
                    cursor: 'pointer',
                    borderBottom: '1px solid #f0f0f0',
                    borderRadius: '6px',
                    transition: 'background-color 0.3s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fafafa'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Text strong style={{ fontSize: '14px' }}>{item.texto}</Text>
                    <Text type="secondary" style={{ fontSize: '12px' }}>{dayjs(item.fecha).fromNow()}</Text>
                  </div>
                  <Text type="secondary" style={{ fontSize: '12px' }}>{item.detalle}</Text>
                </div>
              ))}
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Footer informativo */}
      <div style={{ 
        textAlign: 'center', 
        padding: '24px',
        marginTop: '40px',
        borderTop: '1px solid #f0f0f0'
      }}>
        <Text type="secondary" style={{ fontSize: '14px' }}>
          Sistema desarrollado para el acompañamiento integral de mujeres
        </Text>
        <div style={{ marginTop: '8px' }}>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            © {new Date().getFullYear()} PARCERAS - Todos los derechos reservados
          </Text>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;