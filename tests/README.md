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

## Pendente

- [ ] Executar no MySQL Workbench (os testes acima usaram instância temporária e cliente `mysql`).
- [ ] Executar a aplicação com o MySQL do estudante.
- [ ] Conferir a interface manualmente e em outro navegador.
