# Instruções para desenvolvimento assistido por IA

## Escopo
Trabalho M3 de Banco de Dados. Leia README.md, docs/REQUISITOS.md, docs/REFERENCIAS.md, docs/MODELO_DADOS.md e ROADMAP.md antes de alterar arquivos. O enunciado original [M3_DB.docx](docs/material-professor/M3_DB.docx) é a fonte de verdade para os requisitos; consulte-o antes de alterar arquivos.

## Material do professor (obrigatório)
- Os arquivos em `docs/material-professor/` são originais: não modificar, converter, renomear ou sobrescrever.
- Toda implementação relacionada ao banco de dados (modelagem, SQL, procedures, trigger, consultas, permissões, conexão e acesso pelo backend) deve seguir rigorosamente os [slides do professor](docs/material-professor/BancoDeDados_RafaelQGoncalves_2026-compacto.pdf). Consulte as páginas pertinentes antes de implementar.
- Qualquer recurso não apresentado nos slides (comando, cláusula, tipo de dado, função, biblioteca ou técnica) deve ser identificado ao usuário e aprovado por ele **antes** de ser implementado. Sem aprovação explícita, não implementar. A citação de um recurso na documentação do projeto não conta como aprovação.
- Registrar cada recurso submetido e a decisão em [docs/REFERENCIAS.md](docs/REFERENCIAS.md).
- Em conflito entre enunciado e slides, apresentar o conflito ao usuário antes de implementar.

## Regras
- Use somente MySQL, Node.js, Express, HTML, CSS e JavaScript simples; driver mysql2 no lugar do mysql da Aula 16 (incompatível com a autenticação padrão do MySQL 8.4), mantendo a abordagem e a sintaxe dos slides sempre que possível. Outras trocas exigem decisão justificada e aprovada pelo usuário.
- Não use ORM, React, TypeScript, Docker, hospedagem ou serviços externos sem autorização.
- Toda inserção e exclusão nas três entidades deve passar por stored procedures via CALL, inclusive dados de teste.
- Data de registro de pagamento deve ser definida por trigger BEFORE INSERT, não pela aplicação.
- Guarde o PDF em coluna da família BLOB no MySQL; não substitua por caminho de arquivo.
- Use consultas parametrizadas; nunca concatene entrada do usuário em SQL.
- A listagem de pagamentos deve apresentar todas as informações exigidas, nome do pagador no lugar do seu código, ano e mês como níveis de ordenação. Representar o BLOB por ação de visualização/download na interface, não imprimir bytes.
- Não adicione edição, autenticação, cobrança ou funcionalidades não exigidas.
- Não versionar segredos, documentos pessoais reais ou comprovantes reais. Utilize .env.example e dados fictícios.
- Priorize código didático, nomes claros, comentários necessários e mudanças pequenas.
- Não executar operações destrutivas em bancos existentes nem alterar outros projetos.
- Trabalhar apenas na etapa autorizada; atualizar documentação e checklist após verificação. Não declarar teste executado se não foi executado.
- Explique a lógica de cada mudança ao estudante e proponha testes reproduzíveis.

## Estado atual
- Fundação concluída.
- Banco de dados implementado em `database/` e aprovado na revisão do usuário. Instalado no MySQL 8.4.9 local com `schema.sql` e `workbench.sql` (variante para o Workbench 26.7, mesma lógica de `procedures.sql` e `triggers.sql`; manter as duas versões iguais).
- Preservar a estrutura atual das tabelas, procedures, trigger e consultas. Validações adicionais de entrada ficam no backend.
- Backend implementado (`server.js`, `database.js`) com Express, Multer e `mysql2`, testado em instância temporária e aprovado na revisão do código.
- Interface web implementada em `public/` (HTML, CSS, JavaScript, Fetch), servida com `express.static`, aprovada na revisão do usuário. Roteiro do teste de navegador não versionado (ver `tests/README.md`).
- Etapa 05 aprovada em 30/11/2026: configuração local e validação no MySQL definitivo e no Edge. Requisitos validados e roteiro de demonstração em `tests/README.md`. O banco local tem dados de exemplo: preservar.
- Aplicação local: usuário `m3_app` (somente `SELECT` e `EXECUTE`), `.env` não versionado.
- Se a porta 3000 estiver ocupada, usar `PORT=3001` no `.env`; não encerrar processos de outros projetos.
- Recursos fora dos slides e sua situação: ver `docs/REFERENCIAS.md`.
- Não alterar a autenticação do serviço MySQL local nem modificar bancos existentes.
