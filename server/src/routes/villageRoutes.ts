import { Router } from 'express';
import { getAllVillages, getVillageById } from '../controllers/villageController.js';

const router = Router();

router.get('/', getAllVillages);
router.get('/:id', getVillageById);

export default router;
