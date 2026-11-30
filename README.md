# Trabalho M3 — Banco de Dados

Projeto acadêmico de gestão de pagamentos de mensalidades de condomínio, baseado no enunciado do professor Rafael Queiroz Gonçalves.

## Objetivo

Cadastrar, listar e excluir pagadores, unidades e pagamentos; armazenar comprovantes PDF no MySQL e permitir sua recuperação e visualização pelo código do pagamento.

## Tecnologias

- MySQL 8.4 e MySQL Workbench
- Node.js + Express, com SQL direto, na abordagem da Aula 16. Driver `mysql2`, pois o `mysql` não suporta a autenticação padrão do MySQL 8.4 (ver [referências](docs/REFERENCIAS.md))
- Interface web em HTML, CSS e JavaScript
- Multer, para receber o PDF pelo navegador
- Git e GitHub

Sem ORM. Execução local. Nenhum serviço externo é necessário.

## Organização

| Caminho | Responsabilidade |
|---|---|
| `database/` | Estrutura SQL, procedures, trigger, consultas e dados de teste |
| `public/` | Interface web |
| `docs/` | Requisitos, referências e decisões |
| `tests/` | Roteiros de validação e evidências fictícias |
| `server.js` | Entrada do backend e rotas |
| `database.js` | Configuração de conexão |
| `.env.example` | Modelo de variáveis de ambiente, sem segredos |

## Documentação

- [Requisitos e critérios de aceite](docs/REQUISITOS.md)
- [Referências do professor](docs/REFERENCIAS.md)
- [Modelo de dados](docs/MODELO_DADOS.md)
- [Scripts do banco e ordem de execução](database/README.md)
- [Testes e resultados](tests/README.md)
- [Roadmap](ROADMAP.md)
- [Instruções de desenvolvimento e IA](AGENTS.md)

## Status

| Parte | Situação |
|---|---|
| Banco de dados | Implementado em `database/`, aprovado na revisão e instalado no MySQL 8.4.9 local pelo Workbench 26.7 (`schema.sql` e `workbench.sql`) |
| Backend | Implementado, revisado e testado no MySQL local (30/11/2026) |
| Interface web | Implementada em `public/` e testada no Microsoft Edge (roteiro não versionado, ver [testes](tests/README.md)). Aprovada na revisão |

## Como executar

Requisitos: MySQL 8.4 e Node.js 24 (testado com 24.19.0 e npm 11.17.0).

1. Crie o banco seguindo [database/README.md](database/README.md) (no Workbench 26.7, use `workbench.sql`). Leia o aviso sobre banco já existente.
2. Instale as dependências: `npm install`.
3. Copie `.env.example` para `.env` e preencha `DB_USER` e `DB_PASSWORD`. Se a senha tiver `#`, coloque-a entre aspas. O `.env` não é versionado.
4. Inicie: `npm start`. A aplicação atende somente em `http://127.0.0.1:3000`. Ela está pronta quando aparecer `Conexão com o MySQL estabelecida.`

Se a conexão com o MySQL cair, a aplicação mostra `Conexão com o MySQL perdida` e encerra; inicie-a novamente.

Se a porta 3000 já estiver em uso (era o caso no computador de desenvolvimento em 29/11/2026), não é preciso encerrar o outro processo: defina `PORT=3001` no `.env`, inicie a aplicação e abra `http://127.0.0.1:3001`.

### Usuário restrito (opcional)

Em vez do `root`, crie no MySQL um usuário que só consulta e executa as procedures (Aula 10 e p. 274). Troque a senha:

```sql
CREATE USER 'm3app'@'localhost' IDENTIFIED BY 'sua_senha';
GRANT SELECT, EXECUTE ON trabalho_m3.* TO 'm3app'@'localhost';
```

No computador de desenvolvimento, o usuário é `m3_app` e o `.env` já está configurado com `PORT=3001`: basta `npm start` e abrir `http://127.0.0.1:3001`. O banco local já tem dados fictícios de exemplo. O roteiro para demonstrar cada requisito está em [tests/README.md](tests/README.md), seção "Validação dos requisitos".

## Como usar

Abra `http://127.0.0.1:3000` no navegador.

- **Pagadores** e **Unidades:** cadastro, listagem e exclusão pelo código (número, no caso da unidade).
- **Pagamentos:** cadastro com comprovante PDF, listagem ordenada por ano e mês, com visualizar e baixar, consulta do comprovante pelo código do pagamento e exclusão. A data de registro é preenchida pelo banco.

Cada exclusão pede confirmação. Pagador ou unidade com pagamentos não pode ser excluído: exclua antes os pagamentos.

### Consulta do comprovante (RF4)

Os códigos são gerados automaticamente e não começam necessariamente em 1. **Use um código que exista**, conferido na coluna "Código" da lista de pagamentos. No banco local, em 30/11/2026, os pagamentos de exemplo tinham os códigos 9 a 12. A consulta de exemplo de `database/consultas.sql` usa o código 1: troque-o antes de executar.

## Iniciar na apresentação

No computador de desenvolvimento, em um PowerShell:

1. Confira o MySQL: `Get-Service MySQL84` deve mostrar `Running`. Se estiver parado, inicie-o pelo aplicativo **Serviços** do Windows (exige administrador).
2. Entre na pasta: `cd "C:\TRAB M3\trabalho-m3-banco-dados"`
3. Inicie: `npm.cmd start`
4. Espere a mensagem `Conexão com o MySQL estabelecida.` e abra `http://127.0.0.1:3001`.
5. Mantenha a janela aberta. Para encerrar, pressione `Ctrl+C`.

| Problema | O que fazer |
|---|---|
| `EADDRINUSE` | A porta 3001 já está em uso, provavelmente pela própria aplicação. Abra o endereço; se não responder, feche a outra janela que a iniciou |
| `ER_ACCESS_DENIED_ERROR` | Confira `DB_USER` e `DB_PASSWORD` no `.env` |
| `ECONNREFUSED` | O MySQL não está em execução |
| `Conexão com o MySQL perdida` | Confira o MySQL e execute `npm.cmd start` de novo |

Não é preciso abrir o Workbench nem executar scripts. Não execute `inserts.sql` nem `npm test` durante a apresentação: o primeiro não serve para um banco já usado, e o segundo cria registros temporários e avança os códigos.

## Rotas

| Método e rota | Entrada | Sucesso |
|---|---|---|
| `GET /pagadores` | — | 200, lista |
| `POST /pagadores` | JSON: `nome_completo`, `email` (`nome@dominio.algo`), `documento`, `telefone` | 201 |
| `DELETE /pagadores/:id` | código | 200 |
| `GET /unidades` | — | 200, lista |
| `POST /unidades` | JSON: `numero`, `localizacao` | 201, devolve o número padronizado |
| `DELETE /unidades/:numero` | número | 200 |
| `GET /pagamentos` | — | 200, lista ordenada por ano e mês; `comprovante` é o endereço do PDF |
| `POST /pagamentos` | `multipart/form-data`: `id_pagador`, `id_unidade`, `data_pagamento` (AAAA-MM-DD), `ano_referencia`, `mes_referencia` e o arquivo `comprovante` | 201 |
| `DELETE /pagamentos/:id` | código | 200 |
| `GET /pagamentos/:id/comprovante` | código; `?download=1` para baixar | 200, `application/pdf` |

Erros vêm em JSON, no formato `{"erro": "mensagem"}`:

| Código | Situação |
|---|---|
| 400 | Campo inválido, formulário errado, pagador ou unidade inexistente em um pagamento |
| 403 | Requisição que não vem da aplicação local |
| 404 | Registro não encontrado |
| 409 | Registro duplicado ou exclusão de registro com pagamentos vinculados |
| 413 | PDF acima de 16.777.215 bytes (ou JSON grande demais) |
| 415 | Arquivo que não é PDF |
| 500 | Erro interno |
| 503 | Conexão com o banco perdida durante a requisição; a aplicação encerra |

Exemplos no PowerShell, com a aplicação em execução:

```powershell
curl.exe http://127.0.0.1:3000/pagamentos
curl.exe -o comprovante.pdf "http://127.0.0.1:3000/pagamentos/1/comprovante?download=1"
curl.exe -X POST http://127.0.0.1:3000/pagamentos -F id_pagador=1 -F id_unidade=101 -F data_pagamento=2026-04-05 -F ano_referencia=2026 -F mes_referencia=4 -F "comprovante=@comprovante.pdf;type=application/pdf"
```

Testes: ver [tests/README.md](tests/README.md).

Não utilize comprovantes, documentos ou credenciais reais nos testes.
