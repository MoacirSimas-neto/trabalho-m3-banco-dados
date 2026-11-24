# Trabalho M3 — Banco de Dados

Projeto acadêmico de gestão de pagamentos de mensalidades de condomínio, baseado no enunciado do professor Rafael Queiroz Gonçalves.

## Objetivo

Cadastrar, listar e excluir pagadores, unidades e pagamentos; armazenar comprovantes PDF no MySQL e permitir sua recuperação e visualização pelo código do pagamento.

## Tecnologias planejadas

- MySQL e MySQL Workbench
- Node.js + Express, com SQL direto pelo driver `mysql`, conforme Aula 16
- HTML, CSS e JavaScript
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
- [Modelo de dados proposto](docs/MODELO_DADOS.md)
- [Roadmap](ROADMAP.md)
- [Instruções de desenvolvimento e IA](AGENTS.md)

## Status

Fundação do repositório organizada. O banco e a aplicação ainda não estão implementados. Instruções completas de instalação e execução serão adicionadas após os testes.

Não utilize comprovantes, documentos ou credenciais reais nos testes.
