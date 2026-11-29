# Relatório geral — continuidade 0005

Registro de retomada: RETOMADA-0012.json. Produção parcial da coleção; não concluída até Apocalipse.

## Resultado desta execução

- Início: Jeremias 7:1–34, chave 23-6-0, conforme RETOMADA-0006.json.
- Novos candidatos produzidos e validados estruturalmente na ACF: 92 (56 de Jeremias, 7 de Lamentações de Jeremias, 29 de Ezequiel).
- Jeremias: 64/64 estudos e 52/52 capítulos integralmente entregues; 8 estudos anteriores preservados.
- Lamentações de Jeremias: 7/7 estudos e 5/5 capítulos integralmente entregues.
- Ezequiel: 29/62 estudos e capítulos 1–24 entregues; 33 títulos dos capítulos 25–48 ainda não produzidos.
- Novos Markdown por capítulo entregues: 75 (46 + 5 + 24), mais relatórios, notas e manifestos.
- Acumulado do escopo Êxodo–Apocalipse: 1.044 estudos produzidos e estruturalmente validados de 2.016; 972 ainda não produzidos.
- Livros integralmente entregues: 24. Ezequiel permanece em produção.
- Markdown por capítulo acumulados no escopo: 776, com hashes conferidos. Gênesis, referência anterior de 83 estudos e 50 Markdown, está preservado e não entra novamente nessas contagens. Incluindo a referência de Gênesis: 1.127 estudos distintos e 826 Markdown por capítulo.
- Novos candidatos incorporados: 0. Aprovação editorial humana: pendente para todos os candidatos desta produção.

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
| Jeremias | 52 | 64 |
| Lamentações de Jeremias | 5 | 7 |

## Validações

O gerador e o validador originais foram executados individualmente em ACF. Conferidos seis campos, tipos, chaves e identificações, limites dos títulos, referências existentes, sintaxe ES Module, ausência de duplicidades e igualdade integral dos quatro registros oficiais protegidos em cada candidato. Textos e limites do inventário de Jeremias, Lamentações e Ezequiel foram comparados à ACF atual. Os Markdown contêm os textos-base e os seis campos dos candidatos, comparados na exportação. Candidatos, cópias temporárias e entregas foram conferidos por SHA-256.

Resultado dos novos candidatos: zero erros e zero avisos estruturais. Isso não resolve pendências de fonte nem constitui aprovação histórica, doutrinária ou editorial.

Auditoria integral: `auditoria-retomada-20261113T221840418678Z.json` (24 livros, 1.015 estudos integralmente entregues, zero falhas). Auditoria parcial: `auditoria-parciais-20261113T221846482929Z.json` (37 índices parciais, 310 estudos únicos nesses índices, oito notas de fonte, zero falhas). Os índices parciais se sobrepõem aos integrais: suas quantidades não devem ser somadas. A diferença até os 1.044 estudos é Ezequiel 1–24, conferido pelos quatro índices parciais e comprovantes.

Limitação dos controles legados: a auditoria integral aponta o primeiro título do livro incompleto, sem descontar parciais; o aviso fixo do auditor parcial ainda menciona Isaías em produção. A posição efetiva está no campo next de RETOMADA-0012.json e em progresso-1044.json, e não nesses avisos genéricos.

## Entregas e hashes

Raiz de Downloads: `/storage/emulated/0/Download/estudos-titulos-biblia`.

- `jeremias/`: 52 capítulos, relatório integral, manifesto integral, relatórios e manifestos parciais preservados e `observacoes-fonte.v1.md`.
- `lamentacoes-de-jeremias/`: cinco capítulos, relatório integral e manifesto.
- `ezequiel/`: capítulos 01–24, relatórios e manifestos das faixas 001–006, 007–012, 013–018 e 019–024, além da nota de fonte.
- `HASHES-ENTREGAS-0005.sha256`: manifesto adicional dos Markdown já entregues e deste relatório; nenhum manifesto anterior é sobrescrito. Não inclui o próprio hash.

Candidatos técnicos: `/data/data/com.termux/files/home/biblia-app/producao-estudos-20261113011230374`; cópias temporárias: `/data/data/com.termux/files/usr/tmp/title-studies-lbMoqx`. Cada estudo permanece num diretório próprio, com entrada JSON, módulo candidato, fonte ACF, referências ACF, logs e resultado de validação. As entregas não substituem os candidatos técnicos.

## Pendências, avisos e divergências

Permanecem as quatro pendências anteriores de fonte: 1 Crônicas 3:12, Salmos 119:127, Eclesiastes 12:5 e formas superficiais de Isaías, registradas sem correção dos originais.

Novas ocorrências estão nas notas: Jeremias 52:31 usa Jeoiaquim na ACF local, enquanto o título e 2 Reis 25:27 usam Joaquim; Jeremias 27 apresenta a diferença entre Jeoiaquim e Zedequias. Ezequiel 24:14 traz viva isso, preservado para conferência; outras formas e variações nominais também foram registradas. Nenhum dado foi silenciosamente corrigido. Há duas novas notas com pendências de conferência de fonte, além da revisão editorial geral.

O manifesto original vazio de Levítico continua vazio; o adicional verificado permanece intacto. Candidatos falhos antigos, revisões, backups, relatórios, manifestos e trabalhos anteriores, incluindo os de Atos, foram preservados.

## Integridade

Auditoria `auditoria-integridade-execucao-20261113T221855353456Z.json`: 19.522 arquivos anteriores comparados, nenhum ausente, 166 backups anteriores idênticos. Única diferença: arquivo oficial de comentários com alterações concorrentes encadeadas pelos backups de Atos. Nenhuma escrita, restauração ou incorporação desse arquivo foi feita por esta produção. Os demais arquivos anteriores, incluindo leitor, configurações, ferramentas, testes, fixtures e documentação, mantêm os hashes.

Atos 5:38–39 tem autorização específica confirmada pelo usuário. Alterações posteriores observadas apenas em Atos 5:40–42 e 6:1–2 foram registradas em `divergencias-concorrentes-atos5-40a42-0001.json` e `divergencias-concorrentes-atos6-1a2-0001.json`; a aprovação específica dessas alterações posteriores não foi presumida.

SHA-256 de titleStudies.js, antes e depois: `d0b374424a9138f76fd897190fc47bd34574df271ec3a5454fee5b0ee82b44d7`.

SHA-256 de verseCommentaryExtra.js no início: `2a67f1cc7d609eed2acc43fc76ae40c32b19110bff287743b9bca7f9b0f1fbad`; no registro final: `efe8ead80bd238e3e016416a25d21f55f82a31524647e6719b4cbfb1ae9326f0`. A divergência é descrita acima e não foi revertida.

Não foram executados Git, commit, push, publicação, build ou APK. Não foram alterados os geradores oficiais, testes, fixtures ou documentação do aplicativo.

## Retomada exata

**Ezequiel 25:1–17 — Profecias contra Amom, Moabe, Edom e Filístia, chave 25-24-0.**

Restam 33 títulos de Ezequiel e 972 estudos no escopo até Apocalipse. Continuar sem repetir os capítulos entregues e sem pedir aprovação editorial por capítulo. Nenhum estudo está aprovado automaticamente. O limite desta entrega é Ezequiel 24; a coleção permanece em produção, não concluída.
