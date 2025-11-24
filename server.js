const express = require('express');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const fileRoutes = require('./routes/file');
const { seedAdmin } = require('./models/userModel');

const app = express();
const port = 3000;

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

seedAdmin();

app.use('/auth', authRoutes);
app.use('/file', fileRoutes);

app.get('/', (req, res) => {
  res.send('Servidor funcionando (auth, upload e deleção).');
});

app.listen(port, () => {
  console.log(`Servidor está rodando na porta: ${port}`);
});
