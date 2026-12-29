const express = require('express');
const { 
  getCaracterizacionByParcera, 
  createOrUpdateCaracterizacion 
} = require('../controllers/caracterizacion.controller');
const { authRequired, roleRequired } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authRequired, roleRequired(['ADMIN', 'PSICOLOGO']));

router.get('/:documento', getCaracterizacionByParcera);
router.post('/:documento', createOrUpdateCaracterizacion);
router.put('/:documento', createOrUpdateCaracterizacion);

module.exports = router;