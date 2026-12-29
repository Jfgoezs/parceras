import { Router } from 'express';
import { createOportunidad, deleteOportunidad, getOportunidadesByParcera, updateOportunidad } from '../controllers/oportunidades.controller.js';

const router = Router();
router.get('/:documento', getOportunidadesByParcera);
router.post('/:documento', createOportunidad);
router.put('/:id', updateOportunidad);
router.delete('/:id', deleteOportunidad);
export default router;
