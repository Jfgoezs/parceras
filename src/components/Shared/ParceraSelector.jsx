import { useCallback, useEffect, useState } from 'react';
import { TeamOutlined } from '@ant-design/icons';
import { Alert, Button, Select, Typography } from 'antd';
import { useDatosComunes } from '../../hooks/useDatosComunes';
import { parcerasAPI } from '../../services/api';
import { authService } from '../../services/auth';

const { Text } = Typography;

const ParceraSelector = ({ onChange, placeholder = 'Selecciona una parcera' }) => {
  const { etiqueta } = useDatosComunes();
  const [parceras, setParceras] = useState([]);
  const [estado, setEstado] = useState('cargando');

  const loadParceras = useCallback(async () => {
    setEstado('cargando');
    try {
      setParceras((await parcerasAPI.getAll()).data);
      setEstado('listo');
    } catch (error) {
      console.error('Error cargando parceras:', error);
      setEstado('error');
    }
  }, []);
  useEffect(() => { loadParceras(); }, [loadParceras]);

  if (estado === 'error') {
    return <Alert title="Error al cargar la lista de parceras" type="error" showIcon action={<Button size="small" onClick={loadParceras}>Reintentar</Button>} />;
  }

  const options = parceras.map((p) => {
    const comuna = etiqueta('comuna', p.comuna) ?? 'Sin comuna';
    return { value: p.documento, label: p.nombre_completo, comuna, parcera: p, busqueda: `${p.documento} ${p.nombre_completo} ${comuna}`.toLowerCase() };
  });

  return (
    <div style={{ marginBottom: '24px' }}>
      <label htmlFor="selector-parcera" style={{ display: 'block', marginBottom: '8px' }}>
        <TeamOutlined style={{ color: '#db75ac', marginRight: '8px' }} />
        <Text strong>Seleccionar Parcera</Text>
        {authService.getCurrentUser()?.rol === 'PSICOLOGO' && <Text type="secondary"> (solo tus asignadas)</Text>}
      </label>
      <Select
        id="selector-parcera"
        showSearch={{ filterOption: (texto, option) => option.busqueda.includes(texto.toLowerCase()) }}
        placeholder={placeholder}
        loading={estado === 'cargando'}
        onChange={onChange}
        style={{ width: '100%' }}
        size="large"
        options={options}
        notFoundContent="No se encontraron parceras"
        optionRender={({ data }) => (
          <div>
            <Text strong>{data.label}</Text>
            <div style={{ fontSize: '12px', color: '#595959' }}>Doc: {data.value} | Edad: {data.parcera.edad ?? 'N/A'} | {data.comuna}</div>
          </div>
        )}
      />
    </div>
  );
};

export default ParceraSelector;
