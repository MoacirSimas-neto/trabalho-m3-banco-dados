# Referências acadêmicas

Fonte: [BancoDeDados_RafaelQGoncalves_2026-compacto.pdf](material-professor/BancoDeDados_RafaelQGoncalves_2026-compacto.pdf) (345 páginas), Prof. Dr. Rafael Queiroz Gonçalves. Numeração abaixo corresponde às páginas do PDF.

Enunciado: [M3_DB.docx](material-professor/M3_DB.docx).

## Regra de aderência aos slides

Toda implementação relacionada ao banco de dados deve seguir rigorosamente os slides do professor. Qualquer recurso não apresentado neles deve ser identificado e aprovado pelo usuário **antes** de ser implementado. A tabela abaixo é um índice de consulta, não uma lista completa do conteúdo dos slides.

| Aula | Páginas de referência | Aplicação |
|---|---|---|
| 2–4 | Modelo ER, SQL e normalização | Modelagem, PK, FK e tabelas |
| 9 | Agregações e junções | JOIN e consultas |
| 10 | DCL | Permissões, se aplicável |
| 13 | 262–281 | Procedures, parâmetros IN, CALL e DELIMITER; atividade da p. 281 |
| 14 | A partir de 282; p. 292 em especial | Trigger BEFORE INSERT, FOR EACH ROW, NEW e NOW() |
| 16 | 315–317 | Conexão Node.js com mysql, consultas parametrizadas, leitura/escrita de BLOB como Buffer |

## Adaptações ao M3

- O exemplo de trigger da página 292 preenche data automaticamente. Aplicar à entidade pagamento.
- Os exemplos de BLOB nas páginas 316–317 utilizam imagens; adaptar ao formato PDF.
- O exemplo de escrita faz INSERT direto; no M3 substituí-lo por CALL, conforme RNF05.
- A interface web e recebimento de arquivos pelo navegador são complementos de implementação, não exemplos verificados nesses slides.
- Não é necessário implementar functions ou views próprias para cumprir o enunciado.

## Recursos fora dos slides

Registrar aqui antes de implementar. Os itens listados em outros documentos (como o tipo MEDIUMBLOB proposto em MODELO_DADOS.md) também precisam ser conferidos nos slides.

| Recurso | Motivo | Situação |
|---|---|---|
| Interface web | Escolha para o RNF02 | Aguardando aprovação |
| Recebimento de arquivos pelo navegador | Envio do comprovante PDF | Aguardando aprovação |

## Arquivos originais

Os originais estão em `docs/material-professor/` e não devem ser modificados.
