-- Trabalho M3: consultas. Base: Aula 3 (p. 105), Aula 9 (p. 219, 221),
-- Aula 16 (p. 316).

USE trabalho_m3;

-- Listar pagadores (RF2)
SELECT * FROM pagador;

-- Listar unidades (RF3)
SELECT * FROM unidade;

-- Listar pagamentos (RF1 e RF5): todas as colunas, com o nome do pagador no
-- lugar do codigo. Ordem crescente: ano e, dentro do ano, mes.
-- ORDER BY com duas colunas nao aparece nos slides: aprovado pelo usuario.
SELECT pg.id_pagamento,
       p.nome_completo AS nome_pagador,
       pg.id_unidade,
       pg.data_pagamento,
       pg.comprovante,
       pg.ano_referencia,
       pg.mes_referencia,
       pg.data_registro
FROM pagamento pg
JOIN pagador p ON pg.id_pagador = p.id_pagador
ORDER BY pg.ano_referencia, pg.mes_referencia;

-- Consultar o comprovante pelo codigo do pagamento (RF4).
-- Trocar o 1 pelo codigo desejado.
SELECT comprovante FROM pagamento WHERE id_pagamento = 1;
