import { Outlet, useNavigate } from 'react-router-dom';
import { Alert, Layout, Typography, Space, Dropdown, Avatar } from 'antd';
import { 
  LogoutOutlined,
  TagsOutlined,
  TeamOutlined,
  UserOutlined
} from '@ant-design/icons';
import { DatosComunesProvider } from '../../hooks/useDatosComunes';
import { authService } from '../../services/auth';
import './MainLayout.css';

const { Header, Content } = Layout;
const { Title } = Typography;

const MainLayout = () => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();

  const userMenuItems = [
    ...(user?.rol === 'ADMIN' ? [
      { key: 'psicologos', icon: <TeamOutlined />, label: 'Psicólogos', onClick: () => navigate('/psicologos') },
      { key: 'catalogos', icon: <TagsOutlined />, label: 'Catálogos', onClick: () => navigate('/catalogos') },
      { type: 'divider' }
    ] : []),
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Cerrar Sesión',
      onClick: () => authService.logout()
    }
  ];

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      {/* Header simplificado y corregido */}
      <Header 
        style={{ 
          background: '#ffffff',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between', // ✅ Esto separa los elementos
          borderBottom: '1px solid #f0f0f0',
          height: '64px',
          lineHeight: '64px'
        }}
      >
        {/* Parte izquierda: PARCERAS centrado visualmente */}
        <div style={{ 
          position: 'absolute', // ✅ Posición absoluta para centrar exactamente
          left: '50%',
          transform: 'translateX(-50%)'
        }}>
          <Title 
            level={3} 
            style={{ 
              margin: 0,
              color: '#db75ac',
              fontWeight: 600,
              cursor: 'pointer',
              userSelect: 'none',
              lineHeight: '64px' // ✅ Misma altura que el header
            }}
            onClick={() => navigate('/dashboard')}
          >
            PARCERAS
          </Title>
        </div>

        {/* Parte derecha: Usuario en una sola línea */}
        <Space 
          size="middle" 
          style={{ 
            marginLeft: 'auto', // ✅ Empuja a la derecha
            display: 'flex',
            alignItems: 'center'
          }}
        >
          <div className="nombre-usuario" style={{ 
            textAlign: 'right',
            lineHeight: '1.2', // ✅ Line-height más pequeño
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}>
            <div style={{ 
              fontSize: '12px', 
              color: '#8c8c8c',
              whiteSpace: 'nowrap' // ✅ Evita salto de línea
            }}>
              Hola,
            </div>
            <div style={{ 
              fontSize: '14px', 
              fontWeight: 500,
              whiteSpace: 'nowrap', // ✅ Evita salto de línea
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '150px' // ✅ Ancho máximo para nombres largos
            }}>
              {user?.nombre_completo || 'Usuario'}
            </div>
          </div>
          
          <Dropdown 
            menu={{ items: userMenuItems }} 
            placement="bottomRight"
            trigger={['click']}
          >
            <Avatar 
              role="button"
              tabIndex={0}
              aria-label="Menú de usuario"
              icon={<UserOutlined />}
              style={{ 
                backgroundColor: '#db75ac',
                cursor: 'pointer',
                border: '2px solid #ffffff',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                flexShrink: 0 // ✅ Evita que se encoja
              }}
            />
          </Dropdown>
        </Space>
      </Header>

      {/* Contenido principal */}
      <Content
        style={{
          margin: '24px',
          padding: 0,
          minHeight: 'calc(100vh - 112px)'
        }}
      >
        <div
          className="contenido"
          style={{
            padding: '24px',
            background: '#ffffff',
            borderRadius: '8px',
            minHeight: '100%',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}
        >
          {user?.solo_lectura && (
            <Alert
              className="no-imprimir"
              type="info"
              showIcon
              style={{ marginBottom: '24px' }}
              title={`Estás viendo la demo como ${user.rol === 'ADMIN' ? 'administrador' : 'usuario (psicólogo)'}. Puedes explorar todo, pero no guardar cambios.`}
            />
          )}
          <DatosComunesProvider>
            <Outlet />
          </DatosComunesProvider>
        </div>
      </Content>
    </Layout>
  );
};

export default MainLayout;