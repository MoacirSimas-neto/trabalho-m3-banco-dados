// Testes das rotas com node:test. Exigem o MySQL com os scripts de database/
// já executados e as variáveis DB_*. Use um banco de teste: os registros
// criados aqui são excluídos no fim, mas os códigos automáticos avançam.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const http = require('node:http');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');

const PORTA = Number(process.env.TEST_PORT || 3999);
const BASE = `http://127.0.0.1:${PORTA}`;
const MAXIMO = 16777215;
const marca = Date.now().toString().slice(-8);
const documento = `T-${marca}`;
const unidade = `T${marca}`;
let servidor;

// Inicia o server.js com as variáveis informadas e acompanha o que ele escreve.
function iniciar(variaveis) {
  const processo = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], {
    env: { ...process.env, ...variaveis },
  });
  let saida = '';
  processo.stderr.on('data', (d) => { saida += d; });
  const fim = new Promise((ok) => processo.once('close', ok));
  const pronto = new Promise((ok, falhou) => {
    const limite = setTimeout(() => falhou(new Error(`servidor não iniciou: ${saida}`)), 10000);
    processo.once('close', () => falhou(new Error(`servidor encerrou: ${saida}`)));
    processo.stdout.on('data', (d) => {
      saida += d;
      if (saida.includes('Servidor em') && saida.includes('estabelecida')) {
        clearTimeout(limite);
        ok();
      }
    });
  });
  return { processo, pronto, fim, saida: () => saida };
}

test.before(async () => {
  servidor = iniciar({ PORT: String(PORTA) });
  await servidor.pronto;
});

test.after(() => servidor.processo.kill());

async function pedir(metodo, rota, corpo) {
  const opcoes = { method: metodo };
  if (corpo instanceof FormData) {
    opcoes.body = corpo;
  } else if (corpo !== undefined) {
    opcoes.headers = { 'Content-Type': 'application/json' };
    opcoes.body = typeof corpo === 'string' ? corpo : JSON.stringify(corpo);
  }
  const resposta = await fetch(BASE + rota, opcoes);
  const bytes = Buffer.from(await resposta.arrayBuffer());
  const json = resposta.headers.get('content-type')?.includes('json') ? JSON.parse(bytes) : null;
  return { status: resposta.status, headers: resposta.headers, bytes, json };
}

// PDF fictício de uma página, com imagem aleatória de 300 x 300 (> 64 KB).
function criarPdf() {
  const imagem = crypto.randomBytes(300 * 300);
  const textoPagina = Buffer.from('BT /F1 14 Tf 50 780 Td (PDF DE TESTE - SEM VALOR) Tj ET\n'
    + 'q 300 0 0 300 140 380 cm /Im1 Do Q');
  const fluxo = (dicionario, dados) => Buffer.concat([
    Buffer.from(`<< ${dicionario} /Length ${dados.length} >>\nstream\n`),
    dados, Buffer.from('\nendstream')]);
  const objetos = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources '
      + '<< /Font << /F1 4 0 R >> /XObject << /Im1 6 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    fluxo('', textoPagina),
    fluxo('/Type /XObject /Subtype /Image /Width 300 /Height 300 '
      + '/ColorSpace /DeviceGray /BitsPerComponent 8', imagem),
  ];
  let pdf = Buffer.from('%PDF-1.4\n');
  const posicoes = objetos.map((objeto, i) => {
    const posicao = pdf.length;
    pdf = Buffer.concat([pdf, Buffer.from(`${i + 1} 0 obj\n`), Buffer.from(objeto),
      Buffer.from('\nendobj\n')]);
    return String(posicao).padStart(10, '0');
  });
  const xref = pdf.length;
  const tabela = posicoes.map((p) => `${p} 00000 n \n`).join('');
  return Buffer.concat([pdf, Buffer.from(`xref\n0 7\n0000000000 65535 f \n${tabela}`
    + `trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`)]);
}

// Bytes com o tamanho pedido e as marcas de PDF, para testar o limite.
function pdfDeTamanho(tamanho) {
  const bytes = Buffer.alloc(tamanho);
  bytes.write('%PDF-1.4\n');
  bytes.write('%%EOF', tamanho - 5);
  return bytes;
}

function formulario(campos, arquivo, tipo = 'application/pdf', nomeCampo = 'comprovante') {
  const form = new FormData();
  for (const [nome, valor] of Object.entries(campos)) form.append(nome, valor);
  if (arquivo) form.append(nomeCampo, new Blob([arquivo], { type: tipo }), 'teste.pdf');
  return form;
}

const pdf = criarPdf();
let idPagador;
const pagamentoValido = (extra = {}) => ({
  id_pagador: String(idPagador),
  id_unidade: unidade,
  data_pagamento: '2024-02-29',
  ano_referencia: '2024',
  mes_referencia: '2',
  ...extra,
});

async function totais() {
  const listas = await Promise.all(['/pagadores', '/unidades', '/pagamentos']
    .map((rota) => pedir('GET', rota)));
  return listas.map((r) => r.json.length);
}

async function meusPagamentos() {
  const { json } = await pedir('GET', '/pagamentos');
  return json.filter((p) => p.id_unidade === unidade);
}

test('interface web é servida pela aplicação', async () => {
  for (const [rota, tipo] of [['/', 'text/html'], ['/style.css', 'text/css'],
    ['/script.js', 'javascript']]) {
    const r = await pedir('GET', rota);
    assert.equal(r.status, 200, rota);
    assert.ok(r.headers.get('content-type').includes(tipo), rota);
  }
});

test('listagens iniciais respondem 200', async () => {
  for (const rota of ['/pagadores', '/unidades', '/pagamentos']) {
    const r = await pedir('GET', rota);
    assert.equal(r.status, 200, rota);
    assert.ok(Array.isArray(r.json));
  }
});

test('pagador: cadastro e texto malicioso gravado como texto', async () => {
  const nome = "Teste'); DROP TABLE pagamento; -- Ação";
  const r = await pedir('POST', '/pagadores', {
    nome_completo: `  ${nome}  `, email: 'teste@example.com', documento, telefone: '(00) 90000-0000',
  });
  assert.equal(r.status, 201);
  const { json } = await pedir('GET', '/pagadores');
  const criado = json.find((p) => p.documento === documento);
  assert.equal(criado.nome_completo, nome);
  idPagador = criado.id_pagador;
});

test('unidade: número padronizado e duplicidade', async () => {
  const r = await pedir('POST', '/unidades', {
    numero: `  ${unidade.toLowerCase()} `, localizacao: 'Bloco de teste',
  });
  assert.equal(r.status, 201);
  assert.equal(r.json.numero, unidade);
  const { json } = await pedir('GET', '/unidades');
  assert.ok(json.some((u) => u.numero === unidade));
  const repetida = await pedir('POST', '/unidades', { numero: unidade, localizacao: 'x' });
  assert.equal(repetida.status, 409);
});

test('entradas inválidas são recusadas e nada é gravado', async () => {
  const antes = await totais();
  const pagador = { nome_completo: 'a', email: 'a@example.com', documento: 'c', telefone: 'd' };
  const emails = ['semarroba', 'a@semponto', '@example.com', 'a@.com', 'a@example.', 'a @example.com',
    'a@@example.com'];
  const invalidos = [
    ...emails.map((e) => ['/pagadores', { ...pagador, email: e }]),
    ['/pagadores', {}],
    ['/pagadores', { ...pagador, nome_completo: '   ' }],
    ['/pagadores', { ...pagador, email: 5 }],
    ['/pagadores', { ...pagador, documento: ['x'] }],
    ['/pagadores', { ...pagador, telefone: { a: 1 } }],
    ['/pagadores', { ...pagador, nome_completo: 'a'.repeat(151) }],
    ['/pagadores', { ...pagador, email: 'a'.repeat(101) }],
    ['/pagadores', { ...pagador, documento: '1'.repeat(21) }],
    ['/pagadores', { ...pagador, telefone: '1'.repeat(21) }],
    ['/pagadores', '{quebrado'],
    ['/unidades', { numero: '', localizacao: 'x' }],
    ['/unidades', { numero: '12345678901', localizacao: 'x' }],
    ['/unidades', { numero: '..', localizacao: 'x' }],
    ['/unidades', { numero: 'Z1', localizacao: 'a'.repeat(101) }],
  ];
  for (const [rota, corpo] of invalidos) {
    const r = await pedir('POST', rota, corpo);
    assert.equal(r.status, 400, `${rota} ${JSON.stringify(corpo)}`);
    assert.ok(r.json.erro);
  }
  const campos = [
    { id_pagador: 'abc' }, { id_pagador: '0' }, { id_pagador: '1 OR 1=1' },
    { id_pagador: '2147483648' }, { id_unidade: ' ' }, { data_pagamento: '2026-02-30' },
    { data_pagamento: '2025-02-29' }, { data_pagamento: '29/02/2024' },
    { data_pagamento: '0999-01-01' }, { mes_referencia: '0' }, { mes_referencia: '13' },
    { mes_referencia: '1.5' }, { ano_referencia: '0' }, { ano_referencia: '-5' },
    { ano_referencia: '2024a' },
    // referências que não existem (erro de chave estrangeira)
    { id_pagador: '2147483647' }, { id_unidade: 'NAOEXISTE' },
  ];
  for (const extra of campos) {
    const r = await pedir('POST', '/pagamentos', formulario(pagamentoValido(extra), pdf));
    assert.equal(r.status, 400, JSON.stringify(extra));
  }
  assert.deepEqual(await totais(), antes);
});

test('PDF inválido, grande demais ou formulário errado são recusados', async () => {
  const antes = await totais();
  const dados = pagamentoValido();
  const dois = formulario(dados, pdf);
  dois.append('comprovante', new Blob([pdf], { type: 'application/pdf' }), 'b.pdf');
  const casos = [
    ['sem arquivo', formulario(dados), 400],
    ['tipo errado', formulario(dados, pdf, 'image/png'), 415],
    ['texto fingindo ser PDF', formulario(dados, Buffer.from('não sou pdf')), 415],
    ['sem fim de arquivo', formulario(dados, pdf.subarray(0, 5000)), 415],
    ['arquivo vazio', formulario(dados, Buffer.alloc(0)), 415],
    ['acima do limite', formulario(dados, pdfDeTamanho(MAXIMO + 1)), 413],
    ['outro nome de campo', formulario(dados, pdf, 'application/pdf', 'arquivo'), 400],
    ['dois arquivos', dois, 400],
    ['JSON no lugar do formulário', dados, 400],
  ];
  for (const [nome, corpo, esperado] of casos) {
    const r = await pedir('POST', '/pagamentos', corpo);
    assert.equal(r.status, esperado, nome);
  }
  assert.deepEqual(await totais(), antes);
});

test('pagamento: upload > 64 KB, listagem, ordenação e data do trigger', async () => {
  assert.ok(pdf.length > 65535);
  // fora de ordem de propósito; data_registro enviada deve ser ignorada
  for (const [ano, mes] of [['2026', '3'], ['2025', '12'], ['2026', '1']]) {
    const campos = pagamentoValido({
      id_unidade: unidade.toLowerCase(), ano_referencia: ano, mes_referencia: mes,
      data_registro: '2000-01-01 00:00:00',
    });
    const r = await pedir('POST', '/pagamentos', formulario(campos, pdf));
    assert.equal(r.status, 201, JSON.stringify(r.json));
  }
  const lista = await pedir('GET', '/pagamentos');
  const ordem = lista.json.map((p) => p.ano_referencia * 100 + p.mes_referencia);
  assert.deepEqual(ordem, [...ordem].sort((a, b) => a - b));
  assert.ok(lista.bytes.length < pdf.length, 'listagem não deve enviar os bytes');

  const meus = await meusPagamentos();
  assert.deepEqual(meus.map((p) => [p.ano_referencia, p.mes_referencia]),
    [[2025, 12], [2026, 1], [2026, 3]]);
  for (const p of meus) {
    assert.deepEqual(Object.keys(p), ['id_pagamento', 'nome_pagador', 'id_unidade',
      'data_pagamento', 'comprovante', 'ano_referencia', 'mes_referencia', 'data_registro']);
    assert.match(p.nome_pagador, /^Teste/);
    assert.equal(p.data_pagamento, '2024-02-29');
    assert.equal(p.comprovante, `/pagamentos/${p.id_pagamento}/comprovante`);
    // supõe MySQL e Node.js no mesmo computador e fuso horário
    const idade = Date.now() - new Date(p.data_registro.replace(' ', 'T')).getTime();
    assert.ok(Math.abs(idade) < 60000, `data_registro: ${p.data_registro}`);
  }
});

test('comprovante: visualização, download e SHA-256', async () => {
  const [p] = await meusPagamentos();
  const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
  for (const [sufixo, disposicao] of [['', 'inline'], ['?download=1', 'attachment']]) {
    const r = await pedir('GET', p.comprovante + sufixo);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('content-type'), 'application/pdf');
    assert.equal(r.headers.get('content-disposition'),
      `${disposicao}; filename="comprovante-${p.id_pagamento}.pdf"`);
    assert.equal(sha(r.bytes), sha(pdf));
  }
  assert.equal((await pedir('GET', '/pagamentos/2147483647/comprovante')).status, 404);
  assert.equal((await pedir('GET', '/pagamentos/abc/comprovante')).status, 400);
});

test('PDF com o tamanho máximo do MEDIUMBLOB é aceito e recuperado', async () => {
  const grande = pdfDeTamanho(MAXIMO);
  const campos = pagamentoValido({ ano_referencia: '2030' });
  const r = await pedir('POST', '/pagamentos', formulario(campos, grande));
  assert.equal(r.status, 201, JSON.stringify(r.json));
  const criado = (await meusPagamentos()).find((p) => p.ano_referencia === 2030);
  const baixado = await pedir('GET', criado.comprovante);
  assert.ok(baixado.bytes.equals(grande));
});

test('exclusões: vínculo, sucesso e registro inexistente', async () => {
  assert.equal((await pedir('DELETE', `/pagadores/${idPagador}`)).status, 409);
  assert.equal((await pedir('DELETE', `/unidades/${unidade}`)).status, 409);
  for (const p of await meusPagamentos()) {
    assert.equal((await pedir('DELETE', `/pagamentos/${p.id_pagamento}`)).status, 200);
    assert.equal((await pedir('DELETE', `/pagamentos/${p.id_pagamento}`)).status, 404);
  }
  assert.equal((await pedir('DELETE', `/pagadores/${idPagador}`)).status, 200);
  assert.equal((await pedir('DELETE', `/pagadores/${idPagador}`)).status, 404);
  assert.equal((await pedir('DELETE', `/unidades/${unidade.toLowerCase()}`)).status, 200);
  assert.equal((await pedir('DELETE', `/unidades/${unidade}`)).status, 404);
  for (const rota of ['/pagadores/abc', '/pagadores/0', '/pagamentos/1.5',
    '/unidades/12345678901', '/unidades/%20', '/unidades/%E0%A4%A']) {
    assert.equal((await pedir('DELETE', rota)).status, 400, rota);
  }
});

test('somente a aplicação local é atendida', async () => {
  const status = (headers) => new Promise((ok, falhou) => {
    http.get({ host: '127.0.0.1', port: PORTA, path: '/pagadores', headers }, (res) => {
      res.resume();
      ok(res.statusCode);
    }).on('error', falhou);
  });
  assert.equal(await status({ Host: 'site-externo.example' }), 403);
  assert.equal(await status({ Origin: 'http://site-externo.example' }), 403);
  assert.equal(await status({ Origin: BASE }), 200);
  assert.equal(await status({ Host: `localhost:${PORTA}` }), 200);
});

test('o servidor não registrou erro interno', () => {
  assert.doesNotMatch(servidor.saida(), /Erro interno/);
});

// Intermediário entre a aplicação e o MySQL, para derrubar a conexão de propósito
// sem desligar o banco.
async function criarIntermediario() {
  const abertas = [];
  const estado = { cortarNaProximaConsulta: false };
  const derrubar = () => abertas.forEach((s) => s.destroy());
  const intermediario = net.createServer((cliente) => {
    const mysql = net.connect(Number(process.env.DB_PORT || 3306),
      process.env.DB_HOST || '127.0.0.1');
    abertas.push(cliente, mysql);
    cliente.on('data', (d) => (estado.cortarNaProximaConsulta ? derrubar() : mysql.write(d)));
    mysql.on('data', (d) => cliente.write(d));
    for (const s of [cliente, mysql]) s.on('error', derrubar).on('close', derrubar);
  });
  await new Promise((ok) => intermediario.listen(0, '127.0.0.1', ok));
  return { estado, derrubar, porta: intermediario.address().port, fechar: () => intermediario.close() };
}

for (const durante of [false, true]) {
  const quando = durante ? 'durante uma consulta' : 'com a aplicação ociosa';
  test(`perda de conexão ${quando}: encerra sem credenciais nem rastreamento`,
    { timeout: 20000 }, async (t) => {
      const intermediario = await criarIntermediario();
      const porta = PORTA + 1;
      const app = iniciar({ PORT: String(porta), DB_HOST: '127.0.0.1',
        DB_PORT: String(intermediario.porta) });
      t.after(() => { app.processo.kill(); intermediario.fechar(); });
      await app.pronto;
      if (durante) {
        intermediario.estado.cortarNaProximaConsulta = true;
        const r = await fetch(`http://127.0.0.1:${porta}/pagadores`);
        assert.equal(r.status, 503);
        assert.deepEqual(await r.json(),
          { erro: 'Conexão com o banco perdida. Reinicie a aplicação.' });
      } else {
        intermediario.derrubar();
      }
      assert.equal(await app.fim, 1);
      const registro = app.saida();
      assert.match(registro, /Conexão com o MySQL perdida: [A-Z_]+/);
      assert.doesNotMatch(registro, /^\s+at |node_modules|SELECT|Erro interno/m);
      for (const segredo of [process.env.DB_PASSWORD, process.env.DB_USER]) {
        if (segredo) assert.ok(!registro.includes(segredo), 'credencial no registro');
      }
    });
}
