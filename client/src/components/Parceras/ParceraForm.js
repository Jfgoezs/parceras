import React from 'react';
import { Form, Input, InputNumber, Select, DatePicker, Button, Row, Col, Space } from 'antd';
import { authService } from '../../services/auth';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

const ParceraForm = ({ initialValues, onSubmit, onCancel }) => {
  const [form] = Form.useForm();
  const user = authService.getCurrentUser();

  // Establecer valores iniciales
  React.useEffect(() => {
    if (initialValues) {
      const values = {
        ...initialValues,
        fecha_nacimiento: initialValues.fecha_nacimiento 
          ? dayjs(initialValues.fecha_nacimiento) 
          : null
      };
      form.setFieldsValue(values);
    } else {
      form.resetFields();
      // Si es psicólogo, establecer su documento automáticamente
      if (user?.rol === 'PSICOLOGO') {
        form.setFieldValue('psicologo_documento', user.psicologo_documento);
      }
    }
  }, [initialValues, form, user]);

  const onFinish = (values) => {
    const formattedValues = {
      ...values,
      fecha_nacimiento: values.fecha_nacimiento 
        ? values.fecha_nacimiento.format('YYYY-MM-DD') 
        : null
    };
    onSubmit(formattedValues);
  };

  const tipoDocumentoOptions = [
    { value: 'CC', label: 'Cédula de Ciudadanía' },
    { value: 'CE', label: 'Cédula de Extranjería' },
    { value: 'TI', label: 'Tarjeta de Identidad' },
    { value: 'PA', label: 'Pasaporte' },
    { value: 'NIT', label: 'NIT' },
    { value: 'PEP', label: 'Permiso Especial de Permanencia' },
    { value: 'PPT', label: 'Permiso Por Protección Temporal' }
  ];

  const generoOptions = [
    { value: 'FEMENINO', label: 'Femenino' },
    { value: 'MASCULINO', label: 'Masculino' },
    { value: 'OTRO', label: 'Otro' },
    { value: 'NO_DICE', label: 'Prefiero no decirlo' }
  ];

  const escolaridadOptions = [
    { value: 'NINGUNA', label: 'Ninguna' },
    { value: 'PRIMARIA_INCOMPLETA', label: 'Primaria incompleta' },
    { value: 'PRIMARIA_COMPLETA', label: 'Primaria completa' },
    { value: 'SECUNDARIA_INCOMPLETA', label: 'Secundaria incompleta' },
    { value: 'SECUNDARIA_COMPLETA', label: 'Secundaria completa' },
    { value: 'TECNICO', label: 'Técnico' },
    { value: 'TECNOLOGO', label: 'Tecnólogo' },
    { value: 'UNIVERSITARIO_INCOMPLETO', label: 'Universitario incompleto' },
    { value: 'UNIVERSITARIO_COMPLETO', label: 'Universitario completo' },
    { value: 'POSGRADO', label: 'Posgrado' }
  ];

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      size="large"
    >
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="documento"
            label="Documento"
            rules={[
              { required: true, message: 'El documento es requerido' },
              { pattern: /^[0-9]+$/, message: 'Solo números permitidos' }
            ]}
          >
            <Input 
              placeholder="Número de documento" 
              disabled={!!initialValues}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="tipo_documento"
            label="Tipo de Documento"
            initialValue="CC"
            rules={[{ required: true, message: 'Selecciona el tipo de documento' }]}
          >
            <Select placeholder="Selecciona tipo de documento">
              {tipoDocumentoOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="nombre_completo"
            label="Nombre Completo"
            rules={[{ required: true, message: 'El nombre completo es requerido' }]}
          >
            <Input placeholder="Nombre y apellidos completos" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <Form.Item
            name="fecha_nacimiento"
            label="Fecha de Nacimiento"
          >
            <DatePicker 
              style={{ width: '100%' }} 
              format="YYYY-MM-DD"
              placeholder="Selecciona fecha"
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name="edad"
            label="Edad"
          >
            <InputNumber 
              min={0} 
              max={120} 
              style={{ width: '100%' }} 
              placeholder="Edad" 
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name="genero"
            label="Género"
          >
            <Select placeholder="Selecciona género">
              {generoOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="telefono"
            label="Teléfono"
          >
            <Input placeholder="Número de teléfono" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="telefono_emergencia"
            label="Teléfono de Emergencia"
          >
            <Input placeholder="Teléfono de contacto en emergencias" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="correo"
            label="Correo Electrónico"
            rules={[
              { type: 'email', message: 'Email no válido' }
            ]}
          >
            <Input placeholder="correo@ejemplo.com" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="nacionalidad"
            label="Nacionalidad"
          >
            <Input placeholder="Nacionalidad" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="direccion"
            label="Dirección"
          >
            <Input placeholder="Dirección completa" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <Form.Item
            name="barrio"
            label="Barrio"
          >
            <Input placeholder="Barrio" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name="comuna"
            label="Comuna"
          >
            <Input placeholder="Comuna" />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item
            name="sector"
            label="Sector"
          >
            <Input placeholder="Sector" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="numero_hijos"
            label="Número de Hijos"
            initialValue={0}
          >
            <InputNumber 
              min={0} 
              max={20} 
              style={{ width: '100%' }} 
              placeholder="Número de hijos" 
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="parcera_referente"
            label="Parcera Referente"
          >
            <Input placeholder="Nombre de la parcera referente" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            name="escolaridad"
            label="Escolaridad"
          >
            <Select placeholder="Selecciona nivel de escolaridad">
              {escolaridadOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col span={12}>
          {user?.rol === 'ADMIN' && (
            <Form.Item
              name="psicologo_documento"
              label="Documento del Psicólogo"
              rules={[{ required: true, message: 'El psicólogo es requerido' }]}
            >
              <Input placeholder="Documento del psicólogo asignado" />
            </Form.Item>
          )}
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="emprendimiento"
            label="Emprendimiento"
          >
            <TextArea 
              rows={2} 
              placeholder="Describe el emprendimiento actual (si aplica)" 
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={24}>
          <Form.Item
            name="oportunidad_acercada"
            label="Oportunidad Acercada"
          >
            <TextArea 
              rows={2} 
              placeholder="Describe la oportunidad que se le acercó" 
            />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item>
        <Space style={{ float: 'right' }}>
          <Button onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="primary" htmlType="submit">
            {initialValues ? 'Actualizar' : 'Crear'}
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default ParceraForm;