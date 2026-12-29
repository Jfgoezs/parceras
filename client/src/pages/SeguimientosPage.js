import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Typography, 
  Card, 
  Table, 
  Button, 
  Modal, 
  Form, 
  DatePicker, 
  Input, 
  InputNumber, 
  Checkbox, 
  Upload, 
  Space, 
  message,
  Spin,
  Tag,
  Alert,
  Row,
  Col,
  Empty,
  Select
} from 'antd';
import { 
  ArrowLeftOutlined,
  PlusOutlined,
  UploadOutlined,
  EyeOutlined,
  CalendarOutlined,
  SearchOutlined,
  TeamOutlined,
  DownloadOutlined,
  EditOutlined
} from '@ant-design/icons';
import { seguimientosAPI, parcerasAPI } from '../services/api';
import ParceraSelector from '../components/Shared/ParceraSelector';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Column } = Table;
const { Option } = Select;
const { TextArea } = Input;

const SeguimientosPage = () => {
  const { documento: documentoFromParams } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedParcera, setSelectedParcera] = useState(documentoFromParams || '');
  const [parceraInfo, setParceraInfo] = useState(null);
  const [seguimientos, setSeguimientos] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isUploadModalVisible, setIsUploadModalVisible] = useState(false);
  const [selectedSeguimiento, setSelectedSeguimiento] = useState(null);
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

  // Cargar datos de la parcera y sus seguimientos
  const loadParceraData = async (documento) => {
    if (!documento) return;
    
    setLoading(true);
    try {
      const parceraResponse = await parcerasAPI.getByDocumento(documento);
      setParceraInfo(parceraResponse.data);

      const seguimientosResponse = await seguimientosAPI.getByParcera(documento);
      setSeguimientos(seguimientosResponse.data);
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
      navigate(`/seguimientos/${value}`);
    }
  };

  const handleBackToSelect = () => {
    setMode('select');
    setSelectedParcera('');
    setParceraInfo(null);
    setSeguimientos([]);
    navigate('/seguimientos');
  };

  const handleCreate = () => {
    if (!selectedParcera) {
      message.error('Selecciona una parcera primero');
      return;
    }
    setSelectedSeguimiento(null);
    form.resetFields();
    form.setFieldValue('fecha_acompanamiento', dayjs());
    setIsModalVisible(true);
  };

  const handleEdit = (seguimiento) => {
    setSelectedSeguimiento(seguimiento);
    const values = {
      ...seguimiento,
      fecha_acompanamiento: seguimiento.fecha_acompanamiento 
        ? dayjs(seguimiento.fecha_acompanamiento) 
        : null
    };
    form.setFieldsValue(values);
    setIsModalVisible(true);
  };

  const handleUpload = (seguimiento) => {
    setSelectedSeguimiento(seguimiento);
    setIsUploadModalVisible(true);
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
        fecha_acompanamiento: values.fecha_acompanamiento 
          ? values.fecha_acompanamiento.format('YYYY-MM-DD') 
          : dayjs().format('YYYY-MM-DD')
      };

      if (selectedSeguimiento) {
        await seguimientosAPI.update(selectedSeguimiento.id, formattedValues);
        message.success('Seguimiento actualizado exitosamente');
      } else {
        await seguimientosAPI.create(selectedParcera, formattedValues);
        message.success('Seguimiento creado exitosamente');
      }

      setIsModalVisible(false);
      loadParceraData(selectedParcera);
    } catch (error) {
      console.error('Error saving seguimiento:', error);
      message.error(error.response?.data?.error || 'Error al guardar el seguimiento');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (file) => {
    if (!selectedSeguimiento) return false;
    
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('archivo', file);

      await seguimientosAPI.addEvidencia(selectedSeguimiento.id, formData);
      message.success('Evidencia subida exitosamente');
      setIsUploadModalVisible(false);
      loadParceraData(selectedParcera);
    } catch (error) {
      console.error('Error uploading file:', error);
      message.error('Error al subir la evidencia');
    } finally {
      setUploading(false);
    }
    return false; // Prevent auto upload
  };

  const getRiskTags = (seguimiento) => {
    const risks = [];
    if (seguimiento.violencia_intrafamiliar) risks.push('Violencia Intrafamiliar');
    if (seguimiento.violencia_sexual) risks.push('Violencia Sexual');
    if (seguimiento.consumo_sustancias) risks.push('Consumo Sustancias');
    if (seguimiento.autolesiones_conducta_suicida) risks.push('Conducta Suicida');
    if (seguimiento.ninguna) risks.push('Sin Riesgos');

    return risks.map(risk => (
      <Tag key={risk} color="red" style={{ margin: '2px', fontSize: '10px' }}>
        {risk}
      </Tag>
    ));
  };

  const getRiskCount = (seguimiento) => {
    let count = 0;
    if (seguimiento.violencia_intrafamiliar) count++;
    if (seguimiento.violencia_sexual) count++;
    if (seguimiento.consumo_sustancias) count++;
    if (seguimiento.autolesiones_conducta_suicida) count++;
    if (seguimiento.amenazas) count++;
    if (seguimiento.tendencias_depresivas) count++;
    if (seguimiento.tendencias_ansiosas) count++;
    return count;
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
            <CalendarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
            Seguimientos Psicosociales
          </Title>
          <Text type="secondary">
            Selecciona una parcera para ver o crear seguimientos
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
                  Usa el selector de arriba para elegir una parcera y ver/crear sus seguimientos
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
          <CalendarOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
          Seguimientos - {parceraInfo?.nombre_completo || 'Cargando...'}
        </Title>
        <Text type="secondary">
          Documento: {selectedParcera} | Total seguimientos: {seguimientos.length}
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
                    {seguimientos.length} seguimientos
                  </Tag>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleCreate}
                  >
                    Nuevo Seguimiento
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
              <Text type="secondary">Cargando seguimientos...</Text>
            </div>
          </div>
        ) : (
          <>
            {seguimientos.length === 0 ? (
              <Empty
                description={
                  <div>
                    <Title level={4} style={{ color: '#bfbfbf', marginBottom: '8px' }}>
                      No hay seguimientos registrados
                    </Title>
                    <Text type="secondary">
                      Esta parcera no tiene seguimientos registrados aún.
                    </Text>
                    <div style={{ marginTop: '24px' }}>
                      <Button 
                        type="primary" 
                        icon={<PlusOutlined />}
                        onClick={handleCreate}
                      >
                        Crear Primer Seguimiento
                      </Button>
                    </div>
                  </div>
                }
                style={{ padding: '60px 20px' }}
              />
            ) : (
              <Table
                dataSource={seguimientos}
                rowKey="id"
                pagination={{ pageSize: 10 }}
                size="middle"
              >
                <Column
                  title="Fecha"
                  dataIndex="fecha_acompanamiento"
                  key="fecha_acompanamiento"
                  width={120}
                  sorter={(a, b) => new Date(a.fecha_acompanamiento) - new Date(b.fecha_acompanamiento)}
                  render={(date) => dayjs(date).format('DD/MM/YYYY')}
                />
                <Column
                  title="Profesional"
                  dataIndex="profesional_psicosocial"
                  key="profesional_psicosocial"
                  width={150}
                />
                <Column
                  title="Duración"
                  dataIndex="duracion_minutos"
                  key="duracion_minutos"
                  width={100}
                  render={(minutos) => minutos ? `${minutos} min` : 'N/A'}
                />
                <Column
                  title="Riesgos"
                  key="riesgos"
                  width={120}
                  render={(_, record) => (
                    <div>
                      {getRiskCount(record) > 0 ? (
                        <Tag color="red">{getRiskCount(record)} riesgos</Tag>
                      ) : (
                        <Tag color="green">Sin riesgos</Tag>
                      )}
                    </div>
                  )}
                />
                <Column
                  title="Evidencias"
                  key="evidencias"
                  width={100}
                  render={(_, record) => (
                    <Tag color={record.evidencias?.length > 0 ? 'blue' : 'default'}>
                      {record.evidencias?.length || 0} archivos
                    </Tag>
                  )}
                />
                <Column
                  title="Acciones"
                  key="acciones"
                  width={180}
                  render={(_, record) => (
                    <Space>
                      <Button
                        size="small"
                        icon={<EyeOutlined />}
                        onClick={() => handleEdit(record)}
                      />
                      <Button
                        size="small"
                        icon={<UploadOutlined />}
                        onClick={() => handleUpload(record)}
                      />
                      <Button
                        size="small"
                        icon={<DownloadOutlined />}
                        onClick={() => message.info('Descargar evidencias - Funcionalidad en desarrollo')}
                      />
                    </Space>
                  )}
                />
              </Table>
            )}
          </>
        )}
      </Card>

      {/* Modal para crear/editar seguimiento */}
      <Modal
        title={selectedSeguimiento ? 'Editar Seguimiento' : 'Nuevo Seguimiento'}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={700}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          size="large"
        >
          <Form.Item
            name="fecha_acompanamiento"
            label="Fecha de Acompañamiento"
            initialValue={dayjs()}
            rules={[{ required: true, message: 'La fecha es requerida' }]}
          >
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>

          <Form.Item
            name="profesional_psicosocial"
            label="Profesional Psicosocial"
          >
            <Input placeholder="Nombre del profesional" />
          </Form.Item>

          <Form.Item
            name="duracion_minutos"
            label="Duración (minutos)"
          >
            <InputNumber min={0} max={480} style={{ width: '100%' }} />
          </Form.Item>

          <Card title="Factores de Riesgo" size="small" style={{ marginBottom: '16px' }}>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="violencia_intrafamiliar"
                  valuePropName="checked"
                >
                  <Checkbox>Violencia Intrafamiliar</Checkbox>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="violencia_sexual"
                  valuePropName="checked"
                >
                  <Checkbox>Violencia Sexual</Checkbox>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="consumo_sustancias"
                  valuePropName="checked"
                >
                  <Checkbox>Consumo de Sustancias</Checkbox>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="autolesiones_conducta_suicida"
                  valuePropName="checked"
                >
                  <Checkbox>Autolesiones/Conducta Suicida</Checkbox>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="amenazas"
                  valuePropName="checked"
                >
                  <Checkbox>Amenazas</Checkbox>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="tendencias_depresivas"
                  valuePropName="checked"
                >
                  <Checkbox>Tendencias Depresivas</Checkbox>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="tendencias_ansiosas"
                  valuePropName="checked"
                >
                  <Checkbox>Tendencias Ansiosas</Checkbox>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="ninguna"
                  valuePropName="checked"
                >
                  <Checkbox>Ninguna</Checkbox>
                </Form.Item>
              </Col>
            </Row>
          </Card>

          <Form.Item
            name="familia_sin_comida_30dias"
            valuePropName="checked"
          >
            <Checkbox>Familia sin comida en los últimos 30 días</Checkbox>
          </Form.Item>

          <Form.Item>
            <Space style={{ float: 'right' }}>
              <Button onClick={() => setIsModalVisible(false)}>
                Cancelar
              </Button>
              <Button type="primary" htmlType="submit" loading={saving}>
                {selectedSeguimiento ? 'Actualizar' : 'Crear'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal para subir evidencias */}
      <Modal
        title="Subir Evidencia"
        open={isUploadModalVisible}
        onCancel={() => setIsUploadModalVisible(false)}
        footer={null}
        width={400}
      >
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <Upload
            beforeUpload={handleFileUpload}
            showUploadList={false}
            accept=".jpg,.jpeg,.png,.pdf,.doc,.docx,.txt"
          >
            <Button icon={<UploadOutlined />} loading={uploading} size="large">
              Seleccionar Archivo
            </Button>
          </Upload>
          <Text type="secondary" style={{ display: 'block', marginTop: '16px' }}>
            Formatos permitidos: JPG, PNG, PDF, DOC, TXT (Max. 10MB)
          </Text>
          {selectedSeguimiento && (
            <div style={{ marginTop: '16px', padding: '12px', background: '#fafafa', borderRadius: '6px' }}>
              <Text type="secondary">
                Para seguimiento del {selectedSeguimiento.fecha_acompanamiento ? 
                dayjs(selectedSeguimiento.fecha_acompanamiento).format('DD/MM/YYYY') : 'N/A'}
              </Text>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default SeguimientosPage;