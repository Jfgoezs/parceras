// Crea un nuevo componente: client/src/components/Dashboard/SelectParceraModal.js
import React, { useState, useEffect } from 'react';
import { Modal, Table, Input, Button, Space, Typography, Tag } from 'antd';
import { SearchOutlined, TeamOutlined } from '@ant-design/icons';
import { parcerasAPI } from '../../services/api';

const { Title, Text } = Typography;
const { Column } = Table;
const { Search } = Input;

const SelectParceraModal = ({ open, onClose, onSelect, actionType }) => {
  const [parceras, setParceras] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    if (open) {
      loadParceras();
    }
  }, [open]);

  const loadParceras = async () => {
    setLoading(true);
    try {
      const response = await parcerasAPI.getAll();
      setParceras(response.data);
    } catch (error) {
      console.error('Error loading parceras:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const getModalTitle = () => {
    switch (actionType) {
      case 'caracterizacion': return 'Seleccionar Parcera para Caracterización';
      case 'seguimientos': return 'Seleccionar Parcera para Seguimientos';
      case 'oportunidades': return 'Seleccionar Parcera para Oportunidades';
      default: return 'Seleccionar Parcera';
    }
  };

  const getActionLabel = () => {
    switch (actionType) {
      case 'caracterizacion': return 'Ver Caracterización';
      case 'seguimientos': return 'Ver Seguimientos';
      case 'oportunidades': return 'Ver Oportunidades';
      default: return 'Seleccionar';
    }
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TeamOutlined style={{ color: '#db75ac' }} />
          <span>{getModalTitle()}</span>
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      width={800}
    >
      <div style={{ marginBottom: '16px' }}>
        <Search
          placeholder="Buscar parcera por documento, nombre o comuna"
          allowClear
          enterButton={<SearchOutlined />}
          size="large"
          onSearch={handleSearch}
          style={{ width: '100%' }}
        />
      </div>

      <Table
        dataSource={filteredParceras}
        loading={loading}
        rowKey="documento"
        size="middle"
        pagination={{ pageSize: 5 }}
        onRow={(record) => ({
          onClick: () => onSelect(record.documento),
          style: { cursor: 'pointer' }
        })}
      >
        <Column
          title="Documento"
          dataIndex="documento"
          key="documento"
          width={120}
        />
        <Column
          title="Nombre Completo"
          dataIndex="nombre_completo"
          key="nombre_completo"
          width={200}
        />
        <Column
          title="Edad"
          dataIndex="edad"
          key="edad"
          width={80}
          render={(edad) => edad || 'N/A'}
        />
        <Column
          title="Comuna"
          dataIndex="comuna"
          key="comuna"
          width={120}
        />
        <Column
          title="Psicólogo"
          dataIndex="psicologo_nombre"
          key="psicologo_nombre"
          width={150}
        />
        <Column
          title="Acción"
          key="accion"
          width={120}
          render={(_, record) => (
            <Button
              type="link"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(record.documento);
              }}
            >
              {getActionLabel()}
            </Button>
          )}
        />
      </Table>

      <div style={{ 
        marginTop: '16px', 
        textAlign: 'center',
        padding: '12px',
        backgroundColor: '#fafafa',
        borderRadius: '6px'
      }}>
        <Text type="secondary">
          Selecciona una parcera para {actionType === 'caracterizacion' ? 'ver/editar su caracterización' : 
                                    actionType === 'seguimientos' ? 'ver/agregar seguimientos' : 
                                    'ver/agregar oportunidades'}
        </Text>
      </div>
    </Modal>
  );
};

export default SelectParceraModal;