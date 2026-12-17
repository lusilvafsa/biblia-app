# Errata complementar — rastreabilidade SHA de R011

**Referência:** R011, 1 Samuel 15:9. Esta errata complementa, sem substituir ou editar, `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_REGISTRO_CORRECOES_APLICADAS.csv` e o adendo de evidência R011.

## Divergência observada

A linha histórica de R011 no registro de correções apresenta:

- `sha256_antes`: `f28d1c79064b5b3b25d2e21b884399211b32435ab9f24ff8bdc92e2964e012ad`.
- `sha256_depois`: `5d00d797ce648ed7bce08258c21f416b71eb8d69d6406a2b43ec829500b29430`.

## Evidência consultada

- O arquivo de backup pré-correção `ALM1911_BACKUPS_CONSOLIDACAO_20261216T123246Z/8.json` tem SHA-256 `1633205ae970238c2580804561c7ed0539d4cdfc50b4a26f315dbff5fa19a1bd`.
- O manifesto histórico Et17 registra esse mesmo SHA para `www/data/bible/alm1911/8.json`.
- O conteúdo blob de `8.json` no HEAD de referência `54c20fff3320f2bc6ea7c718f504301ff385c16d` também tem SHA-256 `1633205ae970238c2580804561c7ed0539d4cdfc50b4a26f315dbff5fa19a1bd`.
- O manifesto pós-correções e o arquivo atual `8.json` têm SHA-256 `5d00d797ce648ed7bce08258c21f416b71eb8d69d6406a2b43ec829500b29430`.
- A busca do valor `f28d…` nos relatórios Et15, Et17, Et19 e Et20, nos manifestos histórico e pós-correções, no backup, no registro e no script `finalize_report.py` não encontrou ocorrência adicional. A comparação dos hashes integrais dos JSONs, backups e arquivos documentais/auxiliares consultados também não encontrou arquivo correspondente a `f28d…`.
- O trecho de R011 tem os mesmos bytes textuais no backup e no arquivo atual. A linha original também registra valores anterior e novo de texto iguais e resultado não aplicado.

## Conclusão

A proveniência do SHA `f28d…` **não pôde ser comprovada**. Não há evidência para atribuí-lo a outra referência, a uma versão identificável de `8.json` ou a um estado intermediário específico. O valor permanece preservado no registro histórico, sem correção retroativa. O SHA `163320…` é o hash verificável do `8.json` pré-correção preservado e confirmado pelo manifesto Et17 e pelo blob no HEAD; `5d00…` é o hash verificável do arquivo pós-correções. A diferença deve continuar marcada como pendência de rastreabilidade, sem inferir sua causa.

**Estado textual:** R011 continua `NAO_APLICADA_PENDENTE_DE_EVIDENCIA`; o texto de 1 Samuel 15:9 não foi alterado nesta regularização.
