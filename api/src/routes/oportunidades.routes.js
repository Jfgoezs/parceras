const express = require('express');
const {
  getOportunidadesByParcera,
  createOportunidad,
  updateOportunidad
} = require('../controllers/oportunidades.controller');
const { authRequired, roleRequired } = require('../middlewares/auth.middleware');

const router = express.Router();

router.use(authRequired, roleRequired(['ADMIN', 'PSICOLOGO']));

router.get('/:documento', getOportunidadesByParcera);
router.post('/:documento', createOportunidad);
router.put('/:id', updateOportunidad);

module.exports = router;