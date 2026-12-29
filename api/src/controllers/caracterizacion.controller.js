const db = require('../db');

const getCaracterizacionByParcera = async (req, res) => {
  try {
    const { documento } = req.params;
    const user = req.user;

    // Verificar acceso a la parcera
    let checkQuery = `
      SELECT psicologo_documento FROM parceras WHERE documento = $1
    `;
    let checkParams = [documento];

    if (user.rol === 'PSICOLOGO' && user.psicologoDocumento) {
      checkQuery += ' AND psicologo_documento = $2';
      checkParams.push(user.psicologoDocumento);
    }

    const checkResult = await db.query(checkQuery, checkParams);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Parcera no encontrada o acceso no autorizado' });
    }

    // Obtener caracterización
    const result = await db.query(
      'SELECT * FROM caracterizacion WHERE parcera_documento = $1',
      [documento]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Caracterización no encontrada' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error obteniendo caracterización:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const createOrUpdateCaracterizacion = async (req, res) => {
  try {
    const { documento } = req.params;
    const user = req.user;
    const caracterizacionData = req.body;

    // Verificar acceso a la parcera
    let checkQuery = `
      SELECT psicologo_documento FROM parceras WHERE documento = $1
    `;
    let checkParams = [documento];

    if (user.rol === 'PSICOLOGO' && user.psicologoDocumento) {
      checkQuery += ' AND psicologo_documento = $2';
      checkParams.push(user.psicologoDocumento);
    }

    const checkResult = await db.query(checkQuery, checkParams);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ error: 'Parcera no encontrada o acceso no autorizado' });
    }

    // Verificar si ya existe
    const existingResult = await db.query(
      'SELECT parcera_documento FROM caracterizacion WHERE parcera_documento = $1',
      [documento]
    );

    let result;
    if (existingResult.rows.length > 0) {
      // Actualizar
      const setClauses = [];
      const values = [];
      let paramIndex = 1;

      Object.keys(caracterizacionData).forEach((key, index) => {
        if (caracterizacionData[key] !== undefined && key !== 'parcera_documento') {
          setClauses.push(`${key} = $${paramIndex}`);
          values.push(caracterizacionData[key]);
          paramIndex++;
        }
      });

      if (setClauses.length === 0) {
        return res.status(400).json({ error: 'No hay campos para actualizar' });
      }

      values.push(documento); // Para el WHERE
      const setClause = setClauses.join(', ');

      const query = `
        UPDATE caracterizacion
        SET ${setClause}, updated_at = NOW()
        WHERE parcera_documento = $${paramIndex}
        RETURNING *
      `;

      result = await db.query(query, values);
    } else {
      // Crear
      const fields = ['parcera_documento'];
      const placeholders = ['$1'];
      const values = [documento];
      let paramIndex = 2;

      Object.keys(caracterizacionData).forEach((key, index) => {
        if (caracterizacionData[key] !== undefined) {
          fields.push(key);
          placeholders.push(`$${paramIndex}`);
          values.push(caracterizacionData[key]);
          paramIndex++;
        }
      });

      const query = `
        INSERT INTO caracterizacion (${fields.join(', ')})
        VALUES (${placeholders.join(', ')})
        RETURNING *
      `;

      result = await db.query(query, values);
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Error guardando caracterización:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  getCaracterizacionByParcera,
  createOrUpdateCaracterizacion
};