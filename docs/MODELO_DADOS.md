# Modelo de dados — proposta inicial

Ainda não é o DDL definitivo.

## pagador
- id_pagador: INT, PK, AUTO_INCREMENT
- nome_completo: VARCHAR
- email: VARCHAR
- documento: VARCHAR (preserva zeros iniciais)
- telefone: VARCHAR

## unidade
- numero: identificador da unidade, PK (tipo a confirmar; pode ser VARCHAR para números com letras)
- localizacao: VARCHAR

## pagamento
- id_pagamento: INT, PK, AUTO_INCREMENT
- id_pagador: FK para pagador
- id_unidade: FK para unidade.numero, com mesmo tipo
- data_pagamento: DATE
- comprovante: tipo da família BLOB, dimensionado para PDF (proposta MEDIUMBLOB)
- ano_referencia: INT
- mes_referencia: INT, entre 1 e 12
- data_registro: DATETIME, atribuída pelo trigger

## Relacionamentos
- Pagador 1:N Pagamento
- Unidade 1:N Pagamento

Proposta: bloquear exclusão de pagador/unidade que ainda possua pagamentos vinculados (FK sem cascata). Excluir primeiro o pagamento quando apropriado. Não inventar restrição de pagamento único por mês sem confirmação do enunciado.

Revisar tipos, tamanhos e restrições antes de escrever schema.sql.
