# Relatório geral de produção — retomada 0003

Data UTC: 2026-11-13T20:00:33.219174+00:00

A coleção ainda não está concluída. A autorização abrange a continuidade até Apocalipse. Este registro conserva o ponto exato de continuação, sem solicitar nova aprovação para cada livro.

## Resultado acumulado

- Livros produzidos integralmente e entregues para auditoria editorial: 21.
- Estudos desses livros: 856.
- Livro em produção: Isaías, 21 de 88 estudos; capítulos 1–12 entregues em Markdown.
- Total produzido e verificado estruturalmente: 877 de 2016 estudos previstos.
- Ainda não produzidos: 1139, dos quais 67 são de Isaías.
- Markdown por capítulo conferidos em Downloads: 641.
- Relatórios finais por livro: 21; Isaías tem dois relatórios parciais. Relatórios parciais anteriores de Salmos foram preservados.
- Aprovação editorial: pendente para todos os 877 candidatos novos.
- Erros e avisos do validador nos candidatos: 0. As pendências da fonte abaixo permanecem abertas e não são detectadas por esse validador estrutural.

## Livros entregues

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

## Arquivos e retomada

Candidatos e controles: `/data/data/com.termux/files/home/biblia-app/producao-estudos-20261113011230374`.

Cópias técnicas temporárias: `/data/data/com.termux/files/usr/tmp/title-studies-lbMoqx`.

Markdown: `/storage/emulated/0/Download/estudos-titulos-biblia/`, em pastas por livro. Cada estudo inclui identificação, chave, intervalo, texto-base ACF, seis campos, resultado técnico e hash do candidato.

Próximo candidato: **Isaías 13:1–22 — Juízo sobre Babilônia**, chave **22-12-0**. Não foram produzidos candidatos de Isaías 13 em diante. O mapa completo de Isaías foi conferido: 66 capítulos, 88 títulos. 4:1 e 14:1–2 não têm título próprio, e o capítulo 16 não tem título cadastrado. Nenhum intervalo deve ser ampliado para preencher essas lacunas.

Controle operacional: `RETOMADA-0003.json` e `progresso-0877.json`. A auditoria dos livros finalizados aponta o primeiro título do livro ainda não finalizado; esse apontamento não substitui a retomada parcial, que é 22-12-0.

## Verificações

O gerador e o validador originais foram usados individualmente na ACF. Os quatro estudos oficiais foram comparados por seus objetos completos em cada candidato. Sintaxe ES Module, identificação, campos, referências, limites, ausência de duplicidade e correspondência entre conteúdo técnico e Markdown foram conferidos. Os hashes das cópias técnicas e dos arquivos de Downloads foram comparados. Isso não equivale a revisão ou aprovação histórica, teológica e editorial.

A conferência geral abrangeu 2727 arquivos anteriores e não encontrou divergências além das mudanças concorrentes de comentários tratadas separadamente. As 83 referências técnicas de Gênesis e seus 50 Markdown também foram conferidos. As cinco notas adicionais de fonte ou delimitação foram comparadas com Downloads.

Auditoria de livros: `auditoria-retomada-20261113T195902832287Z.json`.

Auditoria de parciais e notas: `auditoria-parciais-20261113T195904137935Z.json`.

## Preservação e hashes observados

Somente arquivos novos de produção foram gravados. Nenhum arquivo oficial, ferramenta original, fixture, teste, documentação original, configuração, estudo anterior ou backup foi modificado por esta produção. Não houve incorporação, Git, publicação, build ou APK.

| Arquivo | SHA-256 observado |
|---|---|
| `www/data/titleStudies.js` | `d0b374424a9138f76fd897190fc47bd34574df271ec3a5454fee5b0ee82b44d7` |
| `www/data/verseCommentaryExtra.js` | `6eb5ba4ac5f7fe2a3b0b36e583a2e0613b585e0fa829102d0afe244264c4edc1` |
| `www/js/features/bible/reader.js` | `6fdafcf5abe8a37d9f41fdf44d7fdf8c5f217af64f469ef14c1de74839419daa` |
| `scripts/title-studies/core.cjs` | `8917076c6ee73c53d3b337ecfc91996996d1d848575f6e37981d6ab6060a4141` |
| `tests/fixtures/title-studies/existing.json` | `1d8d68d568c12f87c7395cedb36b1379be75481fdb450d7d6acf625d41a5f29e` |

O hash de titleStudies.js permaneceu idêntico ao início. A confirmação recebida classificou Atos 5:34 como autorizado, inclusive conceitos em string. O hash de verseCommentaryExtra.js passou de `4f00aaee3ca036a62afcd29a62c9b68a4637496190b735e4bb53fd556dfa1271` para o valor acima durante alterações concorrentes. A cadeia de backups mostra mudanças isoladas em 43-4-34, 43-4-35 e 43-4-36, correspondentes a Atos 5:35–37. Não foram escritas por esta produção; sua classificação editorial não foi presumida. Arquivo e backups foram preservados, sem restauração. Registro: `divergencias-concorrentes-atos5-35a37-0001.json`.

## Pendências e ocorrências preservadas

- 1 Crônicas 3:12: omissão local de Azarias na sequência genealógica, já documentada.
- Salmos 119:127: versículo local truncado; ACF externa conferida e lacuna registrada, sem corrigir o original.
- Eclesiastes 12:5: grafia local pranteadore, preservada e documentada.

As notas de Ester e Jó permanecem preservadas, incluindo observações de grafia e de delimitação. O manifesto vazio original de Levítico foi mantido; o adicional verificado continua como referência, conforme a autorização recebida.

Salmos 13 teve uma tentativa interrompida por referência com nome não reconhecido. A revisão usa Lamentações de Jeremias 3:21–26 e foi validada. O diretório inicial, o log e os checkpoints antigos foram preservados; apenas a revisão validada integra os Markdown. A errata de metadados está em `errata-metadados-progresso-salmos13-0001.json`.

Uma auditoria foi chamada antes da cópia de Eclesiastes e falhou por ausência dos arquivos em Downloads. Após a entrega, a auditoria foi repetida e passou. Não houve restauração nem sobrescrita.

A validação estrutural está registrada; a coleção e sua auditoria editorial ainda têm trabalho pendente. Os materiais são candidatos para revisão, não estudos incorporados.
