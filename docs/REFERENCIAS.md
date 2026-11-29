# Referências acadêmicas

Fonte: [BancoDeDados_RafaelQGoncalves_2026-compacto.pdf](material-professor/BancoDeDados_RafaelQGoncalves_2026-compacto.pdf) (345 páginas), Prof. Dr. Rafael Queiroz Gonçalves. Numeração abaixo corresponde às páginas do PDF.

Enunciado: [M3_DB.docx](material-professor/M3_DB.docx).

## Regra de aderência aos slides

Toda implementação relacionada ao banco de dados deve seguir rigorosamente os slides do professor. Qualquer recurso não apresentado neles deve ser identificado e aprovado pelo usuário **antes** de ser implementado. A tabela abaixo é um índice de consulta, não uma lista completa do conteúdo dos slides.

| Aula | Páginas de referência | Aplicação |
|---|---|---|
| 2–4 | Modelo ER, SQL e normalização | Modelagem, PK, FK e tabelas |
| 9 | Agregações e junções | JOIN e consultas |
| 10 | DCL | Permissões, se aplicável |
| 13 | 262–281 | Procedures, parâmetros IN, CALL e DELIMITER; atividade da p. 281 |
| 14 | A partir de 282; p. 292 em especial | Trigger BEFORE INSERT, FOR EACH ROW, NEW e NOW() |
| 16 | 315–317 | Conexão Node.js com mysql, consultas parametrizadas, leitura/escrita de BLOB como Buffer |

## Adaptações ao M3

- O exemplo de trigger da página 292 preenche data automaticamente. Aplicar à entidade pagamento.
- Os exemplos de BLOB nas páginas 316–317 utilizam imagens; adaptar ao formato PDF.
- O exemplo de escrita faz INSERT direto; no M3 substituí-lo por CALL, conforme RNF05.
- A interface web e recebimento de arquivos pelo navegador são complementos de implementação, não exemplos verificados nesses slides.
- Não é necessário implementar functions ou views próprias para cumprir o enunciado.

## Recursos fora dos slides

Registrar aqui antes de implementar. Os itens listados em outros documentos também precisam ser conferidos nos slides.

| Recurso | Motivo | Situação |
|---|---|---|
| `MEDIUMBLOB` | `BLOB` (p. 317) limita o PDF a 65.535 bytes | Aprovado em 29/11/2026 |
| `ORDER BY` com duas colunas | RF5; slides mostram uma coluna (p. 221, 235, 236) | Aprovado em 29/11/2026 |
| Interface web (HTML, CSS, JavaScript) | Escolha para o RNF02 | Aprovado em 29/11/2026, para a próxima etapa |
| Express | Backend e rotas | Aprovado em 29/11/2026, exclusivamente para a próxima etapa |
| Multer | Envio do PDF pelo navegador | Aprovado em 29/11/2026, exclusivamente para a próxima etapa |
| `mysql2` | `mysql` não suporta a autenticação do MySQL 8.4 | Aprovado em 29/11/2026 por compatibilidade com o MySQL 8.4 |

Nenhuma dessas bibliotecas foi instalada.

### Recursos complementares dos testes

- `CASE WHEN`: usado somente em `tests/validar.sql`, para exibir `OK` ou `FALHOU`. Não faz parte dos scripts do banco. Aparece nos slides (Aula 3, p. 116–117).
- PDF literal de `database/inserts.sql`: dado fictício de teste; construção descrita em [database/README.md](../database/README.md).

## Incompatibilidade do driver `mysql` (consultada em 29/11/2026)

- Última versão publicada: 2.18.1 ([registro npm](https://registry.npmjs.org/mysql/latest)). O [histórico de mudanças](https://raw.githubusercontent.com/mysqljs/mysql/master/Changes.md) não registra suporte a `caching_sha2_password`.
- A [proposta de suporte (PR 2233)](https://github.com/mysqljs/mysql/pull/2233) consta como aberta.
- No MySQL 8.4, `mysql_native_password` vem [desativado por padrão](https://dev.mysql.com/doc/refman/8.4/en/native-pluggable-authentication.html). Na instância temporária 8.4.9 o plugin apareceu como `DISABLED` e `caching_sha2_password` como `ACTIVE`.
- Não verificado: conexão real com Node.js (sem instalar dependências) e configuração do serviço `MySQL84`.

A busca nos slides foi feita sobre o texto extraído do PDF; conteúdo presente apenas em imagens não foi conferido.

## Base de cada comando do banco

| Recurso | Aula e página |
|---|---|
| `CREATE DATABASE`, `USE`, `CREATE TABLE`, `AUTO_INCREMENT` | 3, p. 94 |
| `FOREIGN KEY ... REFERENCES`, `NOT NULL` | 3, p. 101; efeito na exclusão, p. 76 |
| `VARCHAR`, `INT`, `DATE`, `DATETIME` | 3, p. 94, 101, 103 |
| `CHECK ... BETWEEN` | 7, p. 178; 8, p. 200 |
| `DELIMITER`, `CREATE PROCEDURE`, `IN`, `BEGIN`/`END`, `CALL` | 13, p. 264–268 |
| `INSERT`, `DELETE ... WHERE` | 3, p. 104, 118 |
| `CREATE TRIGGER`, `BEFORE INSERT`, `FOR EACH ROW`, `SET NEW`, `now()` | 14, p. 291–292 |
| `SELECT`, `AS`, comentários `--` | 3, p. 95, 105, 107 |
| `JOIN ... ON`, apelido de tabela | 9, p. 219 |
| `ORDER BY` | 9, p. 221 |
| Variável `@` e `SET` | 13, p. 267 |
| Leitura do BLOB pelo código | 16, p. 316 |
| Validação: `SHOW PROCEDURE STATUS`, `SHOW TRIGGERS` | 13, p. 269; 14, p. 290 |
| Validação: `SELECT ... INTO`, `count`, `max`, `CASE` | 13, p. 265; 9, p. 229; 3, p. 116 |

Opções do cliente (`--force`, `--binary-as-hex`) são de ferramenta de teste, não fazem parte do banco.

## Matriz de rastreabilidade

"Banco OK" significa testado conforme [tests/README.md](../tests/README.md). Backend e interface não foram implementados.

| Requisito | Arquivo | Conteúdo do professor | Aula, página | Implementação | Testes |
|---|---|---|---|---|---|
| RF1 manter pagamentos | `schema.sql`, `procedures.sql`, `consultas.sql` | DDL, procedures, SELECT | 3, p. 94–105; 13, p. 264 | Banco concluído; interface pendente | Banco OK |
| RF2 manter pagadores | mesmos | mesmos | mesmos | Banco concluído; interface pendente | Banco OK |
| RF3 manter unidades | mesmos | mesmos | mesmos | Banco concluído; interface pendente | Banco OK |
| RF4 baixar comprovante | `consultas.sql` | Leitura de BLOB | 16, p. 316 | Parcial: consulta pronta; download pendente | Exportação pelo cliente OK |
| RF5 listagem ordenada | `consultas.sql` | JOIN, ORDER BY | 9, p. 219, 221 | Consulta concluída; interface pendente | Banco OK |
| RNF01 MySQL | `database/` | MySQL | 3, p. 94 | Concluído | OK em 8.4.9 |
| RNF02 interface | `public/` | — | — | Pendente | Não executados |
| RNF03 Node.js | `server.js`, `database.js` | Driver `mysql` (será usado `mysql2`) | 16, p. 315 | Pendente | Não executados |
| RNF04 sem ORM | scripts SQL | SQL direto | 16, p. 315 | Atendido no banco | Inspeção |
| RNF05 procedures | `procedures.sql`, `inserts.sql` | Procedures e CALL | 13, p. 264–269 | Banco concluído; backend deve usar CALL | Banco OK |
| RNF06 trigger | `triggers.sql` | Trigger BEFORE INSERT | 14, p. 292 | Concluído | OK |
| RN01 dados do pagamento | `schema.sql` | Modelo ER, DDL, BLOB | 2, p. 38–55; 3, p. 101 | Concluído | OK |
| RN02 dados do pagador | `schema.sql` | DDL | 3, p. 94 | Concluído | OK |
| RN03 dados da unidade | `schema.sql` | DDL | 3, p. 94 | Concluído | OK |
| RN04 inserir, listar, excluir | `procedures.sql`, `consultas.sql` | Procedures, SELECT | 13, p. 264; 3, p. 105 | Banco concluído; interface pendente | Banco OK |

## Pontos de atenção nos slides (para o backend)

- P. 315: um exemplo concatena valor no SQL. Usar a forma com `?` do mesmo slide.
- P. 317: grava com `INSERT` direto e usa `imageBuffer` sem defini-lo. Usar `CALL` e o Buffer do arquivo recebido.
- P. 315–317: usam o pacote `mysql`. Trocar por `mysql2` (ver incompatibilidade acima), mantendo `createConnection` e `query` com `?` como nos slides.
- P. 274 (usuário com `GRANT EXECUTE`): sugestão para o backend, ainda não implementada.

## Achados da revisão dos parâmetros (para o backend)

Testados no MySQL 8.4.9 com `sql_mode` padrão (estrito). **Decisão de 29/11/2026:** as validações adicionais de entrada ficam no backend, sem mudanças desnecessárias no SQL.

| Entrada | Comportamento do banco | Tratar no backend |
|---|---|---|
| Texto com aspas e `DROP TABLE` | Gravado como texto, nada executado | Usar `?` |
| `'1 OR 1=1'` em código inteiro | Erro 1265 | Validar inteiro |
| `NULL` nas exclusões | Nenhuma linha afetada | Checar linhas afetadas |
| Texto maior que a coluna, ou PDF acima de 16.777.215 bytes | Erro 1406 | Mensagem e limite de envio |
| `excluir_unidade` com 10 caracteres e um espaço no fim | O espaço excedente é descartado e a unidade é excluída | Remover espaços |
| Data `2026-02-30` | Erro 1292 | Mensagem |
| Mês `1.5` | Arredondado para 2 | Exigir inteiro |
| Ano `-5` | Aceito | Validar faixa, se aprovado |
| Texto vazio nos campos | Aceito | Exigir preenchimento |
| Comprovante que não é PDF | Aceito | Validar o arquivo |
| Unidade `201a` quando existe `201A` | Mesma unidade; o pagamento guarda `201a` | Enviar o número como cadastrado |

Esse comportamento de modo estrito depende do `sql_mode` ativo na criação das procedures.

## Arquivos originais

Os originais estão em `docs/material-professor/` e não devem ser modificados.
