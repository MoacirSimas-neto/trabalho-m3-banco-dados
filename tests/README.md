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

## Pendente

- [ ] Executar no MySQL Workbench (os testes acima usaram instância temporária e cliente `mysql`).
- [ ] Inserir e baixar um PDF binário fictício pelo Node.js.
- [ ] Rejeitar arquivo que não seja PDF (backend).
- [ ] Testar telas (frontend).
