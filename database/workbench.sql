-- Trabalho M3: procedures e trigger para o MySQL Workbench 26.7.
-- Substitui procedures.sql e triggers.sql, com a mesma logica. Executar depois
-- de schema.sql. Motivo: esse Workbench envia o delimitador ($$) ao servidor
-- e causa o erro 1064. Como cada rotina tem um unico comando, DELIMITER e
-- BEGIN/END sao dispensaveis (adaptacao autorizada pelo usuario).
-- Base: Aula 13 (p. 264-269), Aula 14 (p. 289-292), Aula 3 (p. 118).

USE trabalho_m3;

CREATE PROCEDURE inserir_pagador(
    IN p_nome_completo VARCHAR(150),
    IN p_email VARCHAR(100),
    IN p_documento VARCHAR(20),
    IN p_telefone VARCHAR(20)
)
    INSERT INTO pagador (nome_completo, email, documento, telefone)
    VALUES (p_nome_completo, p_email, p_documento, p_telefone);

CREATE PROCEDURE excluir_pagador(IN p_id_pagador INT)
    DELETE FROM pagador WHERE id_pagador = p_id_pagador;

CREATE PROCEDURE inserir_unidade(
    IN p_numero VARCHAR(10),
    IN p_localizacao VARCHAR(100)
)
    INSERT INTO unidade (numero, localizacao)
    VALUES (p_numero, p_localizacao);

CREATE PROCEDURE excluir_unidade(IN p_numero VARCHAR(10))
    DELETE FROM unidade WHERE numero = p_numero;

-- Nao recebe data_registro: quem preenche e o trigger (RNF06).
CREATE PROCEDURE inserir_pagamento(
    IN p_id_pagador INT,
    IN p_id_unidade VARCHAR(10),
    IN p_data_pagamento DATE,
    IN p_comprovante MEDIUMBLOB,
    IN p_ano_referencia INT,
    IN p_mes_referencia INT
)
    INSERT INTO pagamento (id_pagador, id_unidade, data_pagamento,
        comprovante, ano_referencia, mes_referencia)
    VALUES (p_id_pagador, p_id_unidade, p_data_pagamento,
        p_comprovante, p_ano_referencia, p_mes_referencia);

CREATE PROCEDURE excluir_pagamento(IN p_id_pagamento INT)
    DELETE FROM pagamento WHERE id_pagamento = p_id_pagamento;

CREATE TRIGGER pagamento_data_registro BEFORE INSERT
ON pagamento
FOR EACH ROW
    SET NEW.data_registro = now();
