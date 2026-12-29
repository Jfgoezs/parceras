const db = require('../db');

const getAllParceras = async (req, res) => {
  try {
    const user = req.user;
    let query;
    let params = [];

    if (user.rol === 'ADMIN') {
      query = `
        SELECT p.*, u.nombre_completo as psicologo_nombre
        FROM parceras p
        JOIN psicologos ps ON p.psicologo_documento = ps.documento
        JOIN usuarios u ON ps.usuario_id = u.id
        ORDER BY p.created_at DESC
      `;
    } else if (user.rol === 'PSICOLOGO' && user.psicologoDocumento) {
      query = `
        SELECT p.*, u.nombre_completo as psicologo_nombre
        FROM parceras p
        JOIN psicologos ps ON p.psicologo_documento = ps.documento
        JOIN usuarios u ON ps.usuario_id = u.id
        WHERE p.psicologo_documento = $1
        ORDER BY p.created_at DESC
      `;
      params = [user.psicologoDocumento];
    } else {
      return res.status(403).json({ error: 'Acceso no autorizado' });
    }

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error obteniendo parceras:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const getParceraByDocumento = async (req, res) => {
  try {
    const { documento } = req.params;
    const user = req.user;

    // ✅ QUERY CORREGIDA - usa u.nombre_completo, NO ps.nombre_completo
    let query = `
      SELECT p.*, u.nombre_completo as psicologo_nombre
      FROM parceras p
      JOIN psicologos ps ON p.psicologo_documento = ps.documento
      JOIN usuarios u ON ps.usuario_id = u.id
      WHERE p.documento = $1
    `;
    let params = [documento];

    if (user.rol === 'PSICOLOGO' && user.psicologoDocumento) {
      query += ' AND p.psicologo_documento = $2';
      params.push(user.psicologoDocumento);
    }

    const result = await db.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Parcera no encontrada o acceso no autorizado' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error obteniendo parcera:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const createParcera = async (req, res) => {
  try {
    const user = req.user;
    const {
      documento,
      tipo_documento = 'CC',
      psicologo_documento,
      nombre_completo,
      edad,
      fecha_nacimiento,
      genero,
      telefono,
      telefono_emergencia,
      nacionalidad,
      direccion,
      barrio,
      comuna,
      sector,
      numero_hijos = 0,
      parcera_referente,
      correo,
      escolaridad,
      emprendimiento,
      oportunidad_acercada
    } = req.body;

    if (!documento || !nombre_completo) {
      return res.status(400).json({ error: 'Documento y nombre completo son requeridos' });
    }

    let finalPsicologoDocumento = psicologo_documento;
    if (user.rol === 'PSICOLOGO') {
      finalPsicologoDocumento = user.psicologoDocumento;
    }

    if (!finalPsicologoDocumento) {
      return res.status(400).json({ error: 'Psicólogo no asignado' });
    }

    const psicologoCheck = await db.query(
      'SELECT documento FROM psicologos WHERE documento = $1',
      [finalPsicologoDocumento]
    );

    if (psicologoCheck.rows.length === 0) {
      return res.status(400).json({ error: 'Psicólogo no encontrado' });
    }

    const result = await db.query(
      `INSERT INTO parceras (
        documento, tipo_documento, psicologo_documento, nombre_completo, edad,
        fecha_nacimiento, genero, telefono, telefono_emergencia, nacionalidad,
        direccion, barrio, comuna, sector, numero_hijos, parcera_referente,
        correo, escolaridad, emprendimiento, oportunidad_acercada
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
      RETURNING *`,
      [
        documento, tipo_documento, finalPsicologoDocumento, nombre_completo, edad,
        fecha_nacimiento, genero, telefono, telefono_emergencia, nacionalidad,
        direccion, barrio, comuna, sector, numero_hijos, parcera_referente,
        correo, escolaridad, emprendimiento, oportunidad_acercada
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error creando parcera:', error);
    
    if (error.code === '23505') {
      return res.status(400).json({ error: 'El documento ya está registrado' });
    }
    if (error.code === '23503') {
      return res.status(400).json({ error: 'Psicólogo no encontrado' });
    }
    
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

const updateParcera = async (req, res) => {
  try {
    const { documento } = req.params;
    const user = req.user;
    const updateFields = req.body;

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

    if (updateFields.documento && user.rol !== 'ADMIN') {
      delete updateFields.documento;
    }
    if (updateFields.psicologo_documento && user.rol !== 'ADMIN') {
      delete updateFields.psicologo_documento;
    }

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

    values.push(documento);
    const setClause = setClauses.join(', ');

    const query = `
      UPDATE parceras
      SET ${setClause}, updated_at = NOW()
      WHERE documento = $${paramIndex}
      RETURNING *
    `;

    const result = await db.query(query, values);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error actualizando parcera:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

module.exports = {
  getAllParceras,
  getParceraByDocumento,
  createParcera,
  updateParcera
};