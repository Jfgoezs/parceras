import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Spin } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { authAPI } from '../../services/api';
import { authService } from '../../services/auth';
import './LoginForm.css';

const { Title } = Typography;

const LoginForm = () => {
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const response = await authAPI.login(values);
      const { token, user } = response.data;
      
      authService.saveSession(token, user);
      message.success('Inicio de sesión exitoso');
      
      // Redireccionar después de 1 segundo
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1000);
    } catch (error) {
      console.error('Login error:', error);
      message.error(
        error.response?.data?.error || 
        'Error al iniciar sesión. Verifica tus credenciales.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <Card className="login-card">
        <div className="login-header">
          <Title level={2} style={{ color: '#db75ac', marginBottom: '8px' }}>
            PARCERAS
          </Title>
          <p style={{ color: '#8c8c8c', marginBottom: '32px' }}>
            Sistema de Gestión de Acompañamiento Psicosocial
          </p>
        </div>
        
        <Form
          name="login"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          size="large"
        >
          <Form.Item
            name="email"
            rules={[
              { required: true, message: 'Por favor ingresa tu email' },
              { type: 'email', message: 'Email no válido' }
            ]}
          >
            <Input
              prefix={<UserOutlined />}
              placeholder="Email"
              disabled={loading}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: 'Por favor ingresa tu contraseña' }
            ]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Contraseña"
              disabled={loading}
            />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              style={{ height: '48px' }}
            >
              {loading ? <Spin size="small" /> : 'Iniciar Sesión'}
            </Button>
          </Form.Item>
        </Form>
        
        <div className="login-footer">
          <p style={{ color: '#8c8c8c', fontSize: '12px', textAlign: 'center' }}>
            Sistema desarrollado para el acompañamiento integral de mujeres
          </p>
        </div>
      </Card>
    </div>
  );
};

export default LoginForm;