import express from 'express';
import { listarNoticias } from '../controllers/noticias.controller.js';

const router = express.Router();

router.get('/', listarNoticias);

export default router;