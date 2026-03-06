import express from 'express';
import {
  listarTorneos,
  obtenerBracket,
  obtenerResultados,
  obtenerEquipos
} from '../controllers/torneos.controller.js';

const router = express.Router();

router.get('/', listarTorneos);
router.get('/:id/bracket', obtenerBracket);
router.get('/:id/resultados', obtenerResultados);
router.get('/:id/equipos', obtenerEquipos);

export default router;