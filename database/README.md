# Banco de dados

Banco `trabalho_m3`, MySQL 8.4.

## Ordem de execução

| # | Script | Conteúdo |
|---|---|---|
| 1 | `schema.sql` | Banco, três tabelas, PK, FK e restrições. Falha se o banco já existir |
| 2 | `procedures.sql` | Seis procedures de inserção e exclusão |
| 3 | `triggers.sql` | Preenche `pagamento.data_registro` |
| 4 | `inserts.sql` | Dados fictícios por `CALL`. Exige banco vazio |
| 5 | `consultas.sql` | Listagens (RF5) e consulta do comprovante |

Opcional, após o passo 4: [../tests/validar.sql](../tests/validar.sql).

## Atenção: banco já existente

Os scripts são para criar um banco novo. Antes de começar, confira com `SHOW DATABASES;` se `trabalho_m3` já existe.

Se `schema.sql` retornar o erro `1007` (`database exists`), **interrompa a execução**: não continue o arquivo e não execute os scripts seguintes. Eles alterariam o banco existente (por exemplo, `inserts.sql` acrescentaria registros). Não apague o banco sem antes conferir o que há nele.

## MySQL Workbench

Abra cada arquivo (**File > Open SQL Script**) e execute o script inteiro (ícone do raio), na ordem acima, mantendo a opção de parar no primeiro erro ativada. Se você a desativou para rodar `validar.sql`, reative depois. **Validação no Workbench pendente.**

## Linha de comando

Abra o cliente na pasta do projeto (`mysql -u SEU_USUARIO -p --binary-as-hex`) e execute:

```sql
source database/schema.sql
source database/procedures.sql
source database/triggers.sql
source database/inserts.sql
source database/consultas.sql
```

Execute um comando por vez e confira o resultado: no modo interativo, o `source` pode continuar após um erro.

`--binary-as-hex` evita que o terminal imprima os bytes do PDF. Para cadastrar textos com acentos pelo terminal do Windows, acrescente `--default-character-set=utf8mb4`.

## Uso das procedures

```sql
CALL inserir_pagador(nome_completo, email, documento, telefone);
CALL inserir_unidade(numero, localizacao);
CALL inserir_pagamento(id_pagador, id_unidade, data_pagamento, comprovante, ano, mes);
CALL excluir_pagador(id_pagador);
CALL excluir_unidade(numero);
CALL excluir_pagamento(id_pagamento);
```

Excluir um código inexistente não gera erro: nenhuma linha é afetada.

## Comprovante de teste

É um **dado fictício de teste**, sem qualquer informação real. Trata-se de um PDF válido de uma página (621 bytes) com a frase "COMPROVANTE FICTICIO - TRABALHO M3 - SEM VALOR", gravado como texto literal na variável `@comprovante` de `inserts.sql`.

Como foi construído:

- Cinco objetos PDF: catálogo, lista de páginas, página, fonte Helvetica e conteúdo com o texto.
- Tabela `xref` com a posição, em bytes, de cada objeto; `startxref` aponta para a própria tabela.
- Somente caracteres ASCII, sem aspas simples nem barra invertida, para caber em um literal SQL.
- Montado por um script auxiliar temporário, não versionado, que calculou as posições.

Não edite esse trecho: qualquer mudança desloca as posições. O arquivo depende de quebras de linha LF e dos espaços no fim das linhas da `xref` (ver `.gitattributes`).

Um PDF binário de 103.265 bytes foi testado direto na procedure (ver [testes](../tests/README.md)). O envio de PDF pela aplicação será validado na integração com Node.js (Aula 16, p. 317).
