import express from 'express';
import {
  register,
  login,
  verifyEmail,
  webauthnRegisterOptions,
  webauthnRegisterVerify,
  webauthnAuthOptions,
  webauthnAuthVerify,
} from '../controllers/auth.controller.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Auth clásico
router.post('/register', register);
router.post('/login', login);
router.get('/verify-email', verifyEmail);

// WebAuthn — registro de biométrico (requiere estar logueado)
router.post('/webauthn/register/options', verifyToken, webauthnRegisterOptions);
router.post('/webauthn/register/verify',  verifyToken, webauthnRegisterVerify);

// WebAuthn — login con biométrico (no requiere token)
router.post('/webauthn/auth/options', webauthnAuthOptions);
router.post('/webauthn/auth/verify',  webauthnAuthVerify);

export default router;