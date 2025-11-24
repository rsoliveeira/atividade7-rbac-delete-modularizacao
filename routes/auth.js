const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { addUser, findByUsername, listUsers } = require('../models/userModel');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body || {};

    if (!username || !email || !password) {
      return res
        .status(400)
        .json({ message: 'username, email e password são obrigatórios.' });
    }

    const existente = findByUsername(username);
    if (existente) {
      return res.status(400).json({ message: 'Usuário já existe.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const novo = addUser({ username, email, passwordHash });

    return res.status(201).json({
      message: 'Usuário cadastrado com sucesso.',
      user: { id: novo.id, username: novo.username, email: novo.email, role: novo.role },
    });
  } catch (e) {
    console.error('Erro no /auth/register:', e);
    return res.status(500).json({ message: 'Erro interno ao cadastrar usuário.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({ message: 'username e password são obrigatórios.' });
    }

    const user = findByUsername(username);
    if (!user) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }

    const senhaConfere = await bcrypt.compare(password, user.passwordHash);
    if (!senhaConfere) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }

    const token = jwt.sign(
      { userId: user.id, userRole: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN },
    );

    return res.status(200).json({ token });
  } catch (e) {
    console.error('Erro no /auth/login:', e);
    return res.status(500).json({ message: 'Erro interno ao fazer login.' });
  }
});

// opcional, mas útil pra debug
router.get('/_debug/users', (req, res) => {
  return res.json(listUsers());
});

module.exports = router;
