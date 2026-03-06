import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {
  isValidCURP,
  extractBirthDateFromCURP,
  isAdult,
  maskCURP
} from '../utils/curp.utils.js';

export const register = async (req, res) => {
  try {
    const { full_name, username, email, password, curp } = req.body;

    if (!isValidCURP(curp)) {
      return res.status(400).json({ error: 'CURP inválida' });
    }

    const birthDate = extractBirthDateFromCURP(curp);

    if (!isAdult(birthDate)) {
      return res.status(403).json({ error: 'Debes ser mayor de edad' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const maskedCURP = maskCURP(curp); // ✅ Enmascarar antes de guardar

    const result = await pool.query(
      `INSERT INTO users (full_name, username, email, password, curp, birth_date, is_adult)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, full_name, username, email`,
      [full_name, username, email, hashedPassword, maskedCURP, birthDate, true]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error en registro' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query(
      `SELECT * FROM users WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const user = result.rows[0];

    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    res.json({ token });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error en login' });
  }
};