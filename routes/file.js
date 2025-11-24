const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { verificarToken, verificarAdmin } = require('../middlewares/auth');

const router = express.Router();

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function createUploadDirectory(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`Diretório ${dir} criado automaticamente.`);
  }
}

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
    cb(null, true);
  } else {
    cb(new Error('Tipo de arquivo inválido. Apenas JPG e PNG são permitidos.'), false);
  }
};

const storage = multer.diskStorage({
  destination: function (req, file, cd) {
    const uploadDiretorio = path.join(__dirname, '..', 'uploads');
    createUploadDirectory(uploadDiretorio);
    cd(null, uploadDiretorio);
  },
  filename: function (req, file, cd) {
    cd(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 10,
  },
});

router.post('/upload', verificarToken, (req, res) => {
  upload.array('meusArquivos', 10)(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      return res.status(400).send({
        message: `Erro do Multer: ${err.code}.`,
        detail: 'Verifique o tamanho ou a quantidade de arquivos.',
      });
    }
    if (err) {
      return res.status(400).send({ message: err.message });
    }

    const files = req.files || [];
    if (!files.length) {
      return res.status(400).send({ message: 'Nenhum arquivo enviado.' });
    }

    const arquivos = files.map((file) => ({
      nomeOriginal: file.originalname,
      nomeSalvo: file.filename,
      tipo: file.mimetype,
      tamanho: file.size,
    }));

    console.log('Upload realizado pelo usuário ID:', req.userId);

    return res.status(201).send({
      message: `Enviado(s) ${arquivos.length} arquivo(s) com sucesso`,
      arquivos,
    });
  });
});

router.delete('/delete/:filename', verificarToken, verificarAdmin, (req, res) => {
  const { filename } = req.params;

  if (!filename) {
    return res.status(400).json({ message: 'Nome de arquivo é obrigatório.' });
  }

  const uploadDir = path.join(__dirname, '..', 'uploads');
  const filePath = path.join(uploadDir, filename);
  const normalizedPath = path.normalize(filePath);

  if (!normalizedPath.startsWith(uploadDir)) {
    return res.status(400).json({ message: 'Nome de arquivo inválido.' });
  }

  fs.unlink(normalizedPath, (err) => {
    if (err) {
      if (err.code === 'ENOENT') {
        return res.status(404).json({ message: 'Arquivo não encontrado.' });
      }
      console.error('Erro ao deletar arquivo:', err);
      return res.status(500).json({ message: 'Erro ao deletar arquivo.' });
    }

    return res.status(200).json({ message: 'Arquivo deletado com sucesso.' });
  });
});

module.exports = router;
