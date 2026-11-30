# Roadmap — M3

Meta de estudo e desenvolvimento: concluir até 28/11/2026, com 29/11 como reserva. Datas são metas pessoais, não o prazo oficial do professor.

## 24/11 — Fundação
- [x] Criar repositório privado.
- [x] Organizar estrutura e documentação.
- [x] Registrar proposta de modelagem.
- [x] Revisar modelo e preparar DDL (feito em 29/11).

## 25/11 — Banco de dados (feito e revisado em 29/11; falta o Workbench)
- [x] Criar schema e relacionamentos.
- [x] Implementar seis procedures de inserção/exclusão.
- [x] Criar trigger BEFORE INSERT para data de registro.
- [x] Criar consultas de listagem e dados fictícios.
- [x] Validar scripts pelo cliente `mysql` em instância temporária (MySQL 8.4.9).
- [ ] Validar todos os scripts no MySQL Workbench (30/11: `schema.sql` e `workbench.sql` executados no 26.7).

## 26/11 — Backend (feito e revisado em 29/11; falta o MySQL do estudante)
- [x] Configurar Node.js, Express, `mysql2` e Multer.
- [x] Validar as entradas no backend (ver `docs/REFERENCIAS.md`).
- [x] Implementar conexão local e consultas parametrizadas.
- [x] Implementar rotas de listagem, cadastro e exclusão (CALL).
- [x] Receber PDF, armazenar como BLOB e recuperá-lo pelo código.
- [x] Testar erros e chaves estrangeiras (instância temporária do MySQL 8.4.9).
- [x] Validar o formato do e-mail e tratar a perda de conexão com o MySQL.
- [x] Executar a aplicação com o MySQL do estudante (30/11).

## 27/11 — Frontend (feito e aprovado em 29/11)
- [x] Criar telas de pagadores, unidades e pagamentos.
- [x] Implementar formulários, tabelas, exclusão por código e mensagens.
- [x] Permitir download e visualização do PDF.
- [x] Conferir ordenação e colunas da listagem.
- [x] Testar a interface no Microsoft Edge (instância temporária do MySQL 8.4.9; roteiro não versionado).

## 28/11 — Validação e entrega (feito e aprovado em 30/11, no MySQL definitivo)
- [x] Validar RF1–RF5, RNF01–RNF06 e RN01–RN04 (30/11, MySQL local).
- [x] Verificar que toda inserção e exclusão utiliza CALL.
- [x] Conferir data atribuída pelo trigger.
- [x] Conferir integridade do PDF recuperado.
- [x] Atualizar README com instalação/execução.
- [x] Registrar evidências sem dados reais e preparar roteiro de demonstração (30/11, `tests/README.md`).

## 29/11 — Reserva
- [ ] Corrigir pendências, se houver.

Cada etapa precisa ser validada antes da próxima. Não marque testes como aprovados sem execução.
