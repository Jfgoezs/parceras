import React, { useState, useEffect } from 'react';
import { Select, Typography, Spin, Alert } from 'antd';
import { TeamOutlined } from '@ant-design/icons';
import { parcerasAPI } from '../../services/api';
import { authService } from '../../services/auth';

const { Option } = Select;
const { Text } = Typography;

const ParceraSelector = ({ value, onChange, placeholder = "Selecciona una parcera" }) => {
  const [parceras, setParceras] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const user = authService.getCurrentUser();

  useEffect(() => {
    loadParceras();
  }, []);

  const loadParceras = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await parcerasAPI.getAll();
      setParceras(response.data);
    } catch (err) {
      console.error('Error cargando parceras:', err);
      setError('Error al cargar la lista de parceras');
    } finally {
      setLoading(false);
    }
  };

  const filterOption = (input, option) => {
    const parcera = parceras.find(p => p.documento === option.value);
    if (!parcera) return false;
    
    const searchText = input.toLowerCase();
    return (
      parcera.documento.toLowerCase().includes(searchText) ||
      parcera.nombre_completo.toLowerCase().includes(searchText) ||
      (parcera.comuna && parcera.comuna.toLowerCase().includes(searchText))
    );
  };

  if (error) {
    return (
      <Alert
        message="Error"
        description={error}
        type="error"
        showIcon
        action={
          <button 
            onClick={loadParceras}
            style={{ color: '#1890ff', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Reintentar
          </button>
        }
      />
    );
  }

  return (
    <div style={{ marginBottom: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
        <TeamOutlined style={{ color: '#db75ac', marginRight: '8px' }} />
        <Text strong>Seleccionar Parcera</Text>
      </div>
      
      <Select
        showSearch
        placeholder={placeholder}
        optionFilterProp="children"
        loading={loading}
        value={value}
        onChange={onChange}
        style={{ width: '100%' }}
        size="large"
        filterOption={filterOption}
        notFoundContent={loading ? <Spin size="small" /> : "No se encontraron parceras"}
        dropdownRender={menu => (
          <div>
            <div style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0' }}>
              <Text type="secondary" style={{ fontSize: '12px' }}>
                {parceras.length} parceras encontradas
                {user?.rol === 'PSICOLOGO' && ' (solo tus asignadas)'}
              </Text>
            </div>
            {menu}
          </div>
        )}
      >
        <Option value="">
          <Text type="secondary">-- Selecciona una parcera --</Text>
        </Option>
        {parceras.map(parcera => (
          <Option key={parcera.documento} value={parcera.documento}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <Text strong>{parcera.nombre_completo}</Text>
                <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
                  Doc: {parcera.documento} | Edad: {parcera.edad || 'N/A'} | {parcera.comuna || 'Sin comuna'}
                </div>
              </div>
              <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
                {parcera.psicologo_nombre?.split(' ')[0] || 'Psic.'}
              </div>
            </div>
          </Option>
        ))}
      </Select>
    </div>
  );
};

export default ParceraSelector;