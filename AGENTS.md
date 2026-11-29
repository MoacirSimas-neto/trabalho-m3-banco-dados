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
- Use somente MySQL, Node.js, Express, HTML, CSS e JavaScript simples; driver mysql conforme Aula 16, salvo decisão justificada e aprovada pelo usuário.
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

## Estado inicial
Somente fundação. Não iniciar implementação de funcionalidades até autorização explícita da próxima etapa.
