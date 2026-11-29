-- Trabalho M3: data de registro do pagamento (RNF06).
-- Executar depois de schema.sql e antes de inserts.sql.
-- Base: Aula 14 (p. 289-292).

USE trabalho_m3;

DELIMITER $

CREATE TRIGGER pagamento_data_registro BEFORE INSERT
ON pagamento
FOR EACH ROW
BEGIN
    SET NEW.data_registro = now();
END$

DELIMITER ;
