-- Trabalho M3: insercao e exclusao (RNF05). Executar depois de schema.sql.
-- Base: Aula 13 (p. 264-269). DELETE com WHERE: Aula 3 (p. 118).
-- O prefixo p_ evita confundir parametro com coluna: em
-- "WHERE id_pagador = id_pagador" todas as linhas seriam excluidas.

USE trabalho_m3;

DELIMITER $$

CREATE PROCEDURE inserir_pagador(
    IN p_nome_completo VARCHAR(150),
    IN p_email VARCHAR(100),
    IN p_documento VARCHAR(20),
    IN p_telefone VARCHAR(20)
)
BEGIN
    INSERT INTO pagador (nome_completo, email, documento, telefone)
    VALUES (p_nome_completo, p_email, p_documento, p_telefone);
END $$

CREATE PROCEDURE excluir_pagador(IN p_id_pagador INT)
BEGIN
    DELETE FROM pagador WHERE id_pagador = p_id_pagador;
END $$

CREATE PROCEDURE inserir_unidade(
    IN p_numero VARCHAR(10),
    IN p_localizacao VARCHAR(100)
)
BEGIN
    INSERT INTO unidade (numero, localizacao)
    VALUES (p_numero, p_localizacao);
END $$

CREATE PROCEDURE excluir_unidade(IN p_numero VARCHAR(10))
BEGIN
    DELETE FROM unidade WHERE numero = p_numero;
END $$

-- Nao recebe data_registro: quem preenche e o trigger (RNF06).
CREATE PROCEDURE inserir_pagamento(
    IN p_id_pagador INT,
    IN p_id_unidade VARCHAR(10),
    IN p_data_pagamento DATE,
    IN p_comprovante MEDIUMBLOB,
    IN p_ano_referencia INT,
    IN p_mes_referencia INT
)
BEGIN
    INSERT INTO pagamento (id_pagador, id_unidade, data_pagamento,
        comprovante, ano_referencia, mes_referencia)
    VALUES (p_id_pagador, p_id_unidade, p_data_pagamento,
        p_comprovante, p_ano_referencia, p_mes_referencia);
END $$

CREATE PROCEDURE excluir_pagamento(IN p_id_pagamento INT)
BEGIN
    DELETE FROM pagamento WHERE id_pagamento = p_id_pagamento;
END $$

DELIMITER ;
