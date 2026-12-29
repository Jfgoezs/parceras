import { useState } from 'react';
import { Form, Input, InputNumber, Select, DatePicker, Button, Row, Col, Space } from 'antd';
import dayjs from 'dayjs';
import { errorDocumento } from '../../../shared/dominio';
import { useDatosComunes } from '../../hooks/useDatosComunes';
import { authService } from '../../services/auth';

const { TextArea } = Input;
const selector = { allowClear: true, showSearch: { optionFilterProp: 'label' } };

const ParceraForm = ({ initialValues, onSubmit, onCancel }) => {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const { opciones, profesionales } = useDatosComunes();
  const fechaNacimiento = Form.useWatch('fecha_nacimiento', form);
  const iniciales = initialValues
    ? { ...initialValues, fecha_nacimiento: initialValues.fecha_nacimiento ? dayjs(initialValues.fecha_nacimiento) : null }
    : { tipo_documento: 'CC', numero_hijos: 0 };

  const onFinish = async (values) => {
    setSaving(true);
    // Los campos vaciados viajan como null para que la API los borre
    const datos = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v ?? null]));
    await onSubmit({
      ...datos,
      numero_hijos: values.numero_hijos ?? 0,
      fecha_nacimiento: values.fecha_nacimiento ? values.fecha_nacimiento.format('YYYY-MM-DD') : null,
      edad: values.fecha_nacimiento ? dayjs().diff(values.fecha_nacimiento, 'year') : (values.edad ?? null),
    });
    setSaving(false);
  };

  return (
    <Form
      form={form}
      initialValues={iniciales}
      layout="vertical"
      onFinish={onFinish}
      size="large"
    >
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="documento"
            label="Documento"
            rules={[
              { required: true, message: 'El documento es requerido' },
              ({ getFieldValue }) => ({
                validator: (_, valor) => {
                  const error = valor && errorDocumento(getFieldValue('tipo_documento'), valor);
                  return error ? Promise.reject(new Error(error)) : Promise.resolve();
                }
              })
            ]}
            dependencies={['tipo_documento']}
          >
            <Input 
              placeholder="Número de documento" 
              disabled={!!initialValues}
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="tipo_documento"
            label="Tipo de Documento"
            rules={[{ required: true, message: 'Selecciona el tipo de documento' }]}
          >
            <Select options={opciones('tipo_documento', initialValues?.tipo_documento)} />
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
        <Col xs={24} sm={8}>
          <Form.Item
            name="fecha_nacimiento"
            label="Fecha de Nacimiento"
          >
            <DatePicker 
              style={{ width: '100%' }} 
              format="DD/MM/YYYY"
              disabledDate={(d) => d.isAfter(dayjs())}
              placeholder="Selecciona fecha"
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={8}>
          {fechaNacimiento ? (
            <Form.Item label="Edad">
              <Input disabled value={dayjs().diff(fechaNacimiento, 'year')} aria-label="Edad calculada" />
            </Form.Item>
          ) : (
            <Form.Item name="edad" label="Edad">
              <InputNumber min={0} max={120} precision={0} style={{ width: '100%' }} placeholder="Edad" />
            </Form.Item>
          )}
        </Col>
        <Col xs={24} sm={8}>
          <Form.Item
            name="genero"
            label="Género"
          >
            <Select {...selector} placeholder="Selecciona género" options={opciones('genero', initialValues?.genero)} />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="telefono"
            label="Teléfono"
          >
            <Input placeholder="Número de teléfono" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="telefono_emergencia"
            label="Teléfono de Emergencia"
          >
            <Input placeholder="Teléfono de contacto en emergencias" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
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
        <Col xs={24} sm={12}>
          <Form.Item
            name="nacionalidad"
            label="Nacionalidad"
          >
            <Select {...selector} placeholder="Selecciona nacionalidad" options={opciones('nacionalidad', initialValues?.nacionalidad)} />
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
        <Col xs={24} sm={8}>
          <Form.Item
            name="barrio"
            label="Barrio"
          >
            <Input placeholder="Barrio" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={8}>
          <Form.Item
            name="comuna"
            label="Comuna"
          >
            <Select {...selector} placeholder="Selecciona comuna" options={opciones('comuna', initialValues?.comuna)} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={8}>
          <Form.Item
            name="sector"
            label="Sector"
          >
            <Input placeholder="Sector" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="numero_hijos"
            label="Número de Hijos"
          >
            <InputNumber 
              min={0} 
              max={20} 
              style={{ width: '100%' }} 
              placeholder="Número de hijos" 
            />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="parcera_referente"
            label="Parcera Referente"
          >
            <Input placeholder="Nombre de la parcera referente" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="escolaridad"
            label="Escolaridad"
          >
            <Select {...selector} placeholder="Selecciona nivel de escolaridad" options={opciones('escolaridad', initialValues?.escolaridad)} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          {authService.esAdmin() && (
            <Form.Item
              name="psicologo_documento"
              label="Psicólogo asignado"
              rules={[{ required: true, message: 'El psicólogo es requerido' }]}
            >
              <Select showSearch={{ optionFilterProp: 'label' }} placeholder="Selecciona el psicólogo" options={profesionales.map((p) => ({ value: p.documento, label: p.nombre_completo }))} />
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
        <Space style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="primary" htmlType="submit" loading={saving}>
            {initialValues ? 'Actualizar' : 'Crear'}
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

export default ParceraForm;