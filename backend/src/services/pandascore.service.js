// backend/src/services/pandascore.service.js
import axios from 'axios';

const pandaScore = axios.create({
  baseURL: 'https://api.pandascore.co',
  headers: { Authorization: `Bearer ${process.env.PANDASCORE_TOKEN}` }
});

export const getTorneos = async () => {
  const { data } = await pandaScore.get('/tournaments?sort=-begin_at&page=1&per_page=10&range[begin_at]=2025-01-01,2027-01-01');
  return data;
};

export const getBracket = async (torneoId) => {
  const { data } = await pandaScore.get(`/tournaments/${torneoId}/brackets`);
  return data;
};

export const getResultados = async (torneoId) => {
  const { data } = await pandaScore.get(`/tournaments/${torneoId}/matches`);
  return data;
};

export const getEquipos = async (torneoId) => {
  const { data } = await pandaScore.get(`/tournaments/${torneoId}/teams`);
  return data;
};
export const listarTorneos = async (req, res) => {
  try {
    const torneos = await getTorneos();
    res.json(torneos);
  } catch (error) {
    console.log('ERROR PANDASCORE:', error.response?.data || error.message);
    res.status(500).json({ error: 'Error al obtener torneos' });
  }
};