import { useState } from 'react';
import { EditOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Form, Input, InputNumber, Modal, Select, Space, Switch, Table, Tag, Typography, message } from 'antd';
import { CATALOGOS } from '../../shared/dominio';
import { useDatosComunes } from '../hooks/useDatosComunes';
import { catalogosAPI, mensajeError } from '../services/api';

const COLORES = ['default', 'magenta', 'red', 'volcano', 'orange', 'gold', 'lime', 'green', 'cyan', 'blue', 'geekblue', 'purple'];
// Únicos catálogos cuyo color se muestra en la aplicación
const CON_COLOR = ['tipo_oportunidad'];

const CatalogosPage = () => {
  const { catalogos, recargar } = useDatosComunes();
  const [catalogo, setCatalogo] = useState('comuna');
  const [editando, setEditando] = useState(null); // null: cerrado, 'nuevo' o el valor
  const [saving, setSaving] = useState(false);
  const usaColor = CON_COLOR.includes(catalogo);

  const guardar = async (accion) => {
    setSaving(true);
    try {
      await accion();
      message.success('Catálogo actualizado');
      setEditando(null);
      await recargar();
    } catch (error) {
      message.error(mensajeError(error, 'Error al guardar el catálogo'));
    } finally {
      setSaving(false);
    }
  };

  const onFinish = ({ codigo, orden, ...datos }) => {
    if (orden != null) datos.orden = orden;
    return guardar(() => (editando === 'nuevo' ? catalogosAPI.create({ ...datos, catalogo, codigo }) : catalogosAPI.update(editando.id, datos)));
  };

  const columnas = [
    { title: 'Orden', dataIndex: 'orden', width: 90 },
    { title: 'Etiqueta', dataIndex: 'etiqueta', render: (v, i) => (usaColor ? <Tag color={i.color ?? 'default'}>{v}</Tag> : v) },
    { title: 'Código', dataIndex: 'codigo', width: 220 },
    { title: 'Activo', dataIndex: 'activo', width: 100, render: (v, i) => <Switch checked={v} disabled={saving} aria-label={`Activar ${i.etiqueta}`} onChange={(activo) => guardar(() => catalogosAPI.update(i.id, { activo }))} /> },
    { title: 'Acciones', width: 100, render: (_, i) => <Button size="small" icon={<EditOutlined />} aria-label={`Editar ${i.etiqueta}`} onClick={() => setEditando(i)} /> },
  ];

  return (
    <div>
      <Typography.Title level={2} style={{ marginTop: 0 }}>Catálogos</Typography.Title>
      <Typography.Paragraph type="secondary">
        Opciones de los formularios. Al desactivar una, deja de ofrecerse pero se conserva en los registros que ya la usan.
      </Typography.Paragraph>
      <Space wrap style={{ marginBottom: '16px' }}>
        <Select
          aria-label="Catálogo"
          size="large"
          style={{ width: 300 }}
          value={catalogo}
          onChange={setCatalogo}
          showSearch={{ optionFilterProp: 'label' }}
          options={Object.entries(CATALOGOS).map(([value, label]) => ({ value, label }))}
        />
        <Button type="primary" size="large" icon={<PlusOutlined />} onClick={() => setEditando('nuevo')}>Nuevo valor</Button>
      </Space>
      <Table dataSource={catalogos[catalogo]} columns={columnas} rowKey="id" size="middle" pagination={{ pageSize: 25, hideOnSinglePage: true }} scroll={{ x: 650 }} />
      <Modal title={editando === 'nuevo' ? `Nuevo valor en ${CATALOGOS[catalogo]}` : 'Editar valor'} open={!!editando} onCancel={() => setEditando(null)} footer={null} destroyOnHidden>
        {editando && (
          <Form layout="vertical" size="large" initialValues={editando === 'nuevo' ? {} : editando} onFinish={onFinish}>
            <Form.Item name="etiqueta" label="Etiqueta" rules={[{ required: true, whitespace: true, message: 'La etiqueta es requerida' }]}><Input maxLength={200} /></Form.Item>
            <Form.Item name="codigo" label="Código" extra="No se puede cambiar después" rules={editando === 'nuevo' ? [{ required: true, pattern: /^[A-Za-z0-9_]{1,20}$/, message: 'Hasta 20 letras, números o guion bajo' }] : []}>
              <Input disabled={editando !== 'nuevo'} />
            </Form.Item>
            <Form.Item name="orden" label="Orden"><InputNumber min={0} max={9999} precision={0} style={{ width: '100%' }} /></Form.Item>
            {usaColor && (
              <Form.Item name="color" label="Color">
                <Select options={COLORES.map((c) => ({ value: c, label: <Tag color={c}>{c}</Tag> }))} />
              </Form.Item>
            )}
            <Space style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button onClick={() => setEditando(null)}>Cancelar</Button>
              <Button type="primary" htmlType="submit" loading={saving}>Guardar</Button>
            </Space>
          </Form>
        )}
      </Modal>
    </div>
  );
};

export default CatalogosPage;
