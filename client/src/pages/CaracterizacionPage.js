import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Typography, 
  Card, 
  Steps, 
  Form, 
  Input, 
  Select, 
  DatePicker, 
  Checkbox, 
  Button, 
  Space, 
  message,
  Spin,
  Row,
  Col,
  Alert,
  Tag,
  Empty
} from 'antd';
import { 
  ArrowLeftOutlined,
  SaveOutlined,
  UserOutlined,
  SearchOutlined,
  TeamOutlined
} from '@ant-design/icons';
import { caracterizacionAPI, parcerasAPI } from '../services/api';
import ParceraSelector from '../components/Shared/ParceraSelector';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Step } = Steps;
const { Option } = Select;
const { TextArea } = Input;

const CaracterizacionPage = () => {
  const { documento: documentoFromParams } = useParams(); // Puede ser undefined
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedParcera, setSelectedParcera] = useState('');
  const [parceraInfo, setParceraInfo] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasData, setHasData] = useState(false);
  const [mode, setMode] = useState('select'); // 'select' o 'form'

  // Efecto inicial: si hay parámetro, cargar directamente
  useEffect(() => {
    if (documentoFromParams) {
      setSelectedParcera(documentoFromParams);
      setMode('form');
      loadParceraData(documentoFromParams);
    } else {
      setMode('select');
    }
  }, [documentoFromParams]);

  // Cargar datos de la parcera
  const loadParceraData = async (documento) => {
    if (!documento) return;
    
    setLoading(true);
    try {
      // Cargar información de la parcera
      const parceraResponse = await parcerasAPI.getByDocumento(documento);
      setParceraInfo(parceraResponse.data);

      // Cargar caracterización si existe
      try {
        const caracterizacionResponse = await caracterizacionAPI.getByParcera(documento);
        const data = caracterizacionResponse.data;
        
        const formattedData = {
          ...data,
          fecha_nacimiento: data.fecha_nacimiento ? dayjs(data.fecha_nacimiento) : null
        };
        
        form.setFieldsValue(formattedData);
        setHasData(true);
      } catch (error) {
        // Si no hay caracterización, establecer datos básicos
        form.setFieldsValue({
          profesional_encargada: parceraResponse.data.psicologo_nombre || '',
          primer_nombre: parceraResponse.data.nombre_completo?.split(' ')[0] || '',
          fecha_nacimiento: parceraResponse.data.fecha_nacimiento ? dayjs(parceraResponse.data.fecha_nacimiento) : null,
          telefono: parceraResponse.data.telefono || '',
          correo: parceraResponse.data.correo || '',
          direccion: parceraResponse.data.direccion || '',
          barrio: parceraResponse.data.barrio || '',
          comuna: parceraResponse.data.comuna || '',
          numero_hijos: parceraResponse.data.numero_hijos || 0
        });
        setHasData(false);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      message.error('Error al cargar los datos');
      // Si hay error (ej: parcera no existe), volver a modo selección
      setMode('select');
      setSelectedParcera('');
    } finally {
      setLoading(false);
    }
  };

  const handleParceraSelect = (value) => {
    if (value) {
      setSelectedParcera(value);
      setMode('form');
      // Navegar a la URL con parámetro
      navigate(`/caracterizacion/${value}`);
    }
  };

  const handleBackToSelect = () => {
    setMode('select');
    setSelectedParcera('');
    setParceraInfo(null);
    setHasData(false);
    form.resetFields();
    navigate('/caracterizacion');
  };

  const onFinish = async (values) => {
    if (!selectedParcera) {
      message.error('Debes seleccionar una parcera primero');
      return;
    }

    setSaving(true);
    try {
      const formattedValues = {
        ...values,
        fecha_nacimiento: values.fecha_nacimiento 
          ? values.fecha_nacimiento.format('YYYY-MM-DD') 
          : null,
        profesional_encargada: parceraInfo?.psicologo_nombre || values.profesional_encargada
      };
      
      await caracterizacionAPI.createOrUpdate(selectedParcera, formattedValues);
      message.success('Caracterización guardada exitosamente');
      setHasData(true);
    } catch (error) {
      console.error('Error saving caracterización:', error);
      message.error(error.response?.data?.error || 'Error al guardar la caracterización');
    } finally {
      setSaving(false);
    }
  };

  const steps = [
    {
      title: 'Información General',
      content: (
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="primer_nombre"
              label="Primer Nombre"
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="segundo_nombre"
              label="Segundo Nombre"
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="primer_apellido"
              label="Primer Apellido"
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="segundo_apellido"
              label="Segundo Apellido"
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="fecha_nacimiento"
              label="Fecha de Nacimiento"
            >
              <DatePicker style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="sexo"
              label="Sexo"
            >
              <Select>
                <Option value="FEMENINO">Femenino</Option>
                <Option value="MASCULINO">Masculino</Option>
                <Option value="OTRO">Otro</Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="identidad_genero"
              label="Identidad de Género"
            >
              <Input />
            </Form.Item>
          </Col>
        </Row>
      )
    },
    {
      title: 'Salud y Vulneraciones',
      content: (
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="tiene_discapacidad"
              valuePropName="checked"
              label="¿Tiene discapacidad?"
            >
              <Checkbox>Si</Checkbox>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="tipo_discapacidad"
              label="Tipo de discapacidad"
            >
              <Input />
            </Form.Item>
          </Col>
          <Col span={24}>
            <Form.Item
              name="necesidades_salud"
              label="Necesidades en salud"
            >
              <TextArea rows={3} />
            </Form.Item>
          </Col>
        </Row>
      )
    }
  ];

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
            <UserOutlined style={{ marginRight: '8px', color: '#db75ac' }} />
            Caracterización Psicosocial
          </Title>
          <Text type="secondary">
            Selecciona una parcera para ver o editar su caracterización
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
                  Usa el selector de arriba para elegir una parcera y ver/editar su caracterización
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

  // MODO FORMULARIO (con parcera seleccionada)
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
          <UserOutlined style={{ marginRight: '8px', color: '#db75ac' }} />
          Caracterización - {parceraInfo?.nombre_completo || 'Cargando...'}
        </Title>
        <Text type="secondary">
          Documento: {selectedParcera} | Psicólogo: {parceraInfo?.psicologo_nombre || 'N/A'}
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
                <Tag color={hasData ? 'success' : 'warning'}>
                  {hasData ? 'Caracterización existente' : 'Nueva caracterización'}
                </Tag>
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
              <Text type="secondary">Cargando datos de caracterización...</Text>
            </div>
          </div>
        ) : (
          <>
            <Steps current={currentStep} style={{ marginBottom: '32px' }}>
              {steps.map((step, index) => (
                <Step key={index} title={step.title} />
              ))}
            </Steps>

            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              size="large"
            >
              <div style={{ minHeight: '300px' }}>
                {steps[currentStep].content}
              </div>

              <div style={{ marginTop: '32px', display: 'flex', justifyContent: 'space-between' }}>
                <Space>
                  {currentStep > 0 && (
                    <Button onClick={() => setCurrentStep(currentStep - 1)}>
                      Anterior
                    </Button>
                  )}
                  {currentStep < steps.length - 1 && (
                    <Button type="primary" onClick={() => setCurrentStep(currentStep + 1)}>
                      Siguiente
                    </Button>
                  )}
                </Space>

                <Space>
                  <Button onClick={() => form.resetFields()}>
                    Limpiar
                  </Button>
                  <Button 
                    type="primary" 
                    icon={<SaveOutlined />} 
                    htmlType="submit"
                    loading={saving}
                  >
                    {hasData ? 'Actualizar Caracterización' : 'Guardar Caracterización'}
                  </Button>
                </Space>
              </div>
            </Form>
          </>
        )}
      </Card>
    </div>
  );
};

export default CaracterizacionPage;