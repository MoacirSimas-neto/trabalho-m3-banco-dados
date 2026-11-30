// Conexão com o MySQL na abordagem da Aula 16, p. 315.
// mysql2 no lugar de mysql: o mysql não suporta a autenticação padrão do MySQL 8.4.
const mysql = require('mysql2');

// As credenciais vêm de variáveis de ambiente (arquivo .env, não versionado).
const con = mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'trabalho_m3',
  // DATE e DATETIME chegam como texto, sem mudança de dia por fuso horário.
  dateStrings: true,
});

con.connect(function (err) {
  if (err) {
    // Somente o código do erro: a mensagem completa pode citar o usuário.
    console.error('Erro ao conectar ao MySQL:', err.code);
    console.error('Confira as variáveis DB_* no arquivo .env.');
    process.exit(1);
  }
  console.log('Conexão com o MySQL estabelecida.');
});

// Perda da conexão depois de estabelecida: avisa sem credenciais nem rastreamento
// e encerra. O server.js repassa para cá as quedas ocorridas durante uma consulta.
// shortcut: conexão única, como no slide; é preciso iniciar a aplicação de novo.
// Usar um pool se precisar reconectar sozinha.
con.on('error', function (err) {
  console.error('Conexão com o MySQL perdida:', err.code || 'conexão encerrada');
  console.error('Verifique o MySQL e inicie a aplicação novamente.');
  process.exit(1);
});

module.exports = con;
