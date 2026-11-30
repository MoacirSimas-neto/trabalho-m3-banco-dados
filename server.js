// Backend do Trabalho M3: rotas HTTP sobre o banco trabalho_m3.
// SQL: consultas parametrizadas com ? (Aula 16, p. 315); inserções e exclusões
// somente por CALL das procedures (Aula 13).
const express = require('express');
const multer = require('multer');
const con = require('./database');

const PORTA = Number(process.env.PORT || 3000);
const TAMANHO_MAXIMO_PDF = 16777215; // limite do MEDIUMBLOB, em bytes
const MAIOR_INT = 2147483647; // limite do INT do MySQL

const app = express();

// Aceita somente a própria aplicação local: impede que uma página de outro site,
// aberta no mesmo navegador, envie dados para este servidor.
app.use((req, res, next) => {
  const { host, origin } = req.headers;
  const hostLocal = host === `127.0.0.1:${PORTA}` || host === `localhost:${PORTA}`;
  if (!hostLocal || (origin && origin !== `http://${host}`)) {
    return res.status(403).json({ erro: 'Acesso permitido somente pela aplicação local.' });
  }
  next();
});

// Interface web (public/): HTML, CSS e JavaScript servidos pela própria aplicação.
app.use(express.static(`${__dirname}/public`));

app.use(express.json());

// ---------- Validações ----------

// Erro causado pela requisição: a mensagem pode ser mostrada ao usuário.
function falha(status, mensagem) {
  return Object.assign(new Error(mensagem), { status, publica: true });
}

// Texto obrigatório, sem espaços nas pontas, dentro do tamanho da coluna.
function texto(valor, campo, maximo) {
  if (typeof valor !== 'string' || valor.trim() === '') {
    throw falha(400, `Campo obrigatório: ${campo}.`);
  }
  const limpo = valor.trim();
  if ([...limpo].length > maximo) {
    throw falha(400, `${campo} aceita no máximo ${maximo} caracteres.`);
  }
  return limpo;
}

// Formato simples: algo@dominio.algo, sem espaços. Não confirma que o endereço existe.
function email(valor, campo, maximo) {
  const limpo = texto(valor, campo, maximo);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpo)) {
    throw falha(400, `${campo} deve estar no formato nome@dominio.com.`);
  }
  return limpo;
}

// Número inteiro, recebido como número ou como texto só com dígitos.
function inteiro(valor, campo, minimo, maximo) {
  const aceito = (typeof valor === 'number' || typeof valor === 'string') && /^\d+$/.test(valor);
  const numero = Number(valor);
  if (!aceito || numero < minimo || numero > maximo) {
    throw falha(400, `${campo} deve ser um número inteiro de ${minimo} a ${maximo}.`);
  }
  return numero;
}

function codigo(valor, campo) {
  return inteiro(valor, campo, 1, MAIOR_INT);
}

// Padrão do número de unidade: sem espaços nas pontas e em maiúsculas.
function numeroUnidade(valor, campo) {
  const numero = texto(typeof valor === 'string' ? valor.toUpperCase() : valor, campo, 10);
  // "." e ".." não podem ser usados em um endereço como /unidades/:numero.
  if (numero === '.' || numero === '..') {
    throw falha(400, `${campo} inválido.`);
  }
  return numero;
}

// Data real no formato AAAA-MM-DD (o DATE do MySQL começa no ano 1000).
function data(valor, campo) {
  if (typeof valor === 'string' && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(valor)) {
    const lida = new Date(`${valor}T00:00:00Z`);
    // A comparação recusa datas como 30/02, que o JavaScript ajustaria.
    if (!Number.isNaN(lida.getTime()) && lida.toISOString().startsWith(valor)) {
      return valor;
    }
  }
  throw falha(400, `${campo} deve ser uma data válida no formato AAAA-MM-DD.`);
}

// Confere o tipo informado e as marcas de início e fim de um PDF.
// shortcut: não interpreta o PDF inteiro; um arquivo corrompido no meio passa.
// Usar uma biblioteca de leitura de PDF se isso for exigido.
function conteudoPdf(arquivo) {
  if (!arquivo) {
    throw falha(400, 'Envie o arquivo PDF no campo comprovante.');
  }
  const bytes = arquivo.buffer;
  if (arquivo.mimetype !== 'application/pdf'
      || bytes.subarray(0, 5).toString('latin1') !== '%PDF-'
      || !bytes.subarray(-1024).includes('%%EOF')) {
    throw falha(415, 'O comprovante deve ser um arquivo PDF válido.');
  }
  return bytes;
}

// O Multer guarda o arquivo em memória, como um Buffer.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: TAMANHO_MAXIMO_PDF, files: 1, fields: 10, fieldSize: 100 },
}).single('comprovante');

function receberComprovante(req, res, next) {
  upload(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(falha(413, `O PDF deve ter no máximo ${TAMANHO_MAXIMO_PDF} bytes.`));
    }
    next(falha(400, 'Formulário inválido: envie os campos e um único arquivo em comprovante.'));
  });
}

// Executa uma procedure de exclusão e avisa quando o código não existe.
function excluir(sql, chave, nome, res, next) {
  con.query(sql, [chave], (err, resultado) => {
    if (err) return next(err);
    if (resultado.affectedRows === 0) return next(falha(404, `Registro não encontrado: ${nome}.`));
    res.json({ mensagem: `Registro excluído: ${nome}.` });
  });
}

// ---------- Pagadores ----------

app.get('/pagadores', (req, res, next) => {
  con.query('SELECT * FROM pagador', (err, resultados) => {
    if (err) return next(err);
    res.json(resultados);
  });
});

app.post('/pagadores', (req, res, next) => {
  const corpo = req.body || {};
  const parametros = [
    texto(corpo.nome_completo, 'nome_completo', 150),
    email(corpo.email, 'email', 100),
    texto(corpo.documento, 'documento', 20),
    texto(corpo.telefone, 'telefone', 20),
  ];
  con.query('CALL inserir_pagador(?, ?, ?, ?)', parametros, (err) => {
    if (err) return next(err);
    res.status(201).json({ mensagem: 'Pagador cadastrado.' });
  });
});

app.delete('/pagadores/:id', (req, res, next) => {
  excluir('CALL excluir_pagador(?)', codigo(req.params.id, 'id'), 'pagador', res, next);
});

// ---------- Unidades ----------

app.get('/unidades', (req, res, next) => {
  con.query('SELECT * FROM unidade', (err, resultados) => {
    if (err) return next(err);
    res.json(resultados);
  });
});

app.post('/unidades', (req, res, next) => {
  const corpo = req.body || {};
  const parametros = [
    numeroUnidade(corpo.numero, 'numero'),
    texto(corpo.localizacao, 'localizacao', 100),
  ];
  con.query('CALL inserir_unidade(?, ?)', parametros, (err) => {
    if (err) return next(err);
    res.status(201).json({ mensagem: 'Unidade cadastrada.', numero: parametros[0] });
  });
});

app.delete('/unidades/:numero', (req, res, next) => {
  const numero = numeroUnidade(req.params.numero, 'numero');
  excluir('CALL excluir_unidade(?)', numero, 'unidade', res, next);
});

// ---------- Pagamentos ----------

// Mesma consulta aprovada em database/consultas.sql (RF5).
const LISTAR_PAGAMENTOS = `
SELECT pg.id_pagamento,
       p.nome_completo AS nome_pagador,
       pg.id_unidade,
       pg.data_pagamento,
       pg.comprovante,
       pg.ano_referencia,
       pg.mes_referencia,
       pg.data_registro
FROM pagamento pg
JOIN pagador p ON pg.id_pagador = p.id_pagador
ORDER BY pg.ano_referencia, pg.mes_referencia`;

app.get('/pagamentos', (req, res, next) => {
  con.query(LISTAR_PAGAMENTOS, (err, resultados) => {
    if (err) return next(err);
    // Os bytes do PDF não vão no JSON: vai o endereço para obtê-lo.
    // shortcut: a consulta ainda carrega os PDFs na memória; retirar a coluna
    // do SELECT se a listagem ficar lenta.
    res.json(resultados.map((pagamento) => ({
      ...pagamento,
      comprovante: `/pagamentos/${pagamento.id_pagamento}/comprovante`,
    })));
  });
});

app.post('/pagamentos', receberComprovante, (req, res, next) => {
  const corpo = req.body || {};
  // data_registro não é lida: quem preenche é o trigger (RNF06).
  const parametros = [
    codigo(corpo.id_pagador, 'id_pagador'),
    numeroUnidade(corpo.id_unidade, 'id_unidade'),
    data(corpo.data_pagamento, 'data_pagamento'),
    conteudoPdf(req.file), // Buffer gravado no MEDIUMBLOB (Aula 16, p. 317)
    inteiro(corpo.ano_referencia, 'ano_referencia', 1, MAIOR_INT),
    inteiro(corpo.mes_referencia, 'mes_referencia', 1, 12),
  ];
  con.query('CALL inserir_pagamento(?, ?, ?, ?, ?, ?)', parametros, (err) => {
    if (err) return next(err);
    res.status(201).json({ mensagem: 'Pagamento cadastrado.' });
  });
});

app.delete('/pagamentos/:id', (req, res, next) => {
  excluir('CALL excluir_pagamento(?)', codigo(req.params.id, 'id'), 'pagamento', res, next);
});

// RF4 (Aula 16, p. 316). Abre no navegador; com ?download=1, baixa o arquivo.
app.get('/pagamentos/:id/comprovante', (req, res, next) => {
  const id = codigo(req.params.id, 'id');
  const sql = 'SELECT comprovante FROM pagamento WHERE id_pagamento = ?';
  con.query(sql, [id], (err, resultados) => {
    if (err) return next(err);
    if (resultados.length === 0) return next(falha(404, 'Registro não encontrado: pagamento.'));
    const disposicao = req.query.download === '1' ? 'attachment' : 'inline';
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${disposicao}; filename="comprovante-${id}.pdf"`,
      'X-Content-Type-Options': 'nosniff',
    });
    res.send(resultados[0].comprovante); // o BLOB chega como Buffer
  });
});

// ---------- Tratamento de erros ----------

const ERROS_MYSQL = {
  1062: [409, 'Já existe um registro com esse identificador.'],
  1451: [409, 'Não é possível excluir: existem pagamentos vinculados.'],
  1452: [400, 'Pagador ou unidade não encontrado.'],
};

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.publica) return res.status(err.status).json({ erro: err.message });
  // Conexão perdida durante a consulta: responde e depois encerra (database.js).
  if (err.fatal) {
    res.on('close', () => con.emit('error', err));
    return res.status(503).json({ erro: 'Conexão com o banco perdida. Reinicie a aplicação.' });
  }
  if (ERROS_MYSQL[err.errno]) {
    const [status, mensagem] = ERROS_MYSQL[err.errno];
    return res.status(status).json({ erro: mensagem });
  }
  // Corpo JSON malformado ou grande demais, endereço mal codificado etc.
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ erro: 'Requisição inválida.' });
  }
  // Registra só o código: o erro completo traz o SQL com os dados enviados.
  console.error('Erro interno:', err.code || err.name);
  res.status(500).json({ erro: 'Erro interno. Verifique o servidor.' });
});

// 127.0.0.1: o servidor não fica acessível por outros computadores.
app.listen(PORTA, '127.0.0.1', (err) => {
  if (err) {
    console.error('Não foi possível iniciar o servidor:', err.code);
    process.exit(1);
  }
  console.log(`Servidor em http://127.0.0.1:${PORTA}`);
});
