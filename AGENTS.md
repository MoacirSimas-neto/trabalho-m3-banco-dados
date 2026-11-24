# Instruções para desenvolvimento assistido por IA

## Escopo
Trabalho M3 de Banco de Dados. Leia README.md, docs/REQUISITOS.md, docs/REFERENCIAS.md, docs/MODELO_DADOS.md e ROADMAP.md antes de alterar arquivos. O enunciado original M3_DB.docx é a fonte de verdade; consulte-o quando disponível.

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
