const express = require('express');
const {
  getSeguimientosByParcera,
  getSeguimientoById,
  createSeguimiento,
  updateSeguimiento,
  addEvidencia
} = require('../controllers/seguimientos.controller');
const { authRequired, roleRequired } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

const router = express.Router();

router.use(authRequired, roleRequired(['ADMIN', 'PSICOLOGO']));

router.get('/:documento', getSeguimientosByParcera);
router.post('/:documento', createSeguimiento);
router.get('/seguimiento/:id', getSeguimientoById);
router.put('/seguimiento/:id', updateSeguimiento);
router.post('/seguimiento/:id/evidencias', upload.single('archivo'), addEvidencia);

module.exports = router;