// Interface do Trabalho M3: usa somente a API do server.js, com Fetch.
// Dados cadastrados entram na página apenas como texto, nunca como HTML.

const elemento = (id) => document.getElementById(id);

function mostrarMensagem(secao, texto, erro) {
  const caixa = elemento(`mensagem-${secao}`);
  caixa.textContent = texto;
  caixa.className = erro ? 'mensagem erro' : 'mensagem sucesso';
  if (texto) caixa.scrollIntoView({ block: 'nearest' });
}

// Faz a requisição; se falhar, lança um erro com a mensagem enviada pela API.
async function pedir(rota, opcoes) {
  let resposta;
  try {
    resposta = await fetch(rota, opcoes);
  } catch {
    throw new Error('Não foi possível contatar o servidor. Verifique se a aplicação está em execução.');
  }
  if (!resposta.ok) {
    const corpo = await resposta.json().catch(() => ({}));
    throw new Error(corpo.erro || `A requisição falhou (código ${resposta.status}).`);
  }
  return resposta;
}

const pedirJson = async (rota, opcoes) => (await pedir(rota, opcoes)).json();

// ---------- Listagens ----------

// Cada linha é uma lista de células (texto ou elemento), na ordem recebida.
function preencherTabela(id, linhas) {
  const corpo = elemento(id);
  corpo.replaceChildren();
  for (const celulas of linhas) {
    const linha = corpo.insertRow();
    for (const celula of celulas) linha.insertCell().append(celula);
  }
  if (linhas.length === 0) {
    const vazia = corpo.insertRow().insertCell();
    vazia.colSpan = corpo.parentElement.tHead.rows[0].cells.length;
    vazia.textContent = 'Nenhum registro cadastrado.';
  }
}

// Preenche uma caixa de seleção, mantendo a escolha atual se ela ainda existir.
function preencherOpcoes(id, opcoes) {
  const caixa = elemento(id);
  const escolhida = caixa.value;
  caixa.replaceChildren(new Option('Selecione', ''),
    ...opcoes.map(([valor, rotulo]) => new Option(rotulo, valor)));
  if (opcoes.some(([valor]) => String(valor) === escolhida)) caixa.value = escolhida;
}

// "2026-03-05 10:20:30" vira "05/03/2026 10:20:30", sem conversão de fuso.
function dataBrasileira(texto) {
  const [dia, hora] = texto.split(' ');
  const formatada = dia.split('-').reverse().join('/');
  return hora ? `${formatada} ${hora}` : formatada;
}

function linkComprovante(rotulo, endereco, novaAba) {
  const link = document.createElement('a');
  link.href = endereco;
  link.textContent = rotulo;
  if (novaAba) link.target = '_blank';
  return link;
}

async function carregarPagadores() {
  const pagadores = await pedirJson('/pagadores');
  preencherTabela('lista-pagadores', pagadores.map((p) => (
    [p.id_pagador, p.nome_completo, p.email, p.documento, p.telefone])));
  preencherOpcoes('opcoes-pagador', pagadores.map((p) => (
    [p.id_pagador, `${p.nome_completo} (código ${p.id_pagador})`])));
}

async function carregarUnidades() {
  const unidades = await pedirJson('/unidades');
  preencherTabela('lista-unidades', unidades.map((u) => [u.numero, u.localizacao]));
  preencherOpcoes('opcoes-unidade', unidades.map((u) => (
    [u.numero, `${u.numero} — ${u.localizacao}`])));
}

// A ordem (ano e mês) vem do banco: a tela não reordena.
async function carregarPagamentos() {
  const pagamentos = await pedirJson('/pagamentos');
  preencherTabela('lista-pagamentos', pagamentos.map((p) => {
    const acoes = document.createElement('span');
    acoes.append(linkComprovante('Visualizar', p.comprovante, true),
      linkComprovante('Baixar', `${p.comprovante}?download=1`));
    return [p.id_pagamento, p.nome_pagador, p.id_unidade, dataBrasileira(p.data_pagamento),
      acoes, p.ano_referencia, p.mes_referencia, dataBrasileira(p.data_registro)];
  }));
}

const CARREGAR = {
  pagadores: carregarPagadores,
  unidades: carregarUnidades,
  pagamentos: () => Promise.all([carregarPagadores(), carregarUnidades(), carregarPagamentos()]),
};

// ---------- Navegação ----------

function mostrarSecao(nome) {
  for (const botao of document.querySelectorAll('nav button')) {
    const atual = botao.dataset.secao === nome;
    elemento(botao.dataset.secao).hidden = !atual;
    if (atual) botao.setAttribute('aria-current', 'page');
    else botao.removeAttribute('aria-current');
  }
  mostrarMensagem(nome, '');
  CARREGAR[nome]().catch((erro) => mostrarMensagem(nome, erro.message, true));
}

for (const botao of document.querySelectorAll('nav button')) {
  botao.addEventListener('click', () => mostrarSecao(botao.dataset.secao));
}

// ---------- Formulários ----------

// Trata o envio de um formulário; o botão fica desativado para não repetir o envio.
function aoEnviar(idFormulario, secao, tarefa) {
  elemento(idFormulario).addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const formulario = evento.target;
    const botao = formulario.querySelector('button');
    botao.disabled = true;
    try {
      await tarefa(formulario);
    } catch (erro) {
      mostrarMensagem(secao, erro.message, true);
    } finally {
      botao.disabled = false;
    }
  });
}

// Mostra o sucesso e atualiza a lista, sem esconder que a gravação deu certo.
async function concluir(secao, texto) {
  mostrarMensagem(secao, texto);
  await CARREGAR[secao]().catch((erro) => {
    mostrarMensagem(secao, `${texto} A lista não foi atualizada: ${erro.message}`, true);
  });
}

function cadastrarComJson(idFormulario, secao) {
  aoEnviar(idFormulario, secao, async (formulario) => {
    mostrarMensagem(secao, '');
    const resposta = await pedirJson(`/${secao}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(formulario))),
    });
    formulario.reset();
    // A API devolve o número da unidade já padronizado.
    const numero = resposta.numero ? ` Número: ${resposta.numero}.` : '';
    await concluir(secao, resposta.mensagem + numero);
  });
}

function excluirPorCodigo(idFormulario, secao, descricao) {
  aoEnviar(idFormulario, secao, async (formulario) => {
    const codigo = formulario.elements.codigo.value.trim();
    mostrarMensagem(secao, '');
    if (!window.confirm(`Excluir ${descricao} ${codigo}? Esta ação não pode ser desfeita.`)) return;
    const resposta = await pedirJson(`/${secao}/${encodeURIComponent(codigo)}`, { method: 'DELETE' });
    formulario.reset();
    if (secao === 'pagamentos') elemento('resultado-comprovante').hidden = true;
    await concluir(secao, resposta.mensagem);
  });
}

cadastrarComJson('cadastrar-pagador', 'pagadores');
cadastrarComJson('cadastrar-unidade', 'unidades');

// O pagamento vai como multipart/form-data, por causa do arquivo PDF.
aoEnviar('cadastrar-pagamento', 'pagamentos', async (formulario) => {
  mostrarMensagem('pagamentos', '');
  const resposta = await pedirJson('/pagamentos', { method: 'POST', body: new FormData(formulario) });
  formulario.reset();
  await concluir('pagamentos', resposta.mensagem);
});

excluirPorCodigo('excluir-pagador', 'pagadores', 'o pagador de código');
excluirPorCodigo('excluir-unidade', 'unidades', 'a unidade de número');
excluirPorCodigo('excluir-pagamento', 'pagamentos', 'o pagamento de código');

// RF4: busca o PDF pelo código e oferece visualizar ou baixar.
let enderecoComprovante;

aoEnviar('consultar-comprovante', 'pagamentos', async (formulario) => {
  const codigo = formulario.elements.codigo.value;
  elemento('resultado-comprovante').hidden = true;
  mostrarMensagem('pagamentos', '');
  const resposta = await pedir(`/pagamentos/${encodeURIComponent(codigo)}/comprovante`);
  const arquivo = await resposta.blob();
  URL.revokeObjectURL(enderecoComprovante);
  enderecoComprovante = URL.createObjectURL(arquivo);
  elemento('ver-comprovante').href = enderecoComprovante;
  elemento('baixar-comprovante').href = enderecoComprovante;
  elemento('baixar-comprovante').download = `comprovante-${codigo}.pdf`;
  elemento('resultado-comprovante').hidden = false;
  mostrarMensagem('pagamentos', `Comprovante do pagamento ${codigo} encontrado.`);
});

mostrarSecao('pagadores');
