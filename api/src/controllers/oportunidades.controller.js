const db = require('../db');

const getOportunidadesByParcera = async (req, res) => {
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

    // Obtener oportunidades
    const result = await db.query(
      `SELECT * FROM oportunidades 
       WHERE parcera_documento = $1
       ORDER BY fecha_registro DESC, estado`,
      [documento]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo oportunidades:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const createOportunidad = async (req, res) => {
  try {
    const { documento } = req.params;
    const user = req.user;
    const {
      tipo_oportunidad,
      descripcion,
      estado = 'pendiente',
      origen,
      fecha_registro = new Date(),
      fecha_cierre
    } = req.body;

    // Validaciones
    if (!tipo_oportunidad || !descripcion) {
      return res.status(400).json({ error: 'Tipo y descripción son requeridos' });
    }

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

    // Crear oportunidad
    const result = await db.query(
      `INSERT INTO oportunidades (
        parcera_documento, tipo_oportunidad, descripcion,
        estado, origen, fecha_registro, fecha_cierre
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        documento, tipo_oportunidad, descripcion,
        estado, origen, fecha_registro, fecha_cierre
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creando oportunidad:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const updateOportunidad = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    const updateFields = req.body;

    // Obtener oportunidad y verificar acceso
    const oportunidadResult = await db.query(
      `SELECT o.*, p.psicologo_documento
       FROM oportunidades o
       JOIN parceras p ON o.parcera_documento = p.documento
       WHERE o.id = $1`,
      [id]
    );

    if (oportunidadResult.rows.length === 0) {
      return res.status(404).json({ error: 'Oportunidad no encontrada' });
    }

    const oportunidad = oportunidadResult.rows[0];

    if (user.rol === 'PSICOLOGO' && user.psicologoDocumento !== oportunidad.psicologo_documento) {
      return res.status(403).json({ error: 'Acceso no autorizado' });
    }

    // No permitir cambiar parcera_documento
    if (updateFields.parcera_documento) {
      delete updateFields.parcera_documento;
    }

    // Construir query dinámico
    const setClauses = [];
    const values = [];
    let paramIndex = 1;

    Object.keys(updateFields).forEach((key, index) => {
      if (updateFields[key] !== undefined) {
        setClauses.push(`${key} = $${paramIndex}`);
        values.push(updateFields[key]);
        paramIndex++;
      }
    });

    if (setClauses.length === 0) {
      return res.status(400).json({ error: 'No hay campos para actualizar' });
    }

    values.push(id); // Para el WHERE
    const setClause = setClauses.join(', ');

    const query = `
      UPDATE oportunidades
      SET ${setClause}, updated_at = NOW()
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await db.query(query, values);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error actualizando oportunidad:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  getOportunidadesByParcera,
  createOportunidad,
  updateOportunidad
};