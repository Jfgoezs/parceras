import { Router } from 'express';
import { createItem, deactivateItem, getCatalogos, updateItem } from '../controllers/catalogos.controller.js';
import { soloAdmin } from '../middlewares/auth.middleware.js';

const router = Router();
router.get('/', getCatalogos);
router.post('/', soloAdmin, createItem);
router.put('/:id', soloAdmin, updateItem);
router.delete('/:id', soloAdmin, deactivateItem);
export default router;
