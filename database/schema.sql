-- Trabalho M3: estrutura do banco. Executar primeiro, uma unica vez.
-- Falha de proposito se o banco ja existir: nada e apagado.
-- ATENCAO: com o erro 1007 (banco ja existe), pare e nao execute o restante
-- deste arquivo nem os scripts seguintes.
-- Base: Aula 3 (p. 94, 101), Aula 7 (p. 178), Aula 8 (p. 200).

CREATE DATABASE trabalho_m3;
USE trabalho_m3;

-- RN02
CREATE TABLE pagador (
    id_pagador INT PRIMARY KEY AUTO_INCREMENT,
    nome_completo VARCHAR(150) NOT NULL,
    email VARCHAR(100) NOT NULL,
    documento VARCHAR(20) NOT NULL,
    telefone VARCHAR(20) NOT NULL
);

-- RN03: o numero identificador e texto para aceitar valores como '201A'.
CREATE TABLE unidade (
    numero VARCHAR(10) PRIMARY KEY,
    localizacao VARCHAR(100) NOT NULL
);

-- RN01. MEDIUMBLOB (ate 16 MB) nao aparece nos slides: aprovado pelo usuario.
-- As chaves estrangeiras impedem excluir pagador ou unidade com pagamentos (p. 76).
CREATE TABLE pagamento (
    id_pagamento INT PRIMARY KEY AUTO_INCREMENT,
    id_pagador INT NOT NULL,
    id_unidade VARCHAR(10) NOT NULL,
    data_pagamento DATE NOT NULL,
    comprovante MEDIUMBLOB NOT NULL,
    ano_referencia INT NOT NULL,
    mes_referencia INT NOT NULL CHECK (mes_referencia BETWEEN 1 AND 12),
    data_registro DATETIME NOT NULL, -- preenchida pelo trigger
    FOREIGN KEY (id_pagador) REFERENCES pagador(id_pagador),
    FOREIGN KEY (id_unidade) REFERENCES unidade(numero)
);
