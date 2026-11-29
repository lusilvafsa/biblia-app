# Relatório geral — execução de continuidade 0004

Data UTC: 2026-11-13T21:11:57.920091+00:00

A coleção permanece em produção e não foi declarada concluída. Todos os candidatos novos aguardam revisão humana; validação técnica não equivale a aprovação editorial.

## Produção desta execução

- Retomada inicial: Isaías 13:1–22, chave `22-12-0`, conforme RETOMADA-0003.json.
- Estudos novos produzidos: 75 — os 67 títulos restantes de Isaías e oito estudos de Jeremias 1–6.
- Isaías integral: 88 títulos contemplados, 66 Markdown por capítulo, relatório final, nota de fonte e manifesto conferidos em Downloads. Os 21 candidatos e 12 Markdown anteriores permaneceram idênticos.
- Jeremias parcial: oito estudos, seis Markdown por capítulo, relatório parcial e manifesto conferidos em Downloads. O levantamento prevê 52 capítulos e 64 títulos, todos com ACF disponível.
- Markdown novos por capítulo nesta execução: 60.
- Gerador e validador originais executados individualmente na ACF para os 75 candidatos novos: zero erros e zero avisos técnicos.
- Sintaxe ES Module conferida; campos, chaves, intervalos e referências bíblicas examinados pelo validador. Os textos das referências ACF estão preservados junto dos candidatos.
- Comparação integral dos quatro registros oficiais em cada candidato; nenhum estudo foi incorporado.
- Correspondência dos seis campos entre candidatos e Markdown conferida, além dos hashes das cópias técnicas e de Downloads.

## Acumulado e ponto de retomada

- Livros produzidos integralmente e entregues para auditoria: 22, de Êxodo a Isaías.
- Estudos dos livros integralmente entregues: 944.
- Livro atual: Jeremias, oito de 64 títulos produzidos; capítulos 1–6 salvos; 56 estudos ainda necessários no livro.
- Total produzido e tecnicamente verificado: 952 de 2016 estudos previstos de Êxodo a Apocalipse.
- Ainda não produzidos na coleção: 1064.
- Estudos pendentes de aprovação editorial: 952.
- Markdown por capítulo já salvos e conferidos: 701.

**Próximo título exato: Jeremias 7:1–34 — O Sermão no Templo, chave `23-6-0`.** Nenhum candidato desse título ou dos posteriores foi produzido nesta execução.

Controle operacional mais recente: `RETOMADA-0006.json`, acompanhado de `progresso-0952.json`. As auditorias de livros finalizados apontam o primeiro título do livro ainda não finalizado; esse campo não substitui o controle parcial atualizado de Jeremias. A autorização para continuar até Apocalipse permanece válida, sem necessidade de aprovação editorial por capítulo.

## Livros integralmente entregues

| Livro | Capítulos | Estudos |
|---|---:|---:|
| Êxodo | 40 | 81 |
| Levítico | 27 | 40 |
| Números | 36 | 56 |
| Deuteronômio | 34 | 65 |
| Josué | 24 | 34 |
| Juízes | 21 | 32 |
| Rute | 4 | 6 |
| 1 Samuel | 31 | 38 |
| 2 Samuel | 24 | 33 |
| 1 Reis | 22 | 47 |
| 2 Reis | 25 | 51 |
| 1 Crônicas | 29 | 38 |
| 2 Crônicas | 36 | 47 |
| Esdras | 10 | 15 |
| Neemias | 13 | 21 |
| Ester | 10 | 14 |
| Jó | 42 | 37 |
| Salmos | 150 | 150 |
| Provérbios | 31 | 22 |
| Eclesiastes | 12 | 16 |
| Cânticos | 8 | 13 |
| Isaías | 66 | 88 |

## Localização dos arquivos

Diretório técnico: `/data/data/com.termux/files/home/biblia-app/producao-estudos-20261113011230374`.

- `isaias/estudos/`: candidatos individuais, conteúdo JSON, textos ACF, referências e resultados de validação.
- `isaias/indice-producao.v1.json`: índice integral dos 88 estudos e hashes.
- `isaias/markdown/`: versão integral dos 66 capítulos, relatório final e manifesto.
- `jeremias/estudos/`: oito candidatos dos capítulos 1–6.
- `jeremias/indice-parcial-001-006.json`: índice, resultados e hashes da entrega parcial.
- `controle/`: lotes editoriais, planos, manifestos de integridade, comprovantes, relatórios e registros de retomada novos.

Cópias técnicas temporárias: `/data/data/com.termux/files/usr/tmp/title-studies-lbMoqx/`.

Downloads: `/storage/emulated/0/Download/estudos-titulos-biblia/isaias/` e `/storage/emulated/0/Download/estudos-titulos-biblia/jeremias/`.

Os relatórios e manifestos anteriores, inclusive os parciais de Isaías, foram preservados. A entrega integral somente copiou nomes ainda ausentes após comparar os arquivos já presentes por SHA-256.

## Hashes centrais e preservação

| Arquivo | SHA-256 observado ao fim |
|---|---|
| `www/data/titleStudies.js` | `d0b374424a9138f76fd897190fc47bd34574df271ec3a5454fee5b0ee82b44d7` |
| `www/data/verseCommentaryExtra.js` | `2a67f1cc7d609eed2acc43fc76ae40c32b19110bff287743b9bca7f9b0f1fbad` |
| `www/js/features/bible/reader.js` | `6fdafcf5abe8a37d9f41fdf44d7fdf8c5f217af64f469ef14c1de74839419daa` |
| `scripts/title-studies/core.cjs` | `8917076c6ee73c53d3b337ecfc91996996d1d848575f6e37981d6ab6060a4141` |
| `tests/fixtures/title-studies/existing.json` | `1d8d68d568c12f87c7395cedb36b1379be75481fdb450d7d6acf625d41a5f29e` |

O hash de titleStudies.js permaneceu idêntico. Leitor, fixture e ferramenta original também permaneceram idênticos. O manifesto desta execução conferiu 18.036 arquivos preexistentes, incluindo 165 backups: todos os backups anteriores e todos os demais arquivos comparados permaneceram intactos, com uma única diferença no arquivo de comentários por operação concorrente.

Não é correto afirmar que o hash de verseCommentaryExtra.js permaneceu igual: ele passou de `6eb5ba4ac5f7fe2a3b0b36e583a2e0613b585e0fa829102d0afe244264c4edc1` para `f0314f7e6c12e49cc2451410f5a056d761c0440ec65f21828b9a9b48cdc98b44` e depois para `2a67f1cc7d609eed2acc43fc76ae40c32b19110bff287743b9bca7f9b0f1fbad`. Os backups de Atos 5:38 e 5:39 permitem comparar a cadeia: apenas `43-4-37` e depois `43-4-38` mudaram; não houve inclusão ou remoção de chaves. Essas alterações não foram escritas por esta produção. Foram preservadas, sem restauração ou sobrescrita, e sua aprovação editorial não foi presumida.

Registro separado: `divergencias-concorrentes-atos5-38a39-0001.json`.

## Auditorias e hashes de entrega

- Integridade desta execução: `auditoria-integridade-execucao-20261113T211043790180Z.json`.
- Manifesto inicial: `integridade-execucao-20261113T201116515224Z.json`.
- Livros finalizados: `auditoria-retomada-20261113T210426507001Z.json` — 22 livros, 944 estudos, 717 Markdown de capítulos e relatórios conferidos, sem falhas registradas.
- Parciais e notas: `auditoria-parciais-20261113T210954800371Z.json` — 25 índices parciais e seis notas conferidas, sem falhas. Não somar estudos de parciais já cobertos por índices finais.
- Relatório final de Isaías, SHA-256: `867d730200b2d6f55434cf2ad0b750f853db8e184a662ef647c32848c9383998`.
- Manifesto integral de Isaías, SHA-256: `cb16dbfca5a9822fe17c05421a2a780f8f8b71138d563aa55e87f3c6109aa3e0`.
- Manifesto parcial de Jeremias 1–6, SHA-256: `eb0370590a236672a7da6ccd815104bb4c145dc0dadf591f6539ec6e7d0e2907`.

## Pendências editoriais e de fonte

Todas as aprovações humanas permanecem pendentes. As referências foram verificadas quanto à existência e limites na ACF e relacionadas editorialmente à passagem; a revisão humana de sua pertinência e das interpretações continua necessária.

Em Isaías, as formas locais `os seu mortos` (26:21), `sua mão lhas tens repartido` (34:17) e `te detenhas` (64:7) foram registradas e mantidas nas transcrições. O mapa não possui títulos para 4:1, 14:1–2 ou para o capítulo 16. Esses textos foram lidos como contexto; o capítulo 16 recebeu Markdown com zero estudos. Não houve preenchimento artificial de intervalos. A nota completa está em `isaias/observacoes-fonte.v1.md` e também em Downloads.

Permanecem as notas anteriores de 1 Crônicas, Ester, Jó, Salmos e Eclesiastes. O manifesto original vazio de Levítico e seu adicional verificado foram preservados. Nenhuma divergência histórica foi apagada ou tratada como correção automática.

Apenas arquivos novos de produção foram escritos. Não houve edição dos dados oficiais, backups, geradores, testes ou documentação do aplicativo, nem incorporação, commit, push, publicação, build ou APK.
