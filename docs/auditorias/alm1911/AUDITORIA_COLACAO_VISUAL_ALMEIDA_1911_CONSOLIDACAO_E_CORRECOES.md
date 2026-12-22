# Consolidação geral e correções controladas — Almeida 1911

**Resultado:** 23 correções lexicais aplicadas; 3 divisões de versificação aplicadas; R011 não aplicado por conflito de evidência. Nenhum commit, merge ou push.

## Síntese das Etapas 1–20

O registro histórico documenta a evolução dos scans, critérios e resultados sem apagar lacunas: começou com 242 candidatos comparativos; 88 falsos positivos acrosticais foram separados; 54 referências nominais foram examinadas cumulativamente em etapas posteriores. A amostra estratificada de 25 foi congelada por hash e revalidada; os outros 29 foram examinados na Et18; Et19 ofereceu recomendações editoriais; Et20 revisou nove pendências. O cadastro/QC de 54 não é conclusão sobre todo o corpus. A pendência de origem dos 52 casos históricos continua `PENDENCIA_DOCUMENTAL_NAO_RESOLVIDA`; não há fonte nominal nem lista dos 45 restantes. Consulte o [registro geral](./AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_REGISTRO_GERAL_ETAPAS_1_20.md), que contém a cronologia, inventário de fontes/hashes, classificações e matriz por referência.

## Conciliação da contagem editorial

A Etapa 19 registrou 26 recomendações. Nesta consolidação, 23 correções lexicais foram aplicadas; R011 foi suspensa e permanece `NAO_APLICADA_PENDENTE_DE_EVIDENCIA`; R007 e R019 não foram aplicadas nesta rodada. Portanto, 23 + 1 + 2 = 26. As três divisões de versificação — R028, R034 e R053 — são alterações estruturais de limites, contabilizadas separadamente e não incluídas nas 23 correções lexicais. O registro de alterações tem 30 linhas: 23 lexicais aplicadas, 6 segmentos relativos às três divisões (dois por referência) e 1 registro de R011 não aplicado.

## Correções aplicadas

### Texto lexical

Aplicadas 23 mudanças mínimas nos IDs R001, R002, R004, R006, R008, R009, R010, R013, R014, R015, R018, R022, R023, R026, R027, R029, R031, R033, R043, R044, R049, R050 e R052. Os valores completos anterior/novo, chave JSON, hashes de arquivo e backup constam em [registro de correções](./AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_REGISTRO_CORRECOES_APLICADAS.csv).

### Versificação

R028 criou v.43, R034 criou v.54 e R053 criou v.15 com base nos limites impressos. A concatenação exata antes/depois foi preservada, índices anteriores ficaram estáveis e comentários para os índices adicionados já existiam. Nenhum texto foi removido ou inventado.

### Não aplicadas

R011 `detruiram → destruiram` foi suspenso. Et15 tem transcrição e justificativa incompatíveis; a leitura visual atual é `de-truiram` em quebra de linha e não sustenta o `s` proposto. R007 e R019 foram excluídos pelas instruções; R016/R032 permanecem paleográficos, R045 tipográfico, R051 é alinhamento Gutenberg, R054 não tem scan correto. Não se alteraram. A classe QC histórica foi preservada para todos.

## Arquivos modificados no repositório

- `www/data/bible/alm1911/0.json`
- `www/data/bible/alm1911/1.json`
- `www/data/bible/alm1911/3.json`
- `www/data/bible/alm1911/4.json`
- `www/data/bible/alm1911/5.json`
- `www/data/bible/alm1911/6.json`
- `www/data/bible/alm1911/8.json`
- `www/data/bible/alm1911/9.json`
- `www/data/bible/alm1911/10.json`
- `www/data/bible/alm1911/12.json`
- `www/data/bible/alm1911/13.json`
- `www/data/bible/alm1911/16.json`
- `www/data/bible/alm1911/17.json`
- `www/data/bible/alm1911/23.json`
- `www/data/bible/alm1911/39.json`
- `www/data/bible/alm1911/63.json`

Todos são JSON do corpus. Nenhum JavaScript, índice, comentário bíblico, configuração ou recurso de aplicação foi alterado. Antes da edição foram feitos backups dos 16 JSONs em `/sdcard/Download/ALM1911_BACKUPS_CONSOLIDACAO_20261216T123246Z`; cópias hashadas no manifesto de backup `4aceb2234151c7914f1922ea44300e6c3bd302af43f6bd2f783f3ce8ca2bccfe`.

## Manifesto e hashes

- Manifesto histórico dos 67 arquivos pré-correção: `4e886508c67d335845106484d02c896f86b16c107349eefaae15d4b5dbc23516` (preservado).
- Novo manifesto pós-correção, 67 SHA-256 individuais: [manifesto TSV](./AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_MANIFESTO_67_POS_CORRECOES.tsv), SHA-256 do arquivo/conteúdo agregado `421718da5c5e7c7b8ab5a240276e66586fe701a94750a2dd184349e4fd0cbed8`.
- Matriz pré-correção: `8e8eedfc3a4b00f4f73053ebf373bd06cb48ab1e635fc68453305f03aff70e0e`.
- Matriz geral 54: hash pré-revisão `a2c0afdf4d8acdd6ae78619698b1af4355614c41d86af796587bbf6520261fbf`; versão corrigida nesta revisão com prefixos `www/data/bible/alm1911/`, SHA-256 `c14322ac4d07627f6618eeeef8a59a02b9a1f83450ccc524e3dcf9d5a920b814`.
- Registro de correções: `957f99b495ee7566477741f4ab77d58baa302ae6da5615844924ab6ff8ffd330`.
- Diff semântico para revisão: `6cb35040154af3822b14b5baf3288e10929dcf3c57c4604233b58eb0d40bf532`.
- Adendo R011: `9e56e7ca1507bba100a02becb1220e3b12e8127e93755b1f5ed929cb233562fa`.
- Registro geral Et1–20: hash pré-revisão `edc642c6fdc92ad4ae85949acf092b0fe2764c1b406aa6c97bc613727cf41ade`; versão aclarada nesta revisão, SHA-256 registrado no relatório final pré-GitHub.

## Testes

67/67 arquivos JSON válidos, 66 livros coerentes com o índice; sintaxe JavaScript de `reader.js` validada em modo ESM; `npm test` passou com 228/228; `git diff --check` passou. Smoke test de numeração do leitor verificou 42/43, 53/54 e 14/15. A concatenação textual dos três pares é idêntica antes e depois. Não havia navegador headless nem DOM de teste para screenshot de renderização.

## Git e GitHub

Branch `comentarios-biblicos`, HEAD `54c20fff3320f2bc6ea7c718f504301ff385c16d`. Status inicial: 112 linhas, SHA `9be6bf7e1c7c1ea22140fe0eb877bcd8c7f3f9e9d3c9ad4b4288547162b4ba20`; status final: 128 linhas, SHA `2cfedb24edadafc1cf86296677d2672f5818c20b8b193972ecb9e49e812e790d`. A diferença são apenas os 16 JSONs acima; as 112 alterações anteriores permanecem.

`comentarios-biblicos` está localmente 1 commit à frente de `origin/comentarios-biblicos`; `main` local está 1 atrás de `origin/main`. Pages usa workflow (`main:/`), HTTPS ativo; último deploy consultado teve sucesso em 14/12/2026. Não há PR aberto para esta auditoria; PRs abertos vistos são Dependabot. Nenhum arquivo foi staged, nenhum commit/PR/push/merge foi executado. Para revisão futura, o diff semântico cobre somente os 16 JSONs e não os arquivos preexistentes.

## Limitações e próximos passos

1. Revisar o diff semântico e a evidência R011.
2. Aprovar separadamente a composição de eventual PR seletivo; excluir os 112 itens preexistentes.
3. Publicação em `main` e Pages somente pelo fluxo de PR após aprovação.
4. Não iniciar Etapa 21 nesta execução.

Nenhuma leitura foi modernizada; o corpus foi modificado somente nas alterações justificadas acima.
