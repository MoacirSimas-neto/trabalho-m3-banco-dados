# Trabalho M3 — Banco de Dados

Projeto acadêmico de gestão de pagamentos de mensalidades de condomínio, baseado no enunciado do professor Rafael Queiroz Gonçalves.

## Objetivo

Cadastrar, listar e excluir pagadores, unidades e pagamentos; armazenar comprovantes PDF no MySQL e permitir sua recuperação e visualização pelo código do pagamento.

## Tecnologias

- MySQL 8.4 e MySQL Workbench
- Node.js + Express, com SQL direto, na abordagem da Aula 16. Driver `mysql2`, pois o `mysql` não suporta a autenticação padrão do MySQL 8.4 (ver [referências](docs/REFERENCIAS.md))
- Interface web em HTML, CSS e JavaScript
- Multer, para receber o PDF pelo navegador
- Git e GitHub

Sem ORM. Execução local. Nenhum serviço externo é necessário.

## Organização

| Caminho | Responsabilidade |
|---|---|
| `database/` | Estrutura SQL, procedures, trigger, consultas e dados de teste |
| `public/` | Interface web |
| `docs/` | Requisitos, referências e decisões |
| `tests/` | Roteiros de validação e evidências fictícias |
| `server.js` | Entrada do backend e rotas |
| `database.js` | Configuração de conexão |
| `.env.example` | Modelo de variáveis de ambiente, sem segredos |

## Documentação

- [Requisitos e critérios de aceite](docs/REQUISITOS.md)
- [Referências do professor](docs/REFERENCIAS.md)
- [Modelo de dados](docs/MODELO_DADOS.md)
- [Scripts do banco e ordem de execução](database/README.md)
- [Testes e resultados](tests/README.md)
- [Roadmap](ROADMAP.md)
- [Instruções de desenvolvimento e IA](AGENTS.md)

## Status

| Parte | Situação |
|---|---|
| Banco de dados | Implementado em `database/` e testado no MySQL 8.4.9 pelo cliente `mysql`. Aprovado na revisão; validação no Workbench pendente |
| Backend | Não implementado |
| Interface web | Não implementada |

Para criar o banco, siga [database/README.md](database/README.md). Instruções de instalação e execução da aplicação serão adicionadas quando ela existir.

Não utilize comprovantes, documentos ou credenciais reais nos testes.
