# Requisitos do Trabalho M3

Resumo fiel do enunciado M3_DB.docx, para planejamento. O documento original prevalece.

## Requisitos funcionais

| ID | Requisito | Critério de aceite |
|---|---|---|
| RF1 | Manter pagamentos (RN01) | Inserir, listar e excluir pagamento pelo código |
| RF2 | Manter pagadores (RN02) | Inserir, listar e excluir pagador pelo código |
| RF3 | Manter unidades (RN03) | Inserir, listar e excluir unidade pelo código |
| RF4 | Baixar comprovante de pagamento pelo código | Arquivo PDF recuperado e conteúdo verificável pelo usuário |
| RF5 | Listar pagamentos por ano e depois mês, exibindo todas as colunas e nome do pagador no lugar do código | Conferir ordem, datas, unidade, comprovante e demais campos; nome do pagador apresentado |

## Requisitos não funcionais

| ID | Exigência |
|---|---|
| RNF01 | SGBD MySQL |
| RNF02 | Interface para todos os RF: CLI, desktop ou web (escolha: web) |
| RNF03 | Node.js, Python ou Java (escolha: Node.js) |
| RNF04 | Proibido ORM |
| RNF05 | Inserção e deleção de registros via stored procedures |
| RNF06 | Data de registro de Pagamento atribuída por trigger |

## Regras de negócio

- RN01: pagamento possui identificador do pagador, data do pagamento, comprovante PDF em BLOB, ano e mês de referência, identificador da unidade e data de registro.
- RN02: pagador possui nome completo, e-mail, número do documento de identificação e telefone.
- RN03: unidade possui número identificador e localização.
- RN04: manter registros significa inserir, listar todos e excluir pelo código.

## Limites

Não há exigência de atualização de registros, login, valor monetário, dashboard ou hospedagem. O enunciado não define a direção da ordenação; proposta inicial ASC para ano e mês. A representação do comprovante na listagem será uma ação de visualizar/baixar o PDF. Validar a interpretação com o professor se necessário.
