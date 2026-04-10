import { getTorneos, getBracket, getResultados, getEquipos } from '../services/pandascore.service.js';

export const listarTorneos = async (req, res) => {
  try {
    const torneos = await getTorneos();
    res.json(torneos);
  } catch (error) {
    console.log('ERROR PANDASCORE:', error.response?.data || error.message);
    res.status(500).json({ error: 'Error al obtener torneos' });
  }
};

export const obtenerBracket = async (req, res) => {
  try {
    const bracket = await getBracket(req.params.id);
    res.json(bracket);
  } catch (error) {
    console.log('ERROR BRACKET:', error.response?.data || error.message);
    res.status(500).json({ error: 'Error al obtener bracket' });
  }
};

export const obtenerResultados = async (req, res) => {
  try {
    const resultados = await getResultados(req.params.id);
    res.json(resultados);
  } catch (error) {
    console.log('ERROR RESULTADOS:', error.response?.data || error.message);
    res.status(500).json({ error: 'Error al obtener resultados' });
  }
};

export const obtenerEquipos = async (req, res) => {
  try {
    const equipos = await getEquipos(req.params.id);
    res.json(equipos);
  } catch (error) {
    console.log('ERROR EQUIPOS:', error.response?.data || error.message);
    res.status(500).json({ error: 'Error al obtener equipos' });
  }
};