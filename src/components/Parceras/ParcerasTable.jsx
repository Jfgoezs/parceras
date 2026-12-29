import { useCallback, useEffect, useState } from 'react';
import { CalendarOutlined, DeleteOutlined, EditOutlined, EyeOutlined, FileTextOutlined, GiftOutlined, PlusOutlined, UndoOutlined } from '@ant-design/icons';
import { Button, Input, Modal, Popconfirm, Space, Switch, Table, Tag, Tooltip, message } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import { etiquetaParcera } from '../../../shared/dominio';
import { useDatosComunes } from '../../hooks/useDatosComunes';
import { mensajeError, parcerasAPI } from '../../services/api';
import { authService } from '../../services/auth';
import ParceraDetail from './ParceraDetail';
import ParceraForm from './ParceraForm';

const SECCIONES = [
  { ruta: 'caracterizacion', titulo: 'Caracterización', icono: <FileTextOutlined />, color: '#52c41a' },
  { ruta: 'seguimientos', titulo: 'Seguimientos', icono: <CalendarOutlined />, color: '#1890ff' },
  { ruta: 'oportunidades', titulo: 'Oportunidades', icono: <GiftOutlined />, color: '#faad14' },
];

const ParcerasTable = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { catalogos, etiqueta } = useDatosComunes();
  const esAdmin = authService.esAdmin();
  const [parceras, setParceras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [archivadas, setArchivadas] = useState(false);
  const [editando, setEditando] = useState(state?.nueva ? 'nueva' : null); // null: cerrado, 'nueva' o la parcera
  const [detalle, setDetalle] = useState(null);

  const loadParceras = useCallback(async () => {
    setLoading(true);
    try {
      setParceras((await parcerasAPI.getAll(archivadas)).data);
    } catch (error) {
      message.error(mensajeError(error, 'Error al cargar las parceras'));
    } finally {
      setLoading(false);
    }
  }, [archivadas]);
  useEffect(() => { loadParceras(); }, [loadParceras]);

  const comuna = (p) => etiqueta('comuna', p.comuna) ?? '';
  const filtradas = parceras.filter((p) => `${p.documento} ${p.nombre_completo} ${comuna(p)}`.toLowerCase().includes(busqueda.trim().toLowerCase()));

  const handleSubmit = async (values) => {
    try {
      if (editando === 'nueva') await parcerasAPI.create(values);
      else await parcerasAPI.update(editando.documento, values);
      message.success(editando === 'nueva' ? 'Parcera creada exitosamente' : 'Parcera actualizada exitosamente');
      setEditando(null);
      loadParceras();
    } catch (error) {
      message.error(mensajeError(error, 'Error al guardar la parcera'));
    }
  };

  const cambiarArchivo = async (accion, exito) => {
    try {
      await accion();
      message.success(exito);
      loadParceras();
    } catch (error) {
      message.error(mensajeError(error, 'No se pudo completar la acción'));
    }
  };

  const boton = (titulo, props) => (
    <Tooltip title={titulo}><Button type="text" size="small" aria-label={titulo} {...props} /></Tooltip>
  );

  const columnas = [
    { title: 'Documento', dataIndex: 'documento', width: 120, fixed: 'left', sorter: (a, b) => a.documento.localeCompare(b.documento) },
    { title: 'Nombre Completo', dataIndex: 'nombre_completo', width: 200, sorter: (a, b) => a.nombre_completo.localeCompare(b.nombre_completo) },
    { title: 'Edad', dataIndex: 'edad', width: 80, sorter: (a, b) => (a.edad ?? 0) - (b.edad ?? 0), render: (v) => v ?? 'N/A' },
    { title: 'Teléfono', dataIndex: 'telefono', width: 120 },
    {
      title: 'Comuna',
      dataIndex: 'comuna',
      width: 180,
      render: (_, p) => comuna(p) || 'N/A',
      filters: catalogos.comuna.map((c) => ({ text: c.etiqueta, value: c.codigo })),
      filterSearch: true,
      onFilter: (valor, p) => p.comuna === valor,
    },
    { title: 'Sector', dataIndex: 'sector', width: 120 },
    { title: 'Hijos', dataIndex: 'numero_hijos', width: 80, sorter: (a, b) => a.numero_hijos - b.numero_hijos, render: (v) => <Tag color={v > 3 ? 'red' : v > 0 ? 'green' : 'default'}>{v}</Tag> },
    { title: 'Psicólogo', dataIndex: 'psicologo_nombre', width: 170 },
    { title: 'Estado', width: 110, render: (_, p) => { const { texto, color } = etiquetaParcera(p); return <Tag color={color}>{texto}</Tag>; } },
    {
      title: 'Acciones Rápidas',
      width: 150,
      render: (_, p) => <Space size="small">{SECCIONES.map((s) => <span key={s.ruta}>{boton(s.titulo, { icon: s.icono, style: { color: s.color }, onClick: () => navigate(`/${s.ruta}/${p.documento}`) })}</span>)}</Space>,
    },
    {
      title: 'Acciones',
      width: 120,
      fixed: 'right',
      render: (_, p) => (
        <Space size="small">
          {boton('Ver detalles', { icon: <EyeOutlined />, onClick: () => setDetalle(p) })}
          {!archivadas && boton('Editar', { icon: <EditOutlined />, onClick: () => setEditando(p) })}
          {esAdmin && !archivadas && (
            <Popconfirm
              title={`¿Archivar a ${p.nombre_completo}?`}
              description="Se conserva su historial y puedes restaurarla."
              okText="Archivar"
              cancelText="Cancelar"
              onConfirm={() => cambiarArchivo(() => parcerasAPI.archive(p.documento), 'Parcera archivada')}
            >
              <Button type="text" danger size="small" icon={<DeleteOutlined />} aria-label="Archivar" />
            </Popconfirm>
          )}
          {archivadas && boton('Restaurar', { icon: <UndoOutlined />, onClick: () => cambiarArchivo(() => parcerasAPI.restore(p.documento), 'Parcera restaurada') })}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: '16px', display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between' }}>
        <Input.Search placeholder="Buscar por documento, nombre o comuna" allowClear size="large" onChange={(e) => setBusqueda(e.target.value)} style={{ maxWidth: '400px' }} />
        <Space wrap>
          {esAdmin && <Space><Switch checked={archivadas} onChange={setArchivadas} aria-label="Ver archivadas" /> Ver archivadas</Space>}
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditando('nueva')} size="large">Nueva Parcera</Button>
        </Space>
      </div>

      <Table
        dataSource={filtradas}
        columns={columnas}
        loading={loading}
        rowKey="documento"
        scroll={{ x: 1450 }}
        pagination={{ defaultPageSize: 10, showSizeChanger: true, showTotal: (total, rango) => `${rango[0]}-${rango[1]} de ${total} parceras` }}
      />

      <Modal title={editando === 'nueva' ? 'Nueva Parcera' : 'Editar Parcera'} open={!!editando} onCancel={() => setEditando(null)} footer={null} width={800} destroyOnHidden>
        {editando && <ParceraForm initialValues={editando === 'nueva' ? null : editando} onSubmit={handleSubmit} onCancel={() => setEditando(null)} />}
      </Modal>
      <ParceraDetail parcera={detalle} onClose={() => setDetalle(null)} />
    </div>
  );
};

export default ParcerasTable;
