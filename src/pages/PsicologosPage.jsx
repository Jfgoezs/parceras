import { useCallback, useEffect, useState } from 'react';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Col, Form, Input, Modal, Popconfirm, Row, Select, Space, Table, Typography, message } from 'antd';
import { errorDocumento } from '../../shared/dominio';
import { useDatosComunes } from '../hooks/useDatosComunes';
import { mensajeError, psicologosAPI } from '../services/api';

const PsicologoForm = ({ psicologo, onClose, onSaved }) => {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const { opciones } = useDatosComunes();

  const onFinish = async ({ password, ...datos }) => {
    setSaving(true);
    try {
      if (password) datos.password = password;
      if (psicologo) await psicologosAPI.update(psicologo.documento, datos);
      else await psicologosAPI.create(datos);
      message.success('Psicólogo guardado exitosamente');
      onSaved();
    } catch (error) {
      message.error(mensajeError(error, 'Error al guardar el psicólogo'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Form form={form} layout="vertical" size="large" initialValues={psicologo ?? { tipo_documento: 'CC' }} onFinish={onFinish}>
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item name="tipo_documento" label="Tipo de Documento">
            <Select disabled={!!psicologo} options={opciones('tipo_documento', psicologo?.tipo_documento)} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="documento" label="Documento" dependencies={['tipo_documento']} rules={psicologo ? [] : [
            { required: true, message: 'El documento es requerido' },
            ({ getFieldValue }) => ({ validator: (_, v) => { const e = v && errorDocumento(getFieldValue('tipo_documento'), v); return e ? Promise.reject(new Error(e)) : Promise.resolve(); } }),
          ]}>
            <Input disabled={!!psicologo} />
          </Form.Item>
        </Col>
        <Col span={24}>
          <Form.Item name="nombre_completo" label="Nombre Completo" rules={[{ required: true, whitespace: true, message: 'El nombre es requerido' }]}><Input maxLength={200} /></Form.Item>
        </Col>
        <Col xs={24} sm={12}><Form.Item name="telefono" label="Teléfono"><Input maxLength={20} /></Form.Item></Col>
        <Col xs={24} sm={12}><Form.Item name="especialidad" label="Especialidad"><Input maxLength={100} /></Form.Item></Col>
        <Col xs={24} sm={12}>
          <Form.Item name="email" label="Correo de acceso" rules={[{ required: true, type: 'email', message: 'Ingresa un correo válido' }]}><Input autoComplete="off" /></Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="password" label={psicologo ? 'Nueva contraseña (opcional)' : 'Contraseña'} rules={[{ required: !psicologo, message: 'La contraseña es requerida' }, { min: 8, message: 'Mínimo 8 caracteres' }]}>
            <Input.Password autoComplete="new-password" maxLength={72} />
          </Form.Item>
        </Col>
      </Row>
      <Space style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Button type="primary" htmlType="submit" loading={saving}>{psicologo ? 'Actualizar' : 'Crear'}</Button>
      </Space>
    </Form>
  );
};

const PsicologosPage = () => {
  const { recargar: recargarComunes } = useDatosComunes();
  const [psicologos, setPsicologos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editando, setEditando] = useState(null); // null: cerrado, 'nuevo' o el psicólogo

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      setPsicologos((await psicologosAPI.getAll()).data);
    } catch (error) {
      message.error(mensajeError(error, 'Error al cargar los psicólogos'));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);

  const actualizar = () => { cargar(); recargarComunes(); };

  const eliminar = async (documento) => {
    try {
      await psicologosAPI.remove(documento);
      message.success('Psicólogo eliminado');
      actualizar();
    } catch (error) {
      message.error(mensajeError(error, 'Error al eliminar el psicólogo'));
    }
  };

  const columnas = [
    { title: 'Documento', dataIndex: 'documento', width: 130 },
    { title: 'Nombre', dataIndex: 'nombre_completo', sorter: (a, b) => a.nombre_completo.localeCompare(b.nombre_completo) },
    { title: 'Correo', dataIndex: 'email' },
    { title: 'Teléfono', dataIndex: 'telefono', width: 130 },
    { title: 'Especialidad', dataIndex: 'especialidad' },
    { title: 'Parceras', dataIndex: 'total_parceras', width: 100, sorter: (a, b) => a.total_parceras - b.total_parceras },
    {
      title: 'Acciones',
      width: 110,
      render: (_, p) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} aria-label={`Editar ${p.nombre_completo}`} onClick={() => setEditando(p)} />
          <Popconfirm title="¿Eliminar este psicólogo y su usuario?" okText="Eliminar" cancelText="Cancelar" onConfirm={() => eliminar(p.documento)}>
            <Button size="small" danger icon={<DeleteOutlined />} aria-label={`Eliminar ${p.nombre_completo}`} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', marginBottom: '16px' }}>
        <Typography.Title level={2} style={{ margin: 0 }}>Psicólogos</Typography.Title>
        <Button type="primary" size="large" icon={<PlusOutlined />} onClick={() => setEditando('nuevo')}>Nuevo Psicólogo</Button>
      </div>
      <Table dataSource={psicologos} columns={columnas} rowKey="documento" loading={loading} scroll={{ x: 900 }} pagination={{ hideOnSinglePage: true }} />
      <Modal title={editando === 'nuevo' ? 'Nuevo Psicólogo' : 'Editar Psicólogo'} open={!!editando} onCancel={() => setEditando(null)} footer={null} width={640} destroyOnHidden>
        {editando && <PsicologoForm psicologo={editando === 'nuevo' ? null : editando} onClose={() => setEditando(null)} onSaved={() => { setEditando(null); actualizar(); }} />}
      </Modal>
    </div>
  );
};

export default PsicologosPage;
