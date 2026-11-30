# Validação

## Banco de dados — executado em 29/11/2026

**Ambiente:** MySQL Community 8.4.9, instância temporária e descartável criada com o `mysqld` já instalado, sem porta de rede. O serviço `MySQL84` e seus bancos não foram acessados. Cliente `mysql` de linha de comando, scripts enviados pela entrada padrão. MySQL Workbench **não** testado.

**Como repetir:** executar os scripts na ordem de [database/README.md](../database/README.md) e, depois, `validar.sql` uma única vez, em banco recém-criado. Abrir o cliente com `mysql -u SEU_USUARIO -p --force -t` e executar `source tests/validar.sql`.

| Teste | Esperado | Resultado |
|---|---|---|
| Cinco scripts em banco novo | Sem erro | OK |
| `SHOW PROCEDURE STATUS` / `SHOW TRIGGERS` | 6 procedures, 1 trigger | OK |
| Inserção pelas procedures | Registro criado | OK |
| Trigger | `data_registro` entre o início do teste e `now()` | OK |
| Comprovante gravado pela procedure | Igual ao enviado | OK |
| Excluir pagador / unidade com pagamento | Erro 1451 | OK |
| Pagamento com pagador / unidade inexistente | Erro 1452 | OK |
| Mês 0 e mês 13 | Erro 3819 | OK |
| Comprovante `NULL` | Erro 1048 | OK |
| Unidade duplicada | Erro 1062 | OK |
| Exclusão de pagamento, pagador e unidade | Registro removido | OK |
| Listagem RF5 | 2025/12, 2026/01, 2026/02, 2026/03, com nome do pagador | OK |

Verificações avulsas, fora de `validar.sql` (usam funções de apoio ausentes dos scripts):

| Verificação | Resultado |
|---|---|
| Comprovante exportado pelo código tem o mesmo SHA-256 do PDF de origem (após desfazer a conversão de fim de linha do cliente Windows) | OK |
| `pdftotext` extrai "COMPROVANTE FICTICIO - TRABALHO M3 - SEM VALOR" do PDF exportado | OK |
| Valor de 1.000.000 bytes aceito pela procedure (conteúdo não era PDF) | OK |
| Excluir código de pagador e de pagamento inexistente | 0 linhas, sem erro |
| Executar `schema.sql` de novo | Erro 1007, nada apagado |

## Revisão final — executada em 29/11/2026

Nova instância temporária: cinco scripts sem erro; `validar.sql` com 7 `OK`, 0 `FALHOU` e os oito erros esperados.

### PDF binário maior que 65.535 bytes

PDF fictício de uma página, 103.265 bytes, com imagem sem compressão contendo os 256 valores de byte. Gerado fora do repositório e enviado a `inserir_pagamento` como literal hexadecimal `x'...'` (recurso fora dos slides, usado só neste teste).

| Verificação | Resultado |
|---|---|
| Inserção pela procedure | OK, `data_registro` preenchida |
| Tamanho no banco | 103.265 bytes |
| Recuperação pelo código com `HEX()` | Arquivo idêntico byte a byte |
| SHA-256 (origem, banco e recuperado) | `8961d5411c6bbca4523c6ecd547bd2d3965f76c6f99138979ccb2ae90492ba7a` |
| `pdftotext` no arquivo recuperado | Extraiu o texto, sem erro |
| Renderização pelo leitor de PDF do Windows (`Windows.Data.Pdf`) | 1 página, texto e imagem visíveis |

O PDF de teste de `inserts.sql` também foi renderizado (arquivo de origem, de mesmo SHA-256 do gravado no teste anterior).

### Parâmetros e restrições

Resultados em [docs/REFERENCIAS.md](../docs/REFERENCIAS.md), seção "Achados da revisão dos parâmetros".

### Recurso complementar

`validar.sql` usa `CASE WHEN` (Aula 3, p. 116–117) somente para exibir `OK` ou `FALHOU`. Depois da revisão final, `validar.sql` e `schema.sql` receberam apenas comentários.

## Backend — executado em 29/11/2026

**Ambiente:** Node.js 24.19.0 e MySQL 8.4.9 temporário em `127.0.0.1`, porta própria; aplicação conectada com usuário `caching_sha2_password` que tinha apenas `SELECT` e `EXECUTE`. O serviço `MySQL84` não foi acessado.

**Como repetir:** use um **banco de teste** com os scripts de `database/` executados, preencha o `.env` e rode `npm test` (porta 3999, ou `TEST_PORT`). Os testes excluem o que criam, mas os códigos automáticos avançam. O teste da data do trigger supõe MySQL e Node.js no mesmo fuso.

`npm test`: **13 testes, 13 aprovados**, em duas execuções seguidas no mesmo banco.

| Teste | O que foi conferido | Resultado |
|---|---|---|
| Listagens | `GET` das três entidades | OK |
| Pagador | Cadastro; texto com `DROP TABLE` gravado como texto | OK |
| Unidade | Número padronizado; duplicidade 409 | OK |
| Entradas inválidas | Textos, tamanhos, formato de e-mail, JSON quebrado, códigos, datas, mês, ano, referências inexistentes: 400, nada gravado | OK |
| PDF e formulário | Sem arquivo, tipo errado, conteúdo falso, truncado, vazio, 16.777.216 bytes (413), campo errado, dois arquivos, JSON | OK |
| Pagamento | PDF binário > 64 KB; sem bytes na listagem; nome do pagador; ordem por ano e mês; `data_registro` do trigger, ignorando a enviada | OK |
| Comprovante | Visualizar e baixar; cabeçalhos; SHA-256 igual; 404 e 400 | OK |
| Tamanho máximo | 16.777.215 bytes (marcas de PDF e zeros) gravados e recuperados idênticos | OK |
| Exclusões | 409 com vínculo; 200; 404 depois; códigos inválidos 400 | OK |
| Acesso local | `Host` ou `Origin` externos: 403 | OK |
| Registro do servidor | Nenhum erro interno | OK |
| Perda de conexão ociosa | Intermediário local derruba a conexão: código do erro, saída 1, sem credenciais, SQL ou rastreamento | OK |
| Perda de conexão em consulta | Resposta 503 e o mesmo encerramento | OK |

Os dois testes de perda de conexão usam a porta `TEST_PORT` + 1 (4000 por padrão).

Verificações avulsas:

| Verificação | Resultado |
|---|---|
| Log geral do MySQL, conexões da aplicação nos dois `npm test` | Somente `SELECT` (56) e `CALL` (46), com as seis procedures |
| `INSERT`, `DELETE` e `UPDATE` diretos com o usuário da aplicação | Erro 1142 (negado) |
| Envio com `curl` de PDF de 90.834 bytes e download | Arquivo idêntico; SHA-256 `e4014f0c66d49a340bfbf69e97c9c62b67b8ab7842e2471a5c93a7eae51760f4` |
| PDF baixado no leitor do Windows e no `pdftotext` | 1 página renderizada e texto extraído |
| Endereço de escuta | Somente `127.0.0.1` |
| Porta ocupada | `EADDRINUSE`, encerra com código 1 |
| Senha errada / MySQL desligado | `ER_ACCESS_DENIED_ERROR` / `ECONNREFUSED`, encerra com código 1, sem exibir a senha |
| `KILL` da conexão e MySQL desligado com a aplicação no ar | Mostra `Conexão com o MySQL perdida: PROTOCOL_CONNECTION_LOST`, sem rastreamento, e encerra com código 1 |
| `npm audit` | 0 vulnerabilidades na data |

## Interface web — executado em 29/11/2026

**Ambiente:** Microsoft Edge 158 sem janela (`--headless`), comandado por um roteiro temporário pelo protocolo de depuração do navegador (não versionado); aplicação em porta própria, MySQL 8.4.9 temporário e usuário com apenas `SELECT` e `EXECUTE`. Banco carregado com `inserts.sql`.

`npm test`: **14 testes, 14 aprovados** (os 13 do backend e um que confere a entrega dos arquivos da interface).

Roteiro no navegador: **44 verificações, 44 aprovadas**.

| Área | O que foi conferido | Resultado |
|---|---|---|
| Pagadores | Campo obrigatório, e-mail inválido, cadastro, listagem com código, exclusão | OK |
| Texto com HTML | Exibido como texto, sem criar elementos nem executar código | OK |
| Unidades | Cadastro com número padronizado, duplicidade, listagem, exclusão pelo número | OK |
| Pagamentos | Seleções, arquivo que não é PDF, PDF acima do limite, dois cadastros, exclusão, código inexistente | OK |
| Listagem RF5 | Oito colunas, nome do pagador, ordem por ano e mês igual à da API | OK |
| Comprovante | Visualizar e baixar pela lista e pelo código (SHA-256 igual); código inexistente | OK |
| Integridade referencial | Mensagem ao excluir pagador ou unidade com pagamentos | OK |
| Confirmação | Cancelar não envia a exclusão | OK |
| Servidor parado | Mensagem na tela | OK |
| Layout | Sem rolagem lateral da página em 1366 e 1920 pixels | OK |
| Console | Nenhum erro de JavaScript | OK |

**Limitação:** o roteiro de navegador e as capturas de tela eram temporários e foram apagados. O teste de navegador **não pode ser reproduzido a partir do repositório**; `npm test` confere somente a entrega dos arquivos da interface, não o comportamento das telas. O Playwright não foi usado porque o Chrome não está instalado.

As capturas de tela foram conferidas visualmente, inclusive o PDF aberto pelo leitor do Edge. Uma quebra de linha no ano da tabela foi corrigida e o roteiro executado de novo.

Conferência manual sugerida: seguir "Como usar" no [README](../README.md) e comparar cada ação com a tabela acima.

## MySQL local e Workbench — executado em 30/11/2026

**Ensaio** (instância temporária 8.4.9, cliente `mysql`): `schema.sql`, `workbench.sql`, `inserts.sql` e `consultas.sql` sem erro; `validar.sql` com 7 `OK`, 0 `FALHOU` e os oito erros esperados; `npm test` 14/14. O texto de `workbench.sql` é igual ao de `procedures.sql` e `triggers.sql` quando se ignoram comentários, espaços, `;`, `USE`, `DELIMITER` e `BEGIN`/`END`.

**MySQL definitivo** (serviço local 8.4.9, banco `trabalho_m3`, rotinas criadas pelo Workbench 26.7, usuário `m3_app`):

| Verificação | Resultado |
|---|---|
| Permissões do `m3_app` | `USAGE` e `SELECT, EXECUTE` em `trabalho_m3` |
| Procedures visíveis | 6 |
| `npm test` | 14 testes, 14 aprovados |
| Roteiro no Edge sem janela, porta 3001 | 38 verificações, 38 aprovadas |
| Registros após os testes | Nenhum (os códigos automáticos avançaram) |

O roteiro cobriu: campo obrigatório e e-mail inválido; cadastro, listagem e exclusão das três entidades; texto com HTML exibido como texto; unidade duplicada; arquivo que não é PDF e PDF acima do limite; oito colunas, nome do pagador e ordem por ano e mês; visualizar e baixar pela lista e pelo código (SHA-256 igual); códigos inexistentes; exclusão bloqueada por vínculo; confirmação cancelada; layout em 1366 e 1920 pixels; mensagem com o servidor parado (segunda instância na porta 3002); nenhum erro de JavaScript. É um roteiro novo, também temporário e não versionado, com a mesma limitação de reprodução.

## Validação final com dados de exemplo — 30/11/2026

Etapa 05 aprovada pelo estudante em 30/11/2026.

Tabelas, procedures, trigger e `GRANT` conferidos no Workbench pelo estudante. Verificado com o `.env` local:

| Verificação | Resultado |
|---|---|
| `SHOW GRANTS` do `m3_app` | `USAGE` e `SELECT, EXECUTE` em `trabalho_m3` |
| `INSERT`, `UPDATE` e `DELETE` diretos (com `WHERE 1=0`) | Erro 1142 nos três |
| Colunas, tipos, PK, FK e `CHECK` | Iguais a `schema.sql` |
| Parâmetros das seis procedures | Iguais a `procedures.sql` |
| Dados de exemplo (mesmos de `inserts.sql`) | 4 pagadores, 4 unidades e 4 pagamentos, cadastrados pelas rotas (`CALL`) com os códigos gerados pelo banco |
| `SELECT` de `consultas.sql`, pelo `mysql2` | 4, 4 e 4 linhas; ordem 2025/12, 2026/01, 2026/02, 2026/03. A consulta por código 1 não retorna linha neste banco |
| PDF dos quatro pagamentos | SHA-256 igual ao do PDF de `inserts.sql` |
| `npm test` | 14 testes, 14 aprovados |
| Roteiro no Edge sem janela | 39 verificações, 39 aprovadas (as 38 anteriores e a abertura do PDF em nova aba, conferida visualmente) |
| Dados antes e depois dos testes | Mesma impressão SHA-256 das listagens e dos comprovantes |

Na primeira tentativa de carga, um erro no script auxiliar gravou 4 pagadores e 4 unidades com parênteses e aspas no texto. Foram excluídos pelas rotas antes da carga correta, com as tabelas sem outros registros.

## Validação dos requisitos

| Requisito | Como demonstrar | Resultado |
|---|---|---|
| RF1, RN01, RN04 | Aba **Pagamentos**: cadastrar com PDF, ver a lista, excluir pelo código | OK |
| RF2, RN02, RN04 | Aba **Pagadores**: cadastrar, listar, excluir pelo código | OK |
| RF3, RN03, RN04 | Aba **Unidades**: cadastrar, listar, excluir pelo número | OK |
| RF4 | **Consultar comprovante** com um código existente (gerado automaticamente; ver a lista); **Visualizar PDF** e **Baixar PDF** | OK |
| RF5 | Lista de pagamentos: oito colunas, nome do pagador, ordem por ano e mês (2025/12 antes de 2026/01) | OK |
| RNF01 | MySQL 8.4.9 | OK |
| RNF02 | Telas web para RF1 a RF5 | OK |
| RNF03 | Node.js com Express | OK |
| RNF04 | `package.json`: somente `express`, `multer` e `mysql2`; SQL direto em `server.js` | OK |
| RNF05 | `server.js` insere e exclui só com `CALL`; `m3_app` recebe erro 1142 em escrita direta | OK |
| RNF06 | A procedure não recebe `data_registro`; a coluna aparece preenchida | OK |

Para demonstrar o bloqueio por chave estrangeira, tente excluir o pagador de um pagamento. O pagador "Diego Sem Pagamento" pode ser excluído.

## Pendente

- [ ] Executar `inserts.sql`, `consultas.sql` e `validar.sql` no Workbench (opcional; `inserts.sql` e `validar.sql` exigem banco novo).
- [ ] Conferir a interface manualmente e em outro navegador.
