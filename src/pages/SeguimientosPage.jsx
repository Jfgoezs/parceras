import { useState } from 'react';
import { CalendarOutlined, DeleteOutlined, DownloadOutlined, EditOutlined, PaperClipOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, Card, Checkbox, Col, DatePicker, Empty, Form, InputNumber, List, Modal, Popconfirm, Row, Select, Space, Table, Tag, Tooltip, Typography, Upload, message } from 'antd';
import dayjs from 'dayjs';
import { MAX_EVIDENCIA_BYTES, RIESGOS, TIPOS_EVIDENCIA } from '../../shared/dominio';
import PaginaParcera from '../components/Shared/PaginaParcera';
import { useDatosComunes } from '../hooks/useDatosComunes';
import { useParceraSeleccionada } from '../hooks/useParceraSeleccionada';
import { mensajeError, seguimientosAPI } from '../services/api';

const { Text } = Typography;
const cargar = (documento) => seguimientosAPI.getByParcera(documento).then((r) => r.data);
const riesgosDe = (seguimiento) => RIESGOS.filter((r) => seguimiento[r.campo]);
const fecha = (valor) => dayjs(valor).format('DD/MM/YYYY');

const SeguimientoForm = ({ seguimiento, parcera, onClose, onSaved }) => {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const { opcionesProfesional } = useDatosComunes();
  const iniciales = seguimiento
    ? { ...seguimiento, fecha_acompanamiento: dayjs(seguimiento.fecha_acompanamiento) }
    : { fecha_acompanamiento: dayjs(), profesional_psicosocial: parcera.psicologo_nombre };

  const alCambiar = (cambio) => {
    if (cambio.ninguna) form.setFieldsValue(Object.fromEntries(RIESGOS.map((r) => [r.campo, false])));
    else if (RIESGOS.some((r) => cambio[r.campo])) form.setFieldValue('ninguna', false);
  };

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      const banderas = ['familia_sin_comida_30dias', 'ninguna', ...RIESGOS.map((r) => r.campo)];
      const datos = {
        fecha_acompanamiento: values.fecha_acompanamiento.format('YYYY-MM-DD'),
        profesional_psicosocial: values.profesional_psicosocial ?? null,
        duracion_minutos: values.duracion_minutos ?? null,
        ...Object.fromEntries(banderas.map((b) => [b, !!values[b]])),
      };
      if (seguimiento) await seguimientosAPI.update(seguimiento.id, datos);
      else await seguimientosAPI.create(parcera.documento, datos);
      message.success(seguimiento ? 'Seguimiento actualizado exitosamente' : 'Seguimiento creado exitosamente');
      onSaved();
    } catch (error) {
      message.error(mensajeError(error, 'Error al guardar el seguimiento'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Form form={form} layout="vertical" size="large" initialValues={iniciales} onValuesChange={alCambiar} onFinish={handleSubmit}>
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item name="fecha_acompanamiento" label="Fecha de Acompañamiento" rules={[{ required: true, message: 'La fecha es requerida' }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="duracion_minutos" label="Duración (minutos)">
            <InputNumber min={0} max={480} precision={0} style={{ width: '100%' }} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item name="profesional_psicosocial" label="Profesional Psicosocial">
        <Select allowClear showSearch={{ optionFilterProp: 'label' }} placeholder="Selecciona el profesional" options={opcionesProfesional(seguimiento?.profesional_psicosocial)} />
      </Form.Item>
      <Form.Item name="familia_sin_comida_30dias" valuePropName="checked">
        <Checkbox>En los últimos 30 días la familia se quedó sin alguna comida por falta de dinero</Checkbox>
      </Form.Item>
      <Card title="Factores de Riesgo" size="small" style={{ marginBottom: '16px' }}>
        <Text type="secondary">Información para diagnóstico del programa, no para remisiones a otras entidades.</Text>
        <Row gutter={16} style={{ marginTop: '12px' }}>
          {[...RIESGOS, { campo: 'ninguna', etiqueta: 'Ninguna' }].map((r) => (
            <Col xs={24} sm={12} key={r.campo}>
              <Form.Item name={r.campo} valuePropName="checked" style={{ marginBottom: '8px' }}><Checkbox>{r.etiqueta}</Checkbox></Form.Item>
            </Col>
          ))}
        </Row>
      </Card>
      <Space style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Button type="primary" htmlType="submit" loading={saving}>{seguimiento ? 'Actualizar' : 'Crear'}</Button>
      </Space>
    </Form>
  );
};

const Evidencias = ({ seguimiento, soloLectura, onChanged }) => {
  const [uploading, setUploading] = useState(false);

  const ejecutar = async (accion, exito, respaldo) => {
    try {
      await accion();
      if (exito) message.success(exito);
      return true;
    } catch (error) {
      message.error(mensajeError(error, respaldo));
      return false;
    }
  };

  const subir = async (archivo) => {
    const extension = archivo.name.slice(archivo.name.lastIndexOf('.')).toLowerCase();
    if (!TIPOS_EVIDENCIA[extension]) message.error('Tipo de archivo no permitido');
    else if (archivo.size > MAX_EVIDENCIA_BYTES) message.error('El archivo supera los 10 MB');
    else {
      setUploading(true);
      if (await ejecutar(() => seguimientosAPI.addEvidencia(seguimiento.id, archivo), 'Evidencia subida exitosamente', 'Error al subir la evidencia')) onChanged();
      setUploading(false);
    }
  };

  return (
    <>
      <List
        dataSource={seguimiento.evidencias}
        rowKey="id"
        locale={{ emptyText: 'Este seguimiento no tiene archivos' }}
        renderItem={(e) => (
          <List.Item actions={[
            <Button key="d" type="text" icon={<DownloadOutlined />} aria-label={`Descargar ${e.nombre_original}`} onClick={() => ejecutar(() => seguimientosAPI.downloadEvidencia(e), null, 'No se pudo descargar el archivo')} />,
            !soloLectura && (
              <Popconfirm key="x" title="¿Eliminar este archivo?" okText="Eliminar" cancelText="Cancelar" onConfirm={async () => {
                if (await ejecutar(() => seguimientosAPI.removeEvidencia(e.id), 'Archivo eliminado', 'Error al eliminar el archivo')) onChanged();
              }}>
                <Button type="text" danger icon={<DeleteOutlined />} aria-label={`Eliminar ${e.nombre_original}`} />
              </Popconfirm>
            ),
          ].filter(Boolean)}>
            <List.Item.Meta title={e.nombre_original} description={`${Math.max(1, Math.round(e.tamanio_bytes / 1024))} KB · ${fecha(e.created_at)}`} />
          </List.Item>
        )}
      />
      {!soloLectura && (
        <div style={{ textAlign: 'center', paddingTop: '16px' }}>
          <Upload beforeUpload={(archivo) => { subir(archivo); return false; }} showUploadList={false} accept={Object.keys(TIPOS_EVIDENCIA).join(',')}>
            <Button icon={<UploadOutlined />} loading={uploading} size="large">Subir archivo</Button>
          </Upload>
          <Text type="secondary" style={{ display: 'block', marginTop: '12px' }}>Imágenes, PDF, Word o TXT (máx. 10 MB)</Text>
        </div>
      )}
    </>
  );
};

const SeguimientosPage = () => {
  const seleccion = useParceraSeleccionada('seguimientos', cargar);
  const { parcera, recargar } = seleccion;
  const seguimientos = seleccion.datos ?? [];
  const [editando, setEditando] = useState(null); // null: cerrado, 'nuevo' o el seguimiento
  const [evidenciasDe, setEvidenciasDe] = useState(null);
  const conEvidencias = seguimientos.find((s) => s.id === evidenciasDe);
  const soloLectura = !!parcera?.archivada_at;

  const eliminar = async (id) => {
    try {
      await seguimientosAPI.remove(id);
      message.success('Seguimiento eliminado');
      recargar();
    } catch (error) {
      message.error(mensajeError(error, 'Error al eliminar el seguimiento'));
    }
  };

  const columnas = [
    { title: 'Fecha', dataIndex: 'fecha_acompanamiento', width: 120, sorter: (a, b) => a.fecha_acompanamiento.localeCompare(b.fecha_acompanamiento), render: fecha },
    { title: 'Profesional', dataIndex: 'profesional_psicosocial', width: 180, render: (v) => v ?? 'N/A' },
    { title: 'Duración', dataIndex: 'duracion_minutos', width: 100, render: (v) => (v ? `${v} min` : 'N/A') },
    {
      title: 'Riesgos',
      width: 140,
      render: (_, s) => {
        const riesgos = riesgosDe(s);
        if (!riesgos.length) return s.ninguna ? <Tag color="green">Sin riesgos</Tag> : <Tag>Sin registrar</Tag>;
        return <Tooltip title={riesgos.map((r) => r.etiqueta).join(', ')}><Tag color="red" tabIndex={0}>{riesgos.length} {riesgos.length === 1 ? 'riesgo' : 'riesgos'}</Tag></Tooltip>;
      },
    },
    {
      title: 'Evidencias',
      width: 130,
      render: (_, s) => <Button size="small" icon={<PaperClipOutlined />} onClick={() => setEvidenciasDe(s.id)}>{s.evidencias.length} {s.evidencias.length === 1 ? 'archivo' : 'archivos'}</Button>,
    },
    !soloLectura && {
      title: 'Acciones',
      width: 110,
      render: (_, s) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} aria-label="Editar seguimiento" onClick={() => setEditando(s)} />
          <Popconfirm title="¿Eliminar este seguimiento y sus archivos?" okText="Eliminar" cancelText="Cancelar" onConfirm={() => eliminar(s.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} aria-label="Eliminar seguimiento" />
          </Popconfirm>
        </Space>
      ),
    },
  ].filter(Boolean);

  return (
    <PaginaParcera
      seccion="seguimientos"
      titulo="Seguimientos"
      icono={<CalendarOutlined style={{ color: '#1890ff' }} />}
      descripcion="ver o crear seguimientos"
      seleccion={seleccion}
      resumen={`Total seguimientos: ${seguimientos.length}`}
      extra={!soloLectura && <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditando('nuevo')}>Nuevo Seguimiento</Button>}
    >
      <Table
        dataSource={seguimientos}
        columns={columnas}
        rowKey="id"
        pagination={{ pageSize: 10, hideOnSinglePage: true }}
        size="middle"
        scroll={{ x: 780 }}
        locale={{ emptyText: <Empty description="Esta parcera no tiene seguimientos registrados aún" /> }}
      />
      <Modal title={editando === 'nuevo' ? 'Nuevo Seguimiento' : 'Editar Seguimiento'} open={!!editando} onCancel={() => setEditando(null)} footer={null} width={700} destroyOnHidden>
        {editando && (
          <SeguimientoForm
            seguimiento={editando === 'nuevo' ? null : editando}
            parcera={parcera}
            onClose={() => setEditando(null)}
            onSaved={() => { setEditando(null); recargar(); }}
          />
        )}
      </Modal>
      <Modal title={conEvidencias && `Evidencias del ${fecha(conEvidencias.fecha_acompanamiento)}`} open={!!conEvidencias} onCancel={() => setEvidenciasDe(null)} footer={null} width={520}>
        {conEvidencias && <Evidencias seguimiento={conEvidencias} soloLectura={soloLectura} onChanged={recargar} />}
      </Modal>
    </PaginaParcera>
  );
};

export default SeguimientosPage;
