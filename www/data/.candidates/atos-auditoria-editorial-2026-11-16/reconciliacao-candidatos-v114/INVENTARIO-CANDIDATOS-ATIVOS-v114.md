# Reconciliação do inventário de candidatos — sucessor v114

## Cobertura B/C

A revisão de classes por referência identificou 683 referências B/C (640 B e 43 C). No inventário anterior, havia 681 referências B/C com candidato válido e duas lacunas: Atos 20:32 (C) e Atos 26:29 (B). Os sucessores criados neste controle completam as duas lacunas. O conjunto canônico passa a ter 683 referências B/C com candidato estruturalmente válido, com referência e chave correspondentes.

## Correções e exclusões lógicas (sem apagar arquivos)

- Atos 20:32: candidato sucessor criado porque o relatório Lote 072 classificou C e trouxe texto corrigido, mas o módulo atos20/lote-004.mjs não continha a chave.
- Atos 26:29: texto candidato estava no módulo atos26/lote-003.mjs sob a chave 43-25-27, que aponta para 26:28. O registro sucessor usa 43-25-28. O original permanece preservado e não deve ser contado como candidato válido de 26:29.
- Atos 1:24 e 1:26: aparecem como candidatos em atos2/lote-001.mjs, embora os relatórios classifiquem esses comentários A; ficam fora do conjunto B/C ativo.
- Atos 7:38–42: aparecem em lote-005.mjs e lote-005-v2.mjs; a v2 é sucessora declarada e canônica. As entradas deslocadas 7:44–47 em v1 permanecem históricas e inválidas.
- Atos 9:32, 9:35, 9:38 e 9:41: há módulos LOTE-COMPLEMENTAR antigos e os novos módulos de auditoria; o módulo auditoria-complementar-9-32-43-v1.mjs é o conjunto canônico desta complementação.
- Atos 27:31, 27:36 e 27:38: há cópias nos arquivos do Lote 095, num módulo complementar pré-existente e no módulo auditoria complementar. O módulo auditoria-complementar-27-29-38-v1.mjs é o conjunto canônico desta complementação; os históricos ficam preservados.
- atos17/lote-005.mjs e atos18/lote-001.mjs exportam somente a chave literal undefined e objeto vazio; não representam candidatos válidos.
- A varredura anterior de 685 chaves distintas inclui essas entradas históricas, as chaves deslocadas e candidatos fora de B/C. Não equivale ao total de candidatos ativos.

## Resultado técnico

Foram criados dois módulos sucessores, um registro cada. Ambos passam em sintaxe ES Module, importação, chave, referência ACF e presença dos quatro campos textuais. O inventário canônico B/C conta 683 referências únicas, embora os arquivos históricos contenham sobreposições documentadas. A aprovação editorial continua pendente.
