// backend/src/services/pandascore.service.js
import axios from 'axios';

const pandaScore = axios.create({
  baseURL: 'https://api.pandascore.co',
  headers: { Authorization: `Bearer ${process.env.PANDASCORE_TOKEN}` }
});

export const getTorneos = async () => {
  const { data } = await pandaScore.get('/tournaments?page=1&per_page=10');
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