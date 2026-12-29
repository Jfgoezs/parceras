import { Router } from 'express';
import { getCaracterizacionByParcera, saveCaracterizacion } from '../controllers/caracterizacion.controller.js';

const router = Router();
router.get('/:documento', getCaracterizacionByParcera);
router.post('/:documento', saveCaracterizacion);
router.put('/:documento', saveCaracterizacion);
export default router;
