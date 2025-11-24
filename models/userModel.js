const bcrypt = require('bcryptjs');

let seqId = 1;

// usuário admin criado em memória para testes
const users = [];

function seedAdmin() {
  const jaTemAdmin = users.some(u => u.username === 'admin');
  if (jaTemAdmin) return;

  const passwordHash = bcrypt.hashSync('Admin123@', 10);

  const admin = {
    id: seqId++,
    username: 'admin',
    email: 'admin@email.com',
    passwordHash,
    role: 'admin',
  };

  users.push(admin);
}

function addUser(user) {
  const novo = {
    id: seqId++,
    username: user.username,
    email: user.email,
    passwordHash: user.passwordHash,
    role: 'user', // todo novo usuário é user
  };
  users.push(novo);
  return novo;
}

function findByUsername(username) {
  return users.find(u => u.username === username) || null;
}

function listUsers() {
  return users.map(({ passwordHash, ...safe }) => safe);
}

module.exports = {
  addUser,
  findByUsername,
  listUsers,
  seedAdmin,
};
