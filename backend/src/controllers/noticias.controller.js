import { getNoticias } from '../services/news.service.js';

export const listarNoticias = async (req, res) => {
  try {
    const q = req.query.q || 'esports';
    const noticias = await getNoticias(q);
    res.json(noticias);
  } catch (error) {
    console.log('ERROR NEWS:', error.response?.data || error.message);
    res.status(500).json({ error: 'Error al obtener noticias' });
  }
};