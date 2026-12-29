import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Button, 
  Input, 
  Space, 
  Tag, 
  Tooltip, 
  message,
  Modal,
  Form
} from 'antd';
import { 
  SearchOutlined, 
  EyeOutlined, 
  EditOutlined, 
  PlusOutlined,
  DeleteOutlined,
  FileTextOutlined,
  CalendarOutlined,
  GiftOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { parcerasAPI } from '../../services/api';
import { authService } from '../../services/auth';
import ParceraForm from './ParceraForm';

const { Column } = Table;
const { Search } = Input;

const ParcerasTable = () => {
  const [parceras, setParceras] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedParcera, setSelectedParcera] = useState(null);
  const [form] = Form.useForm();
  const user = authService.getCurrentUser();
  const navigate = useNavigate();

  const loadParceras = async () => {
    setLoading(true);
    try {
      const response = await parcerasAPI.getAll();
      setParceras(response.data);
    } catch (error) {
      console.error('Error loading parceras:', error);
      message.error('Error al cargar las parceras');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadParceras();
  }, []);

  const handleSearch = (value) => {
    setSearchText(value);
  };

  const filteredParceras = parceras.filter(parcera => {
    const searchLower = searchText.toLowerCase();
    return (
      parcera.documento.toLowerCase().includes(searchLower) ||
      parcera.nombre_completo.toLowerCase().includes(searchLower) ||
      parcera.comuna?.toLowerCase().includes(searchLower)
    );
  });

  const handleViewDetails = (parcera) => {
    navigate(`/caracterizacion/${parcera.documento}`);
  };

  const handleCaracterizacion = (parcera) => {
    navigate(`/caracterizacion/${parcera.documento}`);
  };

  const handleSeguimientos = (parcera) => {
    navigate(`/seguimientos/${parcera.documento}`);
  };

  const handleOportunidades = (parcera) => {
    navigate(`/oportunidades/${parcera.documento}`);
  };

  const handleEdit = (parcera) => {
    setSelectedParcera(parcera);
    setIsModalVisible(true);
  };

  const handleCreate = () => {
    setSelectedParcera(null);
    setIsModalVisible(true);
  };

  const handleModalClose = () => {
    setIsModalVisible(false);
    setSelectedParcera(null);
    form.resetFields();
  };

  const handleSubmit = async (values) => {
    try {
      if (selectedParcera) {
        await parcerasAPI.update(selectedParcera.documento, values);
        message.success('Parcera actualizada exitosamente');
      } else {
        await parcerasAPI.create(values);
        message.success('Parcera creada exitosamente');
      }
      handleModalClose();
      loadParceras();
    } catch (error) {
      console.error('Error saving parcera:', error);
      message.error(error.response?.data?.error || 'Error al guardar la parcera');
    }
  };

  const handleDelete = (parcera) => {
    Modal.confirm({
      title: '¿Eliminar parcera?',
      content: `¿Estás seguro de eliminar a ${parcera.nombre_completo}? Esta acción no se puede deshacer.`,
      okText: 'Eliminar',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          message.warning('Endpoint DELETE no implementado en esta demo');
        } catch (error) {
          message.error('Error al eliminar la parcera');
        }
      }
    });
  };

  const getEstadoColor = (parcera) => {
    // Lógica para determinar estado basado en datos
    if (parcera.numero_hijos > 3) return 'red';
    if (parcera.edad && parcera.edad < 25) return 'blue';
    return 'green';
  };

  const getEstadoText = (parcera) => {
    if (parcera.numero_hijos > 3) return 'Vulnerable';
    if (parcera.edad && parcera.edad < 25) return 'Joven';
    return 'Activa';
  };

  return (
    <div>
      <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between' }}>
        <Search
          placeholder="Buscar por documento, nombre o comuna"
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          onSearch={handleSearch}
          style={{ width: '400px' }}
        />
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleCreate}
          size="large"
        >
          Nueva Parcera
        </Button>
      </div>

      <Table
        dataSource={filteredParceras}
        loading={loading}
        rowKey="documento"
        scroll={{ x: 1500 }}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total, range) => 
            `${range[0]}-${range[1]} de ${total} parceras`,
          showQuickJumper: true
        }}
        rowClassName={() => 'clickable-row'}
      >
        <Column
          title="Documento"
          dataIndex="documento"
          key="documento"
          sorter={(a, b) => a.documento.localeCompare(b.documento)}
          width={120}
          fixed="left"
        />
        <Column
          title="Nombre Completo"
          dataIndex="nombre_completo"
          key="nombre_completo"
          sorter={(a, b) => a.nombre_completo.localeCompare(b.nombre_completo)}
          width={200}
          fixed="left"
        />
        <Column
          title="Edad"
          dataIndex="edad"
          key="edad"
          width={80}
          sorter={(a, b) => (a.edad || 0) - (b.edad || 0)}
          render={(edad) => edad || 'N/A'}
        />
        <Column
          title="Teléfono"
          dataIndex="telefono"
          key="telefono"
          width={120}
        />
        <Column
          title="Comuna"
          dataIndex="comuna"
          key="comuna"
          width={120}
          render={(comuna) => comuna || 'N/A'}
          filters={[
            { text: 'Comuna 1', value: 'Comuna 1' },
            { text: 'Comuna 2', value: 'Comuna 2' },
            { text: 'Comuna 3', value: 'Comuna 3' },
            { text: 'Comuna 4', value: 'Comuna 4' },
          ]}
          onFilter={(value, record) => record.comuna === value}
        />
        <Column
          title="Sector"
          dataIndex="sector"
          key="sector"
          width={120}
        />
        <Column
          title="Hijos"
          dataIndex="numero_hijos"
          key="numero_hijos"
          width={80}
          sorter={(a, b) => a.numero_hijos - b.numero_hijos}
          render={(hijos) => (
            <Tag color={hijos > 3 ? 'red' : hijos > 0 ? 'green' : 'default'}>
              {hijos}
            </Tag>
          )}
        />
        <Column
          title="Psicólogo"
          dataIndex="psicologo_nombre"
          key="psicologo_nombre"
          width={150}
        />
        <Column
          title="Estado"
          key="estado"
          width={100}
          render={(_, record) => (
            <Tag color={getEstadoColor(record)}>
              {getEstadoText(record)}
            </Tag>
          )}
        />
        <Column
          title="Acciones Rápidas"
          key="acciones_rapidas"
          width={180}
          render={(_, record) => (
            <Space size="small" direction="vertical">
              <div style={{ display: 'flex', gap: '4px' }}>
                <Tooltip title="Caracterización">
                  <Button
                    size="small"
                    type="link"
                    icon={<FileTextOutlined />}
                    onClick={() => handleCaracterizacion(record)}
                    style={{ color: '#52c41a' }}
                  />
                </Tooltip>
                <Tooltip title="Seguimientos">
                  <Button
                    size="small"
                    type="link"
                    icon={<CalendarOutlined />}
                    onClick={() => handleSeguimientos(record)}
                    style={{ color: '#1890ff' }}
                  />
                </Tooltip>
                <Tooltip title="Oportunidades">
                  <Button
                    size="small"
                    type="link"
                    icon={<GiftOutlined />}
                    onClick={() => handleOportunidades(record)}
                    style={{ color: '#faad14' }}
                  />
                </Tooltip>
              </div>
            </Space>
          )}
        />
        <Column
          title="Acciones"
          key="acciones"
          width={120}
          fixed="right"
          render={(_, record) => (
            <Space size="small">
              <Tooltip title="Ver detalles">
                <Button
                  type="text"
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={() => handleViewDetails(record)}
                />
              </Tooltip>
              <Tooltip title="Editar">
                <Button
                  type="text"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                />
              </Tooltip>
              {user?.rol === 'ADMIN' && (
                <Tooltip title="Eliminar">
                  <Button
                    type="text"
                    danger
                    size="small"
                    icon={<DeleteOutlined />}
                    onClick={() => handleDelete(record)}
                  />
                </Tooltip>
              )}
            </Space>
          )}
        />
      </Table>

      <Modal
        title={selectedParcera ? 'Editar Parcera' : 'Nueva Parcera'}
        open={isModalVisible}
        onCancel={handleModalClose}
        footer={null}
        width={800}
        destroyOnClose
      >
        <ParceraForm
          initialValues={selectedParcera}
          onSubmit={handleSubmit}
          onCancel={handleModalClose}
        />
      </Modal>
    </div>
  );
};

export default ParcerasTable;