import { useState } from 'react';
import { DeleteOutlined, EditOutlined, GiftOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Col, DatePicker, Empty, Form, Input, Modal, Popconfirm, Row, Select, Space, Table, Tag, message } from 'antd';
import dayjs from 'dayjs';
import { ESTADOS_OPORTUNIDAD } from '../../shared/dominio';
import PaginaParcera from '../components/Shared/PaginaParcera';
import { useDatosComunes } from '../hooks/useDatosComunes';
import { useParceraSeleccionada } from '../hooks/useParceraSeleccionada';
import { mensajeError, oportunidadesAPI } from '../services/api';

const cargar = (documento) => oportunidadesAPI.getByParcera(documento).then((r) => r.data);
const fecha = (valor) => (valor ? dayjs(valor).format('DD/MM/YYYY') : '—');
const estadoDe = (codigo) => ESTADOS_OPORTUNIDAD.find((e) => e.codigo === codigo);

const OportunidadForm = ({ oportunidad, documento, onClose, onSaved }) => {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const { opciones } = useDatosComunes();
  const estado = Form.useWatch('estado', form);
  const iniciales = oportunidad
    ? { ...oportunidad, fecha_registro: dayjs(oportunidad.fecha_registro), fecha_cierre: oportunidad.fecha_cierre ? dayjs(oportunidad.fecha_cierre) : undefined }
    : { estado: 'pendiente', fecha_registro: dayjs() };

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      const datos = {
        ...values,
        origen: values.origen ?? null,
        fecha_registro: values.fecha_registro.format('YYYY-MM-DD'),
        fecha_cierre: values.fecha_cierre?.format('YYYY-MM-DD') ?? null,
      };
      if (oportunidad) await oportunidadesAPI.update(oportunidad.id, datos);
      else await oportunidadesAPI.create(documento, datos);
      message.success(oportunidad ? 'Oportunidad actualizada exitosamente' : 'Oportunidad creada exitosamente');
      onSaved();
    } catch (error) {
      message.error(mensajeError(error, 'Error al guardar la oportunidad'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Form form={form} layout="vertical" size="large" initialValues={iniciales} onFinish={handleSubmit}>
      <Form.Item name="tipo_oportunidad" label="Tipo de Oportunidad" rules={[{ required: true, message: 'El tipo es requerido' }]}>
        <Select placeholder="Selecciona el tipo" options={opciones('tipo_oportunidad', oportunidad?.tipo_oportunidad)} />
      </Form.Item>
      <Form.Item name="descripcion" label="Descripción" rules={[{ required: true, whitespace: true, message: 'La descripción es requerida' }]}>
        <Input.TextArea rows={4} maxLength={5000} placeholder="Describe la oportunidad" />
      </Form.Item>
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item name="estado" label="Estado">
            <Select options={ESTADOS_OPORTUNIDAD.map((e) => ({ value: e.codigo, label: e.etiqueta }))} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="origen" label="Origen"><Input maxLength={500} placeholder="Ej: Recomendación, búsqueda activa" /></Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="fecha_registro" label="Fecha de Registro" rules={[{ required: true, message: 'La fecha es requerida' }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
        </Col>
        {estado === 'cerrada' && (
          <Col xs={24} sm={12}>
            <Form.Item
              name="fecha_cierre"
              label="Fecha de Cierre"
              extra="Si la dejas vacía se usa la fecha de hoy"
              dependencies={['fecha_registro']}
              rules={[({ getFieldValue }) => ({
                validator: (_, valor) => (valor && valor.isBefore(getFieldValue('fecha_registro'), 'day') ? Promise.reject(new Error('No puede ser anterior al registro')) : Promise.resolve()),
              })]}
            >
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
            </Form.Item>
          </Col>
        )}
      </Row>
      <Space style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Button type="primary" htmlType="submit" loading={saving}>{oportunidad ? 'Actualizar' : 'Crear'}</Button>
      </Space>
    </Form>
  );
};

const OportunidadesPage = () => {
  const seleccion = useParceraSeleccionada('oportunidades', cargar);
  const { parcera, recargar } = seleccion;
  const oportunidades = seleccion.datos ?? [];
  const { etiqueta, color } = useDatosComunes();
  const [editando, setEditando] = useState(null); // null: cerrado, 'nueva' o la oportunidad
  const soloLectura = !!parcera?.archivada_at;
  const contar = (estado) => oportunidades.filter((o) => o.estado === estado).length;

  const eliminar = async (id) => {
    try {
      await oportunidadesAPI.remove(id);
      message.success('Oportunidad eliminada');
      recargar();
    } catch (error) {
      message.error(mensajeError(error, 'Error al eliminar la oportunidad'));
    }
  };

  const columnas = [
    { title: 'Tipo', dataIndex: 'tipo_oportunidad', width: 150, render: (v) => <Tag color={color('tipo_oportunidad', v)}>{etiqueta('tipo_oportunidad', v)}</Tag> },
    { title: 'Descripción', dataIndex: 'descripcion', ellipsis: true },
    {
      title: 'Estado',
      dataIndex: 'estado',
      width: 130,
      render: (v) => <Tag color={estadoDe(v)?.color}>{estadoDe(v)?.etiqueta ?? v}</Tag>,
      filters: ESTADOS_OPORTUNIDAD.map((e) => ({ text: e.etiqueta, value: e.codigo })),
      onFilter: (valor, o) => o.estado === valor,
    },
    { title: 'Registro', dataIndex: 'fecha_registro', width: 120, sorter: (a, b) => a.fecha_registro.localeCompare(b.fecha_registro), render: fecha },
    { title: 'Cierre', dataIndex: 'fecha_cierre', width: 120, render: fecha },
    { title: 'Origen', dataIndex: 'origen', width: 150, ellipsis: true },
    !soloLectura && {
      title: 'Acciones',
      width: 110,
      render: (_, o) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} aria-label="Editar oportunidad" onClick={() => setEditando(o)} />
          <Popconfirm title="¿Eliminar esta oportunidad?" okText="Eliminar" cancelText="Cancelar" onConfirm={() => eliminar(o.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} aria-label="Eliminar oportunidad" />
          </Popconfirm>
        </Space>
      ),
    },
  ].filter(Boolean);

  return (
    <PaginaParcera
      seccion="oportunidades"
      titulo="Oportunidades"
      icono={<GiftOutlined style={{ color: '#faad14' }} />}
      descripcion="ver o crear oportunidades"
      seleccion={seleccion}
      resumen={`Total oportunidades: ${oportunidades.length}`}
      extra={
        <>
          <Tag color="orange">{contar('pendiente')} pendientes</Tag>
          <Tag color="green">{contar('cerrada')} cerradas</Tag>
          {!soloLectura && <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditando('nueva')}>Nueva Oportunidad</Button>}
        </>
      }
    >
      <Table
        dataSource={oportunidades}
        columns={columnas}
        rowKey="id"
        pagination={{ pageSize: 10, hideOnSinglePage: true }}
        size="middle"
        scroll={{ x: 960 }}
        locale={{ emptyText: <Empty description="Esta parcera no tiene oportunidades registradas aún" /> }}
      />
      <Modal title={editando === 'nueva' ? 'Nueva Oportunidad' : 'Editar Oportunidad'} open={!!editando} onCancel={() => setEditando(null)} footer={null} width={600} destroyOnHidden>
        {editando && (
          <OportunidadForm
            oportunidad={editando === 'nueva' ? null : editando}
            documento={parcera.documento}
            onClose={() => setEditando(null)}
            onSaved={() => { setEditando(null); recargar(); }}
          />
        )}
      </Modal>
    </PaginaParcera>
  );
};

export default OportunidadesPage;
