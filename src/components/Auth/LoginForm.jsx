import { useState } from 'react';
import { ArrowRightOutlined } from '@ant-design/icons';
import { Button, Form, Input, Popover, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ACCESOS_DEMO } from '../../../shared/dominio';
import { authAPI, mensajeError } from '../../services/api';
import { authService } from '../../services/auth';
import './LoginForm.css';

const LoginForm = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const entrar = async (credenciales) => {
    setLoading(true);
    try {
      const { data } = await authAPI.login(credenciales);
      authService.saveSession(data.token, data.user);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      message.error(mensajeError(error, 'Error al iniciar sesión. Intenta de nuevo.'));
      setLoading(false);
    }
  };

  const accesos = (
    <div className="accesos">
      {ACCESOS_DEMO.map(({ usuario, clave, descripcion, detalle }) => (
        <button key={usuario} type="button" disabled={loading} onClick={() => entrar({ email: usuario, password: clave })}>
          <span><strong>{descripcion}</strong>{detalle}</span>
          <ArrowRightOutlined />
        </button>
      ))}
      <p>Los datos son ficticios y no se guardan cambios.</p>
    </div>
  );

  return (
    <main className="entrada">
      <p className="entrada-lema">Acompañamiento psicosocial a mujeres</p>
      <h1>Parceras</h1>

      <div className="entrada-demo">
        <p>Seguimientos, riesgos y oportunidades de cada mujer en un solo lugar.</p>
        <Popover content={accesos} title="¿Cómo quieres entrar?" trigger="click" placement="topLeft">
          <Button type="primary" size="large" loading={loading}>Probar la demo</Button>
        </Popover>
      </div>

      <section className="entrada-ingreso">
        <h2>Inicia sesión</h2>
        <Form name="login" layout="vertical" size="large" requiredMark={false} onFinish={entrar} disabled={loading}>
          <Form.Item name="email" label="Usuario o correo" rules={[{ required: true, whitespace: true, message: 'Escribe tu usuario o correo' }]}>
            <Input autoComplete="username" />
          </Form.Item>
          <Form.Item name="password" label="Contraseña" rules={[{ required: true, message: 'Escribe tu contraseña' }]}>
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>Entrar</Button>
        </Form>
      </section>
    </main>
  );
};

export default LoginForm;
