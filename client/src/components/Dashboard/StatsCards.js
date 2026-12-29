import React from 'react';
import { Card, Row, Col, Typography } from 'antd';
import { 
  TeamOutlined, 
  FileTextOutlined, 
  CalendarOutlined, 
  GiftOutlined 
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;

const StatsCards = ({ stats }) => {
  const navigate = useNavigate();
  
  const cardData = [
    {
      title: 'Parceras',
      value: stats.parceras || 0,
      icon: <TeamOutlined style={{ color: '#db75ac', fontSize: '32px' }} />,
      color: '#db75ac',
      description: 'Mujeres registradas',
      route: '/parceras'
    },
    {
      title: 'Caracterización',
      value: stats.caracterizaciones || 0,
      icon: <FileTextOutlined style={{ color: '#52c41a', fontSize: '32px' }} />,
      color: '#52c41a',
      description: 'Formularios completados',
      route: '/caracterizacion'
    },
    {
      title: 'Seguimientos',
      value: stats.seguimientos || 0,
      icon: <CalendarOutlined style={{ color: '#1890ff', fontSize: '32px' }} />,
      color: '#1890ff',
      description: 'Acompañamientos',
      route: '/seguimientos'
    },
    {
      title: 'Oportunidades',
      value: stats.oportunidades || 0,
      icon: <GiftOutlined style={{ color: '#faad14', fontSize: '32px' }} />,
      color: '#faad14',
      description: 'Oportunidades activas',
      route: '/oportunidades'
    }
  ];

  const handleCardClick = (route) => {
    navigate(route);
  };

  return (
    <>
      <Title level={4} style={{ marginBottom: '24px', color: '#595959' }}>
        Resumen General
      </Title>
      <Row gutter={[24, 24]}>
        {cardData.map((card, index) => (
          <Col xs={24} sm={12} md={6} key={index}>
            <Card 
              className="stats-card" 
              hoverable
              onClick={() => handleCardClick(card.route)}
              style={{ 
                cursor: 'pointer',
                transition: 'all 0.3s',
                border: '1px solid #f0f0f0',
                borderRadius: '12px',
                height: '100%',
                textAlign: 'center',
                padding: '20px'
              }}
              bodyStyle={{ padding: 0 }}
            >
              <div style={{ 
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%'
              }}>
                <div style={{ 
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: `${card.color}15`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '16px'
                }}>
                  {card.icon}
                </div>
                
                <div style={{ 
                  fontSize: '36px', 
                  fontWeight: 'bold',
                  color: card.color,
                  marginBottom: '8px',
                  lineHeight: 1
                }}>
                  {card.value}
                </div>
                
                <Text strong style={{ 
                  fontSize: '16px',
                  color: '#262626',
                  marginBottom: '8px'
                }}>
                  {card.title}
                </Text>
                
                <Text type="secondary" style={{ 
                  fontSize: '12px',
                  marginBottom: '16px'
                }}>
                  {card.description}
                </Text>
                
                <div style={{ 
                  fontSize: '11px', 
                  color: card.color,
                  padding: '4px 12px',
                  background: `${card.color}10`,
                  borderRadius: '12px',
                  fontWeight: 500,
                  marginTop: 'auto'
                }}>
                  Click para gestionar
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </>
  );
};

export default StatsCards;