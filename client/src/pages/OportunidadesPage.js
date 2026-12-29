import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Typography, 
  Card, 
  Table, 
  Button, 
  Modal, 
  Form, 
  Select, 
  Input, 
  DatePicker, 
  Tag, 
  Space, 
  message,
  Spin,
  Alert,
  Row,
  Col,
  Empty
} from 'antd';
import { 
  ArrowLeftOutlined,
  PlusOutlined,
  EditOutlined,
  GiftOutlined,
  SearchOutlined,
  TeamOutlined
} from '@ant-design/icons';
import { oportunidadesAPI, parcerasAPI } from '../services/api';
import ParceraSelector from '../components/Shared/ParceraSelector';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Column } = Table;
const { Option } = Select;
const { TextArea } = Input;

const OportunidadesPage = () => {
  const { documento: documentoFromParams } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedParcera, setSelectedParcera] = useState(documentoFromParams || '');
  const [parceraInfo, setParceraInfo] = useState(null);
  const [oportunidades, setOportunidades] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedOportunidad, setSelectedOportunidad] = useState(null);
  const [mode, setMode] = useState('select'); // 'select' o 'list'

  // Efecto inicial: si hay parámetro, cargar directamente
  useEffect(() => {
    if (documentoFromParams) {
      setSelectedParcera(documentoFromParams);
      setMode('list');
      loadParceraData(documentoFromParams);
    } else {
      setMode('select');
    }
  }, [documentoFromParams]);

  // Cargar datos de la parcera y sus oportunidades
  const loadParceraData = async (documento) => {
    if (!documento) return;
    
    setLoading(true);
    try {
      const parceraResponse = await parcerasAPI.getByDocumento(documento);
      setParceraInfo(parceraResponse.data);

      const oportunidadesResponse = await oportunidadesAPI.getByParcera(documento);
      setOportunidades(oportunidadesResponse.data);
    } catch (error) {
      console.error('Error loading data:', error);
      message.error('Error al cargar los datos');
      setMode('select');
      setSelectedParcera('');
    } finally {
      setLoading(false);
    }
  };

  const handleParceraSelect = (value) => {
    if (value) {
      setSelectedParcera(value);
      setMode('list');
      navigate(`/oportunidades/${value}`);
    }
  };

  const handleBackToSelect = () => {
    setMode('select');
    setSelectedParcera('');
    setParceraInfo(null);
    setOportunidades([]);
    navigate('/oportunidades');
  };

  const handleCreate = () => {
    if (!selectedParcera) {
      message.error('Selecciona una parcera primero');
      return;
    }
    setSelectedOportunidad(null);
    form.resetFields();
    form.setFieldValue('fecha_registro', dayjs());
    form.setFieldValue('estado', 'pendiente');
    setIsModalVisible(true);
  };

  const handleEdit = (oportunidad) => {
    setSelectedOportunidad(oportunidad);
    const values = {
      ...oportunidad,
      fecha_registro: oportunidad.fecha_registro 
        ? dayjs(oportunidad.fecha_registro) 
        : null,
      fecha_cierre: oportunidad.fecha_cierre 
        ? dayjs(oportunidad.fecha_cierre) 
        : null
    };
    form.setFieldsValue(values);
    setIsModalVisible(true);
  };

  const handleSubmit = async (values) => {
    if (!selectedParcera) {
      message.error('Debes seleccionar una parcera primero');
      return;
    }

    setSaving(true);
    try {
      const formattedValues = {
        ...values,
        fecha_registro: values.fecha_registro 
          ? values.fecha_registro.format('YYYY-MM-DD') 
          : dayjs().format('YYYY-MM-DD'),
        fecha_cierre: values.fecha_cierre 
          ? values.fecha_cierre.format('YYYY-MM-DD') 
          : null
      };

      if (selectedOportunidad) {
        await oportunidadesAPI.update(selectedOportunidad.id, formattedValues);
        message.success('Oportunidad actualizada exitosamente');
      } else {
        await oportunidadesAPI.create(selectedParcera, formattedValues);
        message.success('Oportunidad creada exitosamente');
      }

      setIsModalVisible(false);
      loadParceraData(selectedParcera);
    } catch (error) {
      console.error('Error saving oportunidad:', error);
      message.error(error.response?.data?.error || 'Error al guardar la oportunidad');
    } finally {
      setSaving(false);
    }
  };

  const getEstadoColor = (estado) => {
    switch (estado) {
      case 'pendiente': return 'orange';
      case 'en_proceso': return 'blue';
      case 'cerrada': return 'green';
      default: return 'default';
    }
  };

  const getTipoColor = (tipo) => {
    switch (tipo) {
      case 'EDUCACION': return 'purple';
      case 'EMPLEABILIDAD': return 'cyan';
      case 'EMPRENDIMIENTO': return 'magenta';
      case 'VISITA': return 'gold';
      default: return 'default';
    }
  };

  const getTipoText = (tipo) => {
    switch (tipo) {
      case 'EDUCACION': return 'Educación';
      case 'EMPLEABILIDAD': return 'Empleabilidad';
      case 'EMPRENDIMIENTO': return 'Emprendimiento';
      case 'VISITA': return 'Visita';
      default: return tipo;
    }
  };

  // MODO SELECCIÓN (desde Dashboard)
  if (mode === 'select') {
    return (
      <div>
        <div style={{ marginBottom: '24px' }}>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/dashboard')}
            style={{ marginRight: '16px' }}
          >
            Volver al Dashboard
          </Button>
          <Title level={3} style={{ margin: '16px 0 0 0' }}>
            <GiftOutlined style={{ marginRight: '8px', color: '#faad14' }} />
            Oportunidades
          </Title>
          <Text type="secondary">
            Selecciona una parcera para ver o crear oportunidades
          </Text>
        </div>

        <Card>
          <ParceraSelector
            value={selectedParcera}
            onChange={handleParceraSelect}
            placeholder="Busca por documento, nombre o comuna..."
          />

          <Empty
            image={<SearchOutlined style={{ fontSize: '48px', color: '#d9d9d9' }} />}
            imageStyle={{ height: 80 }}
            description={
              <div>
                <Title level={4} style={{ color: '#bfbfbf', marginBottom: '8px' }}>
                  Selecciona una parcera para comenzar
                </Title>
                <Text type="secondary">
                  Usa el selector de arriba para elegir una parcera y ver/crear sus oportunidades
                </Text>
                <div style={{ marginTop: '24px' }}>
                  <Button 
                    type="primary" 
                    onClick={() => navigate('/parceras')}
                    icon={<TeamOutlined />}
                  >
                    Ver todas las Parceras
                  </Button>
                </div>
              </div>
            }
            style={{ padding: '60px 20px' }}
          />
        </Card>
      </div>
    );
  }

  // MODO LISTA (con parcera seleccionada)
  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={handleBackToSelect}
          >
            Cambiar Parcera
          </Button>
          <Button
            icon={<TeamOutlined />}
            onClick={() => navigate('/parceras')}
          >
            Ver todas las Parceras
          </Button>
        </Space>
        <Title level={3} style={{ margin: '16px 0 0 0' }}>
          <GiftOutlined style={{ marginRight: '8px', color: '#faad14' }} />
          Oportunidades - {parceraInfo?.nombre_completo || 'Cargando...'}
        </Title>
        <Text type="secondary">
          Documento: {selectedParcera} | Total oportunidades: {oportunidades.length}
        </Text>
      </div>

      <Card>
        {/* Info de parcera seleccionada */}
        {parceraInfo && (
          <Alert
            message={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <Text strong>{parceraInfo.nombre_completo}</Text>
                  <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
                    Documento: {parceraInfo.documento} | Edad: {parceraInfo.edad || 'N/A'} | 
                    Comuna: {parceraInfo.comuna || 'N/A'} | 
                    Teléfono: {parceraInfo.telefono || 'N/A'}
                  </div>
                </div>
                <Space>
                  <Tag color="blue">
                    {oportunidades.filter(o => o.estado === 'pendiente').length} pendientes
                  </Tag>
                  <Tag color="green">
                    {oportunidades.filter(o => o.estado === 'cerrada').length} cerradas
                  </Tag>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleCreate}
                  >
                    Nueva Oportunidad
                  </Button>
                </Space>
              </div>
            }
            type="info"
            showIcon
            style={{ marginBottom: '24px' }}
          />
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <Spin size="large" />
            <div style={{ marginTop: '16px' }}>
              <Text type="secondary">Cargando oportunidades...</Text>
            </div>
          </div>
        ) : (
          <>
            {oportunidades.length === 0 ? (
              <Empty
                description={
                  <div>
                    <Title level={4} style={{ color: '#bfbfbf', marginBottom: '8px' }}>
                      No hay oportunidades registradas
                    </Title>
                    <Text type="secondary">
                      Esta parcera no tiene oportunidades registradas aún.
                    </Text>
                    <div style={{ marginTop: '24px' }}>
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />}
                        onClick={handleCreate}
                      >
                        Crear Primera Oportunidad
                      </Button>
                    </div>
                  </div>
                }
                style={{ padding: '60px 20px' }}
              />
            ) : (
              <Table
                dataSource={oportunidades}
                rowKey="id"
                pagination={{ pageSize: 10 }}
                size="middle"
              >
                <Column
                  title="Tipo"
                  dataIndex="tipo_oportunidad"
                  key="tipo_oportunidad"
                  width={150}
                  render={(tipo) => (
                    <Tag color={getTipoColor(tipo)} style={{ fontWeight: '500' }}>
                      {getTipoText(tipo)}
                    </Tag>
                  )}
                />
                <Column
                  title="Descripción"
                  dataIndex="descripcion"
                  key="descripcion"
                  ellipsis
                  render={(desc) => (
                    <div style={{ maxWidth: '300px' }}>
                      <Text>{desc}</Text>
                    </div>
                  )}
                />
                <Column
                  title="Estado"
                  dataIndex="estado"
                  key="estado"
                  width={120}
                  render={(estado) => (
                    <Tag color={getEstadoColor(estado)} style={{ fontWeight: '500' }}>
                      {estado.replace('_', ' ').toUpperCase()}
                    </Tag>
                  )}
                  filters={[
                    { text: 'PENDIENTE', value: 'pendiente' },
                    { text: 'EN PROCESO', value: 'en_proceso' },
                    { text: 'CERRADA', value: 'cerrada' },
                  ]}
                  onFilter={(value, record) => record.estado === value}
                />
                <Column
                  title="Fecha Registro"
                  dataIndex="fecha_registro"
                  key="fecha_registro"
                  width={120}
                  sorter={(a, b) => new Date(a.fecha_registro) - new Date(b.fecha_registro)}
                  render={(date) => dayjs(date).format('DD/MM/YYYY')}
                />
                <Column
                  title="Origen"
                  dataIndex="origen"
                  key="origen"
                  width={150}
                  ellipsis
                />
                <Column
                  title="Acciones"
                  key="acciones"
                  width={100}
                  render={(_, record) => (
                    <Button
                      type="text"
                      icon={<EditOutlined />}
                      onClick={() => handleEdit(record)}
                    />
                  )}
                />
              </Table>
            )}
          </>
        )}
      </Card>

      {/* Modal para crear/editar oportunidad */}
      <Modal
        title={selectedOportunidad ? 'Editar Oportunidad' : 'Nueva Oportunidad'}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          size="large"
        >
          <Form.Item
            name="tipo_oportunidad"
            label="Tipo de Oportunidad"
            rules={[{ required: true, message: 'El tipo es requerido' }]}
          >
            <Select placeholder="Selecciona el tipo">
              <Option value="EDUCACION">Educación</Option>
              <Option value="EMPLEABILIDAD">Empleabilidad</Option>
              <Option value="EMPRENDIMIENTO">Emprendimiento</Option>
              <Option value="VISITA">Visita</Option>
              <Option value="OTRA">Otra</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="descripcion"
            label="Descripción"
            rules={[{ required: true, message: 'La descripción es requerida' }]}
          >
            <TextArea rows={4} placeholder="Describe la oportunidad" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="estado"
                label="Estado"
                initialValue="pendiente"
              >
                <Select>
                  <Option value="pendiente">Pendiente</Option>
                  <Option value="en_proceso">En Proceso</Option>
                  <Option value="cerrada">Cerrada</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="origen"
                label="Origen"
              >
                <Input placeholder="Ej: Recomendación, Búsqueda activa, etc." />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="fecha_registro"
                label="Fecha de Registro"
                initialValue={dayjs()}
              >
                <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="fecha_cierre"
                label="Fecha de Cierre"
              >
                <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space style={{ float: 'right' }}>
              <Button onClick={() => setIsModalVisible(false)}>
                Cancelar
              </Button>
              <Button type="primary" htmlType="submit" loading={saving}>
                {selectedOportunidad ? 'Actualizar' : 'Crear'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default OportunidadesPage;