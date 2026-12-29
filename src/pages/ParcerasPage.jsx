import { Typography } from 'antd';
import ParcerasTable from '../components/Parceras/ParcerasTable';

const { Title, Text } = Typography;

const ParcerasPage = () => {
  return (
    <div>
      <Title level={2} style={{ margin: 0 }}>Parceras</Title>
      <Text type="secondary" style={{ marginBottom: '24px', display: 'block' }}>
        Administra la información de las mujeres participantes en el programa
      </Text>
      <ParcerasTable />
    </div>
  );
};

export default ParcerasPage;