-- Trabalho M3: dados ficticios, inseridos somente por CALL (RNF05).
-- Executar depois de schema.sql, procedures.sql e triggers.sql, em banco VAZIO:
-- os pagamentos supoem que os pagadores receberam os codigos 1, 2 e 3.
-- Base: Aula 13 (p. 264, 267: CALL e variavel com SET).

USE trabalho_m3;

CALL inserir_pagador('Ana Exemplo', 'ana@example.com', 'DOC-FICTICIO-001', '(00) 90000-0001');
CALL inserir_pagador('Bruno Modelo', 'bruno@example.com', 'DOC-FICTICIO-002', '(00) 90000-0002');
CALL inserir_pagador('Carla Teste', 'carla@example.com', 'DOC-FICTICIO-003', '(00) 90000-0003');
CALL inserir_pagador('Diego Sem Pagamento', 'diego@example.com', 'DOC-FICTICIO-004', '(00) 90000-0004');

CALL inserir_unidade('101', 'Bloco 1, primeiro andar');
CALL inserir_unidade('102', 'Bloco 1, primeiro andar');
CALL inserir_unidade('201A', 'Bloco 2, segundo andar');
CALL inserir_unidade('301', 'Bloco 2, terceiro andar');

-- PDF valido de uma pagina, somente com caracteres ASCII, ficticio.
-- Nao editar: alterar o conteudo invalida as posicoes da tabela xref.
SET @comprovante = '%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>
endobj
4 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
5 0 obj
<< /Length 77 >>
stream
BT /F1 14 Tf 50 780 Td (COMPROVANTE FICTICIO - TRABALHO M3 - SEM VALOR) Tj ET
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000311 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
438
%%EOF
';

-- Fora de ordem de proposito, para validar a ordenacao do RF5.
CALL inserir_pagamento(1, '101', '2026-03-05', @comprovante, 2026, 3);
CALL inserir_pagamento(2, '102', '2025-12-10', @comprovante, 2025, 12);
CALL inserir_pagamento(3, '201A', '2026-01-08', @comprovante, 2026, 1);
CALL inserir_pagamento(1, '101', '2026-02-06', @comprovante, 2026, 2);
