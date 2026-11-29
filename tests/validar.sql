-- Validacao do banco M3. Executar UMA vez, logo apos inserts.sql, em um banco
-- de teste. Os comandos da parte 3 DEVEM falhar: use "mysql --force" (ou, no
-- Workbench, desative "Stop on error"). Registros temporarios sao excluidos.
-- CASE WHEN (Aula 3, p. 116-117) e um recurso complementar usado somente nestes
-- testes, para exibir OK ou FALHOU. Nao faz parte dos scripts do banco.

USE trabalho_m3;

-- 1. Objetos criados
SHOW PROCEDURE STATUS; -- conferir as seis com Db = trabalho_m3
SHOW TRIGGERS;

-- 2. Procedures e trigger
SELECT comprovante INTO @pdf FROM pagamento WHERE id_pagamento = 1;
SET @antes = now();

CALL inserir_pagador('Teste Temporario', 'temp@example.com', 'DOC-TEMP', '(00) 90000-9999');
SELECT max(id_pagador) INTO @pagador FROM pagador;
CALL inserir_unidade('999', 'Bloco de teste');
CALL inserir_pagamento(@pagador, '999', '2026-04-05', @pdf, 2026, 4);
SELECT max(id_pagamento) INTO @pagamento FROM pagamento;

SELECT 'insercao pelas procedures' AS teste,
    CASE WHEN count(*) = 1 THEN 'OK' ELSE 'FALHOU' END AS resultado
FROM pagamento WHERE id_pagamento = @pagamento AND id_pagador = @pagador;

SELECT 'trigger preencheu data_registro' AS teste,
    CASE WHEN count(*) = 1 THEN 'OK' ELSE 'FALHOU' END AS resultado
FROM pagamento
WHERE id_pagamento = @pagamento AND data_registro >= @antes AND data_registro <= now();

SELECT 'comprovante recuperado igual ao enviado' AS teste,
    CASE WHEN count(*) = 1 THEN 'OK' ELSE 'FALHOU' END AS resultado
FROM pagamento WHERE id_pagamento = @pagamento AND comprovante = @pdf;

-- 3. Integridade: cada comando abaixo deve retornar ERRO
CALL excluir_pagador(@pagador);                                        -- 1451
CALL excluir_unidade('999');                                           -- 1451
CALL inserir_pagamento(9999, '999', '2026-04-05', @pdf, 2026, 4);      -- 1452
CALL inserir_pagamento(@pagador, 'XXX', '2026-04-05', @pdf, 2026, 4);  -- 1452
CALL inserir_pagamento(@pagador, '999', '2026-04-05', @pdf, 2026, 0);  -- 3819
CALL inserir_pagamento(@pagador, '999', '2026-04-05', @pdf, 2026, 13); -- 3819
CALL inserir_pagamento(@pagador, '999', '2026-04-05', NULL, 2026, 4);  -- 1048
CALL inserir_unidade('999', 'Duplicada');                              -- 1062

-- 4. Exclusao pelas procedures (primeiro o pagamento)
CALL excluir_pagamento(@pagamento);
SELECT 'exclusao de pagamento' AS teste,
    CASE WHEN count(*) = 0 THEN 'OK' ELSE 'FALHOU' END AS resultado
FROM pagamento WHERE id_pagamento = @pagamento;

CALL excluir_pagador(@pagador);
SELECT 'exclusao de pagador' AS teste,
    CASE WHEN count(*) = 0 THEN 'OK' ELSE 'FALHOU' END AS resultado
FROM pagador WHERE id_pagador = @pagador;

CALL excluir_unidade('999');
SELECT 'exclusao de unidade' AS teste,
    CASE WHEN count(*) = 0 THEN 'OK' ELSE 'FALHOU' END AS resultado
FROM unidade WHERE numero = '999';

SELECT 'dados de teste preservados' AS teste,
    CASE WHEN count(*) = 4 THEN 'OK' ELSE 'FALHOU' END AS resultado
FROM pagamento;
