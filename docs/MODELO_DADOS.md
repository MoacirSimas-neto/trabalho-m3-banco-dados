# Modelo de dados

Implementado em [database/schema.sql](../database/schema.sql). Aprovado na revisão do estudante em 29/11/2026; validação no MySQL Workbench pendente.

## Modelo ER (Aula 2, p. 38–55)

```text
PAGADOR 1 ─────── N PAGAMENTO N ─────── 1 UNIDADE
```

- Um pagador possui zero ou vários pagamentos; cada pagamento pertence a exatamente um pagador.
- Uma unidade possui zero ou vários pagamentos; cada pagamento refere-se a exatamente uma unidade.
- Não há relação direta entre pagador e unidade: o enunciado não pede. Por isso não há tabela associativa.

## pagador (RN02)

| Coluna | Tipo | Restrição | Justificativa |
|---|---|---|---|
| id_pagador | INT | PK, AUTO_INCREMENT | Código usado na exclusão (RN04) |
| nome_completo | VARCHAR(150) | NOT NULL | |
| email | VARCHAR(100) | NOT NULL | |
| documento | VARCHAR(20) | NOT NULL | Texto preserva zeros iniciais, pontos e letras |
| telefone | VARCHAR(20) | NOT NULL | Texto preserva parênteses e hífen |

## unidade (RN03)

| Coluna | Tipo | Restrição | Justificativa |
|---|---|---|---|
| numero | VARCHAR(10) | PK | O próprio "número identificador" do enunciado é o código. Texto aceita `201A`; não há cálculo com o valor. Não se criou id artificial |
| localizacao | VARCHAR(100) | NOT NULL | Texto livre, como nos exemplos do enunciado |

Consequência: o número deve ser único no condomínio. Se blocos repetirem números, ele precisa incluir o bloco (ex.: `2-101`).

## pagamento (RN01)

| Coluna | Tipo | Restrição | Justificativa |
|---|---|---|---|
| id_pagamento | INT | PK, AUTO_INCREMENT | Código usado na exclusão e no download (RF4) |
| id_pagador | INT | NOT NULL, FK → pagador | |
| id_unidade | VARCHAR(10) | NOT NULL, FK → unidade.numero | Mesmo tipo da PK referenciada |
| data_pagamento | DATE | NOT NULL | O enunciado pede data, sem horário |
| comprovante | MEDIUMBLOB | NOT NULL | PDF de até 16 MB. `BLOB` limita a 65.535 bytes |
| ano_referencia | INT | NOT NULL | |
| mes_referencia | INT | NOT NULL, CHECK 1 a 12 | Domínio do mês |
| data_registro | DATETIME | NOT NULL | Preenchida pelo trigger (RNF06) |

## Integridade referencial

As FKs não usam cascata: o MySQL recusa excluir pagador ou unidade com pagamentos vinculados (erro 1451). Exclua o pagamento primeiro.

## Normalização (Aula 4, p. 148–153)

- **1FN:** um valor por coluna. `nome_completo` e `localizacao` são tratados como atributos únicos, como no enunciado.
- **2FN:** todas as chaves primárias são simples, logo não há dependência parcial.
- **3FN:** nenhum atributo não-chave depende de outro. `pagamento` guarda só o código do pagador; o nome vem por JOIN. Ano e mês de referência não derivam de `data_pagamento` (é possível pagar um mês atrasado).

## Regras não criadas (confirmar com o professor, se desejar)

- `documento` único por pagador.
- Um único pagamento por unidade, ano e mês.
- Faixa válida para `ano_referencia`.
- Rejeição de texto vazio (`NOT NULL` aceita `''`).
- Verificação de que o conteúdo do BLOB é PDF (a tratar no backend).
