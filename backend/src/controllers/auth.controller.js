import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from '@simplewebauthn/server';
import {
  isValidCURP,
  extractBirthDateFromCURP,
  isAdult,
  maskCURP
} from '../utils/curp.utils.js';

// ── Nodemailer con SMTP de Brevo ──────────────────────────
const transporter = nodemailer.createTransport({
  host: 'smtp-relay.brevo.com',
  port: 587,
  auth: {
    user: process.env.BREVO_SMTP_USER,
    pass: process.env.BREVO_SMTP_KEY,
  },
});

// ── WebAuthn config ───────────────────────────────────────
const RP_ID   = process.env.RP_ID   || 'localhost';
const RP_NAME = process.env.RP_NAME || 'RSH Glitch';
const ORIGIN  = process.env.ORIGIN  || 'http://localhost:5500';

// Almacén temporal de challenges WebAuthn (en prod usar Redis o tabla en DB)
const webauthnChallenges = new Map();

// ─────────────────────────────────────────────────────────
// REGISTER
// ─────────────────────────────────────────────────────────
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
    const maskedCURP     = maskCURP(curp);

    // Token de verificación (expira en 24h)
    const verifyToken   = crypto.randomBytes(32).toString('hex');
    const tokenExpires  = new Date(Date.now() + 1000 * 60 * 60 * 24);

    const result = await pool.query(
      `INSERT INTO users
         (full_name, username, email, password, curp, birth_date, is_adult,
          email_verified, verify_token, verify_token_expires)
       VALUES ($1,$2,$3,$4,$5,$6,$7, false, $8, $9)
       RETURNING id, full_name, username, email`,
      [full_name, username, email, hashedPassword, maskedCURP,
       birthDate, true, verifyToken, tokenExpires]
    );

    // Enviar correo de verificación
    const verifyUrl = `${process.env.BACKEND_URL || 'http://localhost:3000'}/api/auth/verify-email?token=${verifyToken}`;
    console.log('Intentando enviar correo a:', email);
    console.log('SMTP USER:', process.env.BREVO_SMTP_USER);
    console.log('SMTP KEY existe:', !!process.env.BREVO_SMTP_KEY);

    await transporter.sendMail({
      from: `"RSH Glitch" <${process.env.BREVO_SENDER_EMAIL}>`,
      to: email,
      subject: '⚡ Verifica tu cuenta en RSH Glitch',
      html: `
        <div style="background:#0a0a0f;color:#e8e8f0;font-family:Arial,sans-serif;
                    padding:40px;border-radius:12px;max-width:500px;margin:0 auto;">
          <h1 style="color:#ff4500;font-size:1.8rem;letter-spacing:2px;
                     text-transform:uppercase;">RSH GLITCH</h1>
          <p style="margin:20px 0;color:#aaa;">
            Hola <strong style="color:white">${full_name}</strong>,<br>
            confirma tu correo para activar tu cuenta.
          </p>
          <a href="${verifyUrl}"
             style="display:inline-block;padding:14px 32px;background:#ff4500;
                    color:white;text-decoration:none;border-radius:8px;
                    font-weight:bold;text-transform:uppercase;letter-spacing:1px;">
            Verificar cuenta
          </a>
          <p style="margin-top:24px;font-size:0.75rem;color:#555;">
            Enlace válido por 24 horas.<br>
            Si no creaste esta cuenta, ignora este mensaje.
          </p>
        </div>
      `,
    });

    console.log('✅ Correo enviado exitosamente a:', email);

    res.status(201).json({
      message: 'Registro exitoso. Revisa tu correo para verificar la cuenta.',
      user: result.rows[0],
    });

  } catch (error) {
    console.error('❌ ERROR COMPLETO:', error);
    if (error.code === '23505') {
      return res.status(409).json({ error: 'El correo o username ya está registrado' });
    }
    res.status(500).json({ error: 'Error en registro: ' + error.message });
  }
};

// ─────────────────────────────────────────────────────────
// VERIFY EMAIL
// ─────────────────────────────────────────────────────────
export const verifyEmail = async (req, res) => {
  const { token } = req.query;

  try {
    const result = await pool.query(
      `SELECT id, email FROM users
       WHERE verify_token = $1 AND verify_token_expires > NOW()`,
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(400).send(`
        <html><body style="background:#0a0a0f;color:#ff4500;font-family:Arial;
                           text-align:center;padding:80px">
          <h2>Enlace inválido o expirado</h2>
          <a href="${process.env.FRONTEND_URL || 'http://localhost:5500'}/E-Sports/index/login.html"
             style="color:#ff4500">Volver al login</a>
        </body></html>
      `);
    }

    await pool.query(
      `UPDATE users
       SET email_verified = true, verify_token = NULL, verify_token_expires = NULL
       WHERE id = $1`,
      [result.rows[0].id]
    );

    // Redirigir al frontend
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5500'}/E-Sports/index/verified.html`);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al verificar correo' });
  }
};

// ─────────────────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────────────────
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

    if (!user.email_verified) {
      return res.status(403).json({
        error: 'Debes verificar tu correo antes de iniciar sesión',
        needsVerification: true,
      });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales incorrectas' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    res.json({
      token,
      user: { id: user.id, full_name: user.full_name, username: user.username, email: user.email },
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error en login' });
  }
};

// ─────────────────────────────────────────────────────────
// WEBAUTHN — Registro de biométrico
// ─────────────────────────────────────────────────────────
export const webauthnRegisterOptions = async (req, res) => {
  try {
    const { id: userId, email } = req.user;

    const userResult = await pool.query(
      `SELECT username, full_name FROM users WHERE id = $1`, [userId]
    );
    const user = userResult.rows[0];

    // Credenciales ya registradas para excluirlas
    const credsResult = await pool.query(
      `SELECT credential_id FROM webauthn_credentials WHERE user_id = $1`, [userId]
    );

    const options = await generateRegistrationOptions({
      rpName: RP_NAME,
      rpID: RP_ID,
      userID: Buffer.from(String(userId)),
      userName: email,
      userDisplayName: user.full_name,
      attestationType: 'none',
      excludeCredentials: credsResult.rows.map(r => ({
        id: Buffer.from(r.credential_id, 'base64url'),
        type: 'public-key',
      })),
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
    });

    webauthnChallenges.set(`reg_${userId}`, options.challenge);
    res.json(options);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error generando opciones WebAuthn' });
  }
};

export const webauthnRegisterVerify = async (req, res) => {
  try {
    const { id: userId } = req.user;
    const expectedChallenge = webauthnChallenges.get(`reg_${userId}`);
    if (!expectedChallenge) return res.status(400).json({ error: 'Sin challenge activo' });

    const { verified, registrationInfo } = await verifyRegistrationResponse({
      response: req.body,
      expectedChallenge,
      expectedOrigin: ORIGIN,
      expectedRPID: RP_ID,
    });

    if (!verified || !registrationInfo) {
      return res.status(400).json({ error: 'Verificación fallida' });
    }

    const { credentialID, credentialPublicKey, counter } = registrationInfo;

    await pool.query(
      `INSERT INTO webauthn_credentials
         (user_id, credential_id, public_key, counter, device_type)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (credential_id) DO NOTHING`,
      [
        userId,
        Buffer.from(credentialID).toString('base64url'),
        Buffer.from(credentialPublicKey).toString('base64url'),
        counter,
        registrationInfo.credentialDeviceType || 'unknown',
      ]
    );

    webauthnChallenges.delete(`reg_${userId}`);
    res.json({ ok: true, message: 'Biométrico registrado correctamente' });

  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message });
  }
};

// ─────────────────────────────────────────────────────────
// WEBAUTHN — Login con biométrico
// ─────────────────────────────────────────────────────────
export const webauthnAuthOptions = async (req, res) => {
  try {
    const { email } = req.body;

    const userResult = await pool.query(
      `SELECT id FROM users WHERE email = $1 AND email_verified = true`, [email]
    );
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado o no verificado' });
    }

    const userId = userResult.rows[0].id;

    const credsResult = await pool.query(
      `SELECT credential_id FROM webauthn_credentials WHERE user_id = $1`, [userId]
    );
    if (credsResult.rows.length === 0) {
      return res.status(404).json({ error: 'No hay biométrico registrado para este usuario' });
    }

    const options = await generateAuthenticationOptions({
      rpID: RP_ID,
      userVerification: 'preferred',
      allowCredentials: credsResult.rows.map(r => ({
        id: Buffer.from(r.credential_id, 'base64url'),
        type: 'public-key',
      })),
    });

    webauthnChallenges.set(`auth_${email}`, options.challenge);
    res.json(options);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error generando opciones de autenticación' });
  }
};

export const webauthnAuthVerify = async (req, res) => {
  try {
    const { email, response } = req.body;
    const expectedChallenge = webauthnChallenges.get(`auth_${email}`);
    if (!expectedChallenge) return res.status(400).json({ error: 'Sin challenge activo' });

    // Buscar credencial por ID
    const credResult = await pool.query(
      `SELECT wc.*, u.id as user_id, u.full_name, u.username, u.email as user_email
       FROM webauthn_credentials wc
       JOIN users u ON u.id = wc.user_id
       WHERE wc.credential_id = $1`,
      [response.id]
    );
    if (credResult.rows.length === 0) {
      return res.status(400).json({ error: 'Credencial no encontrada' });
    }
    const cred = credResult.rows[0];

    const { verified, authenticationInfo } = await verifyAuthenticationResponse({
      response,
      expectedChallenge,
      expectedOrigin: ORIGIN,
      expectedRPID: RP_ID,
      authenticator: {
        credentialID: Buffer.from(cred.credential_id, 'base64url'),
        credentialPublicKey: Buffer.from(cred.public_key, 'base64url'),
        counter: cred.counter,
      },
    });

    if (!verified) return res.status(400).json({ error: 'Verificación biométrica fallida' });

    // Actualizar contador
    await pool.query(
      `UPDATE webauthn_credentials SET counter = $1 WHERE credential_id = $2`,
      [authenticationInfo.newCounter, response.id]
    );

    webauthnChallenges.delete(`auth_${email}`);

    const token = jwt.sign(
      { id: cred.user_id, email: cred.user_email, username: cred.username },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    res.json({
      ok: true,
      token,
      user: { id: cred.user_id, full_name: cred.full_name, username: cred.username, email: cred.user_email },
    });

  } catch (error) {
    console.error(error);
    res.status(400).json({ error: error.message });
  }
};