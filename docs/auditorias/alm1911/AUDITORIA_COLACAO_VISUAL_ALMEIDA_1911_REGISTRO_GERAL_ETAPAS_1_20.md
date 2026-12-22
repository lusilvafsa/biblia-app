# Registro geral da auditoria de colação visual Almeida 1911 — Etapas 1–20 e consolidação

**Projeto:** Bíblia de Estudo LS (`/data/data/com.termux/files/home/biblia-app`).<br>
**Data da consolidação:** 2026-12-16.<br>
**Escopo:** registro histórico das Etapas 1–20, cadastro dos 54 casos e correções controladas autorizadas nesta consolidação. Este documento não substitui relatórios anteriores.

## Estado atual e preservação

Branch `comentarios-biblicos`; HEAD `54c20fff3320f2bc6ea7c718f504301ff385c16d`. Estado de referência antes da consolidação: 112 entradas em `git status --short`, SHA-256 `9be6bf7e1c7c1ea22140fe0eb877bcd8c7f3f9e9d3c9ad4b4288547162b4ba20`. As 112 entradas preexistentes permaneceram; foram acrescentadas apenas 16 modificações esperadas de JSON sob `www/data/bible/alm1911/`. Estado final: 128 entradas, SHA-256 `2cfedb24edadafc1cf86296677d2672f5818c20b8b193972ecb9e49e812e790d`. Nenhuma alteração preexistente foi descartada, apagada ou incorporada. Não houve commit, merge, push, reset, stash, clean, restore, checkout ou switch.

### Captura literal inicial do Git

```text
 M android/app/build.gradle
 M android/app/capacitor.build.gradle
 M android/app/src/main/java/com/biblia/deestudo/MainActivity.java
 M android/app/src/main/java/com/biblia/deestudo/MediaNotificationPlugin.java
 M android/app/src/main/java/com/biblia/deestudo/MediaNotificationService.java
 M android/build.gradle
 M android/capacitor.settings.gradle
 M capacitor.config.json
 M data/bibleVersions.js
 M index.html
 M package-lock.json
 M package.json
 D patches/@capacitor-firebase+authentication+8.5.1.patch
 M www/css/animations.css
 M www/css/components.css
 M www/data/bibleVersions.js
 M www/index.html
 M www/js/data-access/bibleRepository.js
 M www/js/data-access/titleRepository.js
 M www/js/features/assistant/assistant.js
 M www/js/features/bible/bookList.js
 M www/js/features/bible/chapterExplanation.js
 M www/js/features/bible/reader.js
 M www/js/features/bible/selectionToolbar.js
 M www/js/features/bible/studyCorner.js
 M www/js/features/bible/titleStudyDetail.js
 M www/js/features/bible/verseExplanation.js
 M www/js/features/home/home.js
 M www/js/features/ministry/ministryList.js
 M www/js/features/onboarding/onboarding.js
 M www/js/features/profile/profile.js
 M www/js/main.js
 M www/js/state/bibleVersion.js
 M www/js/supabaseAuth.js
 M www/js/supabaseClient.js
 M www/js/utils/bibleReferenceSpeech.js
 M www/js/utils/mediaSession.js
 M www/js/utils/speech.js
 M www/privacidade.html
?? AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA5_CORRECOES_DOCUMENTAIS.md
?? AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA6.md
?? AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA7.md
?? android/app/src/main/assets/
?? android/app/src/main/java/com/biblia/deestudo/audio/
?? android/app/src/nativeDiagnostic/
?? android/app/src/production/
?? audit-tar.json
?? "h -u origin auditoria-integridade-2026-11-29"
?? lista-estudos-genesis-incorporados.md
?? mainactivity-inspecao-20261208.tmp
?? patches/@capacitor-firebase+authentication+8.5.1.patch.disabled
?? publicar_apk.sh
?? scripts/title-studies/generate-audio-catalog.cjs
?? scripts/title-studies/generate-native-catalog.cjs
?? supabase/.temp/
?? tests/.favoritesRepository.integridade.test.mjs
?? tests/.profile.integridade.sync-isolada.test.mjs
?? tests/.progressRepository.integridade.test.mjs
?? tests/android-media-notification-contract.test.cjs
?? tests/assistant-autogrow-send-visual.test.cjs
?? tests/assistant-chat-light-account-icon.test.cjs
?? tests/assistant-gold-transparent-theme.test.cjs
?? tests/assistant-icon-standardization.test.cjs
?? tests/assistant-light-theme-avatars.test.cjs
?? tests/audio-playback-controller.test.cjs
?? tests/bible-reference-speech.test.cjs
?? tests/bible-repository-cache.test.cjs
?? tests/bible-versions-availability.test.cjs
?? tests/browser-media-playback-sync.test.cjs
?? tests/home-icon-theme-banner.test.cjs
?? tests/java/
?? tests/media-session-diagnostics.test.cjs
?? tests/media-session-integration.test.cjs
?? tests/ministry-outline-generation.test.cjs
?? tests/native-progressive-study-queue.test.cjs
?? tests/native-study-audio-layers.test.cjs
?? tests/native-study-audio-parity.test.cjs
?? tests/native-title-study-catalog.test.cjs
?? tests/reader-assistant-icon.test.cjs
?? tests/reader-title-study-highlight.test.cjs
?? tests/supabase-oauth-mobile.test.cjs
?? tests/title-study-audio-catalog.test.cjs
?? tests/title-study-audio-checkpoint.test.cjs
?? tests/title-study-audio-follow.test.cjs
?? tests/title-study-detail-navigation.test.cjs
?? tests/title-study-reference-queue.test.cjs
?? tests/web-asset-packaging.test.cjs
?? tests/web-speech-interruption.test.cjs
?? tmp/
?? v.voiceURI
?? www/.privacidade.revisada.candidate.html
?? www/.privacidade.revisada.v2.candidate.html
?? www/.privacidade.revisada.v3.candidate.html
?? www/.privacidade.revisada.v4.candidate.html
?? www/assets/hero-light.png
?? www/assets/icons/assistant-angel-gold.png
?? www/css/audio-player.css
?? www/data/title-study-audio-catalog.json
?? www/data/title-study-narration-catalog.sqlite
?? www/js/auth/
?? www/js/data-access/.favoritesRepository.integridade.candidate.mjs
?? www/js/data-access/.progressRepository.integridade.candidate.mjs
?? www/js/data-access/.statsRepository.integridade.candidate.mjs
?? www/js/data-access/titleRepository.js.failed-version-cache-20261208-064155
?? www/js/features/audio/
?? www/js/features/ministry/ministryOutlineGeneration.mjs
?? www/js/features/profile/.profile.integridade.progress-sync-20261129.candidate.mjs
?? www/js/features/profile/.profile.integridade.sync-isolada-20261129.candidate.mjs
?? www/js/utils/.dailyNotification.integridade.candidate.mjs
?? www/js/utils/mediaSessionCore.mjs
?? www/js/utils/mediaSessionDiagnostics.mjs
?? www/js/utils/textareaAutoGrow.js
```

Delta esperado produzido nesta consolidação: os 16 arquivos bíblicos listados em “Arquivos modificados”; nenhum dos 112 itens anteriores desapareceu.

## Histórico cronológico resumido

| Etapa | Objetivo e resultado registrado |
|---|---|
| Base/1 | Inventário inicial de 242 candidatos comparativos; identificou 88 falsos positivos ligados aos acrostícios de Lamentações. A ferramenta visual não estava disponível, então nenhum desses foi declarado erro confirmado. |
| 2 | Instalou Netpbm/libtiff de forma pontual e iniciou inspeção visual de quatro referências; distinguiu o fac-símile impresso do Gutenberg como testemunhos diferentes. |
| 3 | Reexaminou Gênesis 35:2 e dez candidatos A adicionais; acumulou 14/154 candidatos visualmente examinados, preservando inconclusivos e variantes. |
| 4 | Reexaminou inconclusivos e prosseguiu prioridade A; totalizou 33/154, com 18 erros, 7 variantes, 5 diferenças Gutenberg, 1 alinhamento e 2 inconclusivos. |
| 5 | Examinou 21 novos candidatos A; resultados cumulativos documentados de 54 referências (22 erros, 7 variantes, 20 diferenças Gutenberg, 4 alinhamentos e 1 inconclusivo). Não aplicou correções. |
| 5 — complemento | Recuperou e conferiu documentalmente os hashes de Levítico 16:10 e 1 Samuel 20:42–43. |
| 6 | Corrigiu documentação da Etapa 5, reexaminou Deut. 4:4, Salmos 38:1, 2 Sam. 23:27 e Josué 14:12; iniciou continuidade dos 46 candidatos A sem promover leitura ilegível. |
| 7 | Procurou scans para os candidatos A, documentou alinhamento/índice, hashes e limitações; destacou oito possíveis erros para reexame independente. |
| 8 | Reexaminou independentemente oito referências da Etapa 7; a classificação corrigida não aceitou automaticamente os oito como erros. |
| 9 | Analisou os 37 candidatos restantes da lista A e propôs amostragem independente das 52 colações; reconheceu 100 referências únicas e 54 candidatos B à parte. |
| 10 | Selecionou sete colações para revalidação estratificada; comparou Gutenberg por ID e investigou decodificação TIFF por libtiff. |
| 11 | Reconstituiu rastreabilidade dos 37 e tentou retomar os 45 alegados restantes; identificou discrepância de universo 52×54. |
| 12 | Reconstruiu nominalmente o conjunto cumulativo de 54 e o cadastro mestre; não inferiu quais duas referências separariam esse conjunto dos 52 históricos. |
| 13 | Investigou fontes primárias para os 52; nenhuma lista nominal foi comprovada. `PENDENCIA_DOCUMENTAL_NAO_RESOLVIDA`; amostra dos 45 suspensa. |
| 14 | Formalizou a pendência e um plano amostral alternativo dos 54; nenhuma amostra foi executada nesta etapa. |
| 15 | Com autorização expressa, congelou universo de 54 por hash e selecionou deterministicamente 25 (cotas 11/23, 3/6, 8/19, 2/5, 1/1); fez reexame visual independente. |
| 16 | Auditoria de reprodutibilidade da seleção, imagens e casos especiais, inclusive Êxodo 16:7/16:20. |
| 17 | Recalculou os 54 digests, reconciliou R008/R017 e aprovou a seleção reproduzível. |
| 18 | Examinou visualmente os 29 registros não selecionados; completou o exame do universo documental 54 sem extrapolar para todo o corpus. |
| 19 | Revisão editorial dos 54; listou 26 recomendações de correção, mantendo as questões paleográficas, tipográficas e de versificação sem autorização implícita. |
| 19.1 | Comparou 15 pares de colunas duplicadas e criou cadastro normalizado; recalculou manifesto dos 67 JSONs e estabeleceu hash canônico. |
| 19.2–19.2.2 | Investigou divergência de transcrição de hash; concluiu `DIVERGENCIA_NAO_REPRODUZIDA`; erratas documentaram que a divergência apareceu no pedido, não nas cópias originais. |
| 20 | Reexaminou nove pendências visuais/paleográficas/tipográficas/de versificação; manteve `APROVADO_COM_RESSALVAS`, sem alterar o corpus. |
| Consolidação | Confrontou o estado real dos JSONs com as propostas; aplicou 23 correções lexicais seguras e três divisões de limite impresso. R011 foi suspenso por inconsistência de evidência. |

## Universo e classificações dos 54 registros

Os 54 IDs nominais são `R001–R054`. O estrato congelado determinístico é seleção histórica; a coluna de QC é resultado visual posterior. Eles não são intercambiáveis. Os estratos, preservados, são:

| Estrato congelado | Total | IDs |
|---|---:|---|
| `ERRO_CONFIRMADO_NO_CORPUS` | 23 | R001, R002, R004, R006, R007, R009, R011, R013, R014, R016, R017, R018, R019, R022, R023, R026, R027, R029, R031, R033, R043, R044, R052 |
| `VARIANTE_CONFIRMADA_DA_IMPRESSAO` | 6 | R003, R005, R008, R010, R012, R030 |
| `DIFERENCA_EXCLUSIVA_DO_GUTENBERG` | 19 | R015, R020, R021, R024, R025, R035, R036, R037, R038, R039, R040, R041, R042, R045, R046, R047, R048, R049, R050 |
| `PROBLEMA_DE_ALINHAMENTO_OU_VERSIFICACAO` | 5 | R028, R034, R051, R053, R054 |
| `INCONCLUSIVO` | 1 | R032 |

Classificações QC finais preservadas da Etapa 18/19 (não recalculadas após correções):

| QC final | Total | IDs |
|---|---:|---|
| `ERRO_CONFIRMADO_NO_CORPUS` | 27 | R001, R002, R004, R006, R007, R008, R009, R010, R011, R013, R014, R015, R018, R019, R022, R023, R026, R027, R029, R031, R033, R043, R044, R045, R049, R050, R052 |
| `VARIANTE_CONFIRMADA_DA_IMPRESSAO` | 11 | R003, R005, R012, R016, R017, R030, R035, R036, R037, R046, R048 |
| `DIFERENCA_EXCLUSIVA_DO_GUTENBERG` | 10 | R020, R021, R024, R025, R038, R039, R040, R041, R042, R047 |
| `PROBLEMA_DE_ALINHAMENTO_OU_VERSIFICACAO` | 5 | R028, R034, R051, R053, R054 |
| `INCONCLUSIVO` | 1 | R032 |

A matriz detalhada de um registro por ID, com avaliação editorial, evidência/hash, proposta e situação atual, está em [MATRIZ_GERAL_54.csv](./AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_MATRIZ_GERAL_54.csv). O CSV preserva estrato e QC originais; não transforma recomendação em correção aplicada. Na revisão pré-GitHub, foi corrigido somente o prefixo do campo `arquivo_corpus`, agora `www/data/bible/alm1911/`; 54 IDs e demais células preservados. SHA-256 da versão revisada: `c14322ac4d07627f6618eeeef8a59a02b9a1f83450ccc524e3dcf9d5a920b814`.

### Amostras e cobertura

- Amostra congelada Et15: 25 IDs — R005, R006, R007, R008, R009, R011, R012, R016, R017, R020, R022, R023, R024, R025, R031, R032, R038, R040, R041, R044, R049, R050, R051, R052, R054. As classes finais foram revalidadas na Et17.
- Os 29 IDs não selecionados na amostra e examinados na Et18: R001, R002, R003, R004, R010, R013, R014, R015, R018, R019, R021, R026, R027, R028, R029, R030, R033, R034, R035, R036, R037, R039, R042, R043, R045, R046, R047, R048 e R053. A matriz final é a referência nominal integral.
- Os 88 falsos positivos acrosticais de Lamentações permanecem em universo separado; não se somam aos 54 registros.
- A pendência documental `52 × 54` continua não resolvida: não existe fonte primária encontrada com a composição nominal dos 52 históricos. Não há lista válida dos “45 restantes”. Levítico 16:10 e 1 Samuel 20:42–43 são reexames especiais, sem prova de que expliquem a diferença.

## Etapas 15–20: resultados e decisões

Et15 congelou os 54 por manifesto/hash e selecionou deterministicamente 25. Et16/17 reproduziram cotas e digests e reconciliaram R008/R017. Et18 inspecionou os 29 restantes. O QC consolidado dos 54 ficou em 27 erros, 11 variantes impressas, 10 diferenças exclusivas do Gutenberg, 5 alinhamentos e 1 inconclusivo; isso é histórico do cadastro visual, não veredito sobre o corpus inteiro. Et19 sugeriu 26 alterações e separou 5 revisões de versificação, R045 tipográfico e R016/R032 inconclusivos. Et20 reviu nove pendências: R007/R016/R032 paleográficas; R045 tipográfica; R028/R034/R053 limites; R051 desalinhamento Gutenberg; R054 imagem incompatível.

## As 26 recomendações editoriais da Etapa 19

| ID | Referência | Proposta histórica | Situação desta consolidação |
|---|---|---|---|
| R001 | Gênesis 14:7 | Lepois → Depois | Aplicada |
| R002 | Gênesis 22:13 | o seus → os seus | Aplicada |
| R004 | Êxodo 4:16 | aconlecerá → acontecerá | Aplicada |
| R006 | Números 12:10 | qua era → que era | Aplicada |
| R007 | Deuteronômio 4:4 | che*astes → chegastes | Não aplicada: excluída/pendência |
| R008 | Deuteronômio 6:10 | indroduzido → introduzido | Aplicada |
| R009 | Josué 7:4 | Dai → Hai | Aplicada |
| R010 | Juízes 2:17 | anteu → antes | Aplicada |
| R011 | 1 Samuel 15:9 | detruiram → destruiram | Não aplicada: evidência contraditória |
| R013 | 1 Crônicas 8:12 | filhor → filhos | Aplicada |
| R014 | 2 Crônicas 12:13 | commeçou → começou | Aplicada |
| R015 | Gênesis 49:33 | os seu pés → os seus pés | Aplicada |
| R018 | Êxodo 21:4 | sen corpo → seu corpo | Aplicada |
| R019 | Levítico 16:10 | Recompor o trecho à leitura impressa, incluindo “vivo perante o Senhor, para fazer expiação com elle”. | Não aplicada: excluída/pendência |
| R022 | Deuteronômio 7:19 | teu olhos → teus olhos | Aplicada |
| R023 | Deuteronômio 23:15 | acolner → acolher | Aplicada |
| R026 | Juízes 14:6 | feit → feito | Aplicada |
| R027 | 1 Samuel 15:12 | desceu e Gilgal → desceu a Gilgal | Aplicada |
| R029 | 1 Samuel 30:15 | guiare → guiarei | Aplicada |
| R031 | 2 Samuel 17:7 | dise → disse | Aplicada |
| R033 | 1 Reis 8:6 | trouxaram → trouxeram | Aplicada |
| R043 | Ester 8:9 | escrevou → escreveu | Aplicada |
| R044 | Jó 22:19 | se alegravam → se alegraram | Aplicada |
| R049 | Jeremias 26:12 | Inserir “e” no ponto omitido. | Aplicada |
| R050 | Jeremias 26:19 | se arrepende → se arrependeu | Aplicada |
| R052 | Mateus 4:16 | Inserir “sombra da morte” no ponto omitido. | Aplicada |

Das 26, 23 correções textuais mínimas foram aplicadas. R007 e R019 foram expressamente excluídos nesta rodada; R011 foi examinado e suspenso por conflito entre transcrição, justificativa e imagem. Nenhuma outra recomendação foi presumida aprovada.

## Correções textuais autorizadas aplicadas

- **R001 (Gênesis 14:7):** `Lepois tornaram e vieram a Enmispat (que é Cades), e feriram toda a terra dos Amalekitas, e tambem os Amoreos, que habitavam em Hazazon-tamar.` → `Depois tornaram e vieram a Enmispat (que é Cades), e feriram toda a terra dos Amalekitas, e tambem os Amoreos, que habitavam em Hazazon-tamar.` — `www/data/bible/alm1911/0.json` chapters[13][6]
- **R002 (Gênesis 22:13):** `Então levantou Abrahão o seus olhos, e olhou; e eis um carneiro detraz d'elle, travado pelas suas pontas n'um matto; e foi Abrahão, e tomou o carneiro, e offereceu-o em holocausto, em logar de seu filho.` → `Então levantou Abrahão os seus olhos, e olhou; e eis um carneiro detraz d'elle, travado pelas suas pontas n'um matto; e foi Abrahão, e tomou o carneiro, e offereceu-o em holocausto, em logar de seu filho.` — `www/data/bible/alm1911/0.json` chapters[21][12]
- **R004 (Êxodo 4:16):** `E elle fallará por ti ao povo: e aconlecerá que elle te será por bocca, e tu lhe serás por Deus.` → `E elle fallará por ti ao povo: e acontecerá que elle te será por bocca, e tu lhe serás por Deus.` — `www/data/bible/alm1911/1.json` chapters[3][15]
- **R006 (Números 12:10):** `E a nuvem se desviou de sobre a tenda; e eis que Miriam era leprosa como a neve: e olhou Aarão para Miriam, e eis qua era leprosa.` → `E a nuvem se desviou de sobre a tenda; e eis que Miriam era leprosa como a neve: e olhou Aarão para Miriam, e eis que era leprosa.` — `www/data/bible/alm1911/3.json` chapters[11][9]
- **R008 (Deuteronômio 6:10):** `Havendo-te pois o Senhor teu Deus indroduzido na terra que jurou a teus paes, Abrahão, Isaac e Jacob, te daria: grandes e boas cidades, que tu não edificaste,` → `Havendo-te pois o Senhor teu Deus introduzido na terra que jurou a teus paes, Abrahão, Isaac e Jacob, te daria: grandes e boas cidades, que tu não edificaste,` — `www/data/bible/alm1911/4.json` chapters[5][9]
- **R009 (Josué 7:4):** `Assim, subiram lá do povo alguns tres mil homens, os quaes fugiram diante dos homens de Dai.` → `Assim, subiram lá do povo alguns tres mil homens, os quaes fugiram diante dos homens de Hai.` — `www/data/bible/alm1911/5.json` chapters[6][3]
- **R010 (Juízes 2:17):** `Porém tão pouco ouviram aos juizes, anteu fornicaram após outros deuses, e encurvaram-se a elles: depressa se desviaram do caminho, por onde andaram seus paes, ouvindo os mandamentos do Senhor; o que elles assim não fizeram.` → `Porém tão pouco ouviram aos juizes, antes fornicaram após outros deuses, e encurvaram-se a elles: depressa se desviaram do caminho, por onde andaram seus paes, ouvindo os mandamentos do Senhor; o que elles assim não fizeram.` — `www/data/bible/alm1911/6.json` chapters[1][16]
- **R013 (1 Crônicas 8:12):** `E foram os filhor d'Elpaal: Eber, e Misam, e Semer: este edificou a Ono e a Lod e os logares da sua jurisdicção.` → `E foram os filhos d'Elpaal: Eber, e Misam, e Semer: este edificou a Ono e a Lod e os logares da sua jurisdicção.` — `www/data/bible/alm1911/12.json` chapters[7][11]
- **R014 (2 Crônicas 12:13):** `Fortificou-se pois o rei Roboão em Jerusalem, e reinou; porque Roboão era da edade de quarenta e um annos, quando commeçou a reinar; e dezesete annos reinou em Jerusalem, a cidade que o Senhor escolheu d'entre todas as tribus d'Israel, para pôr ali o seu nome; e era o nome de sua mãe Naama, ammonita.` → `Fortificou-se pois o rei Roboão em Jerusalem, e reinou; porque Roboão era da edade de quarenta e um annos, quando começou a reinar; e dezesete annos reinou em Jerusalem, a cidade que o Senhor escolheu d'entre todas as tribus d'Israel, para pôr ali o seu nome; e era o nome de sua mãe Naama, ammonita.` — `www/data/bible/alm1911/13.json` chapters[11][12]
- **R015 (Gênesis 49:33):** `Acabando pois Jacob de dar mandamentos a seus filhos, encolheu os seu pés na cama, e espirou, e foi congregado ao seu povo. ` → `Acabando pois Jacob de dar mandamentos a seus filhos, encolheu os seus pés na cama, e espirou, e foi congregado ao seu povo. ` — `www/data/bible/alm1911/0.json` chapters[48][32]
- **R018 (Êxodo 21:4):** `Se seu senhor lhe houver dado uma mulher, e ella lhe houver parido filhos ou filhas, a mulher e seus filhos serão de seu senhor, e elle sairá só com sen corpo.` → `Se seu senhor lhe houver dado uma mulher, e ella lhe houver parido filhos ou filhas, a mulher e seus filhos serão de seu senhor, e elle sairá só com seu corpo.` — `www/data/bible/alm1911/1.json` chapters[20][3]
- **R022 (Deuteronômio 7:19):** `Das grandes provas a que viram os teu olhos, e dos signaes, e maravilhas, e mão forte, e braço estendido, com que o Senhor teu Deus te tirou: assim fará o Senhor teu Deus com todos os povos, diante dos quaes tu temes.` → `Das grandes provas a que viram os teus olhos, e dos signaes, e maravilhas, e mão forte, e braço estendido, com que o Senhor teu Deus te tirou: assim fará o Senhor teu Deus com todos os povos, diante dos quaes tu temes.` — `www/data/bible/alm1911/4.json` chapters[6][18]
- **R023 (Deuteronômio 23:15):** `Não entregarás a seu senhor o servo que se acolner a ti de seu senhor;` → `Não entregarás a seu senhor o servo que se acolher a ti de seu senhor;` — `www/data/bible/alm1911/4.json` chapters[22][14]
- **R026 (Juízes 14:6):** `Então o espirito do Senhor se apossou d'elle tão possantemente que o fendeu d'alto a baixo, como quem fende um cabrito, sem ter nada na sua mão: porém nem a seu pae nem a sua mãe deu a saber o que tinha feit` → `Então o espirito do Senhor se apossou d'elle tão possantemente que o fendeu d'alto a baixo, como quem fende um cabrito, sem ter nada na sua mão: porém nem a seu pae nem a sua mãe deu a saber o que tinha feito` — `www/data/bible/alm1911/6.json` chapters[13][5]
- **R027 (1 Samuel 15:12):** `E madrugou Samuel para encontrar a Saul pela manhã: e annunciou-se a Samuel, dizendo: Já chegou Saul ao Carmelo, e eis que levantou para si uma columna. Então fez volta, e passou e desceu e Gilgal.` → `E madrugou Samuel para encontrar a Saul pela manhã: e annunciou-se a Samuel, dizendo: Já chegou Saul ao Carmelo, e eis que levantou para si uma columna. Então fez volta, e passou e desceu a Gilgal.` — `www/data/bible/alm1911/8.json` chapters[14][11]
- **R029 (1 Samuel 30:15):** `E disse-lhe David: Poderias, descendo, guiar-me a essa tropa? E disse-lhe: Por Deus me jura que me não matarás, nem me entregarás na mão de meu senhor, e, descendo, te guiare a essa tropa.` → `E disse-lhe David: Poderias, descendo, guiar-me a essa tropa? E disse-lhe: Por Deus me jura que me não matarás, nem me entregarás na mão de meu senhor, e, descendo, te guiarei a essa tropa.` — `www/data/bible/alm1911/8.json` chapters[29][14]
- **R031 (2 Samuel 17:7):** `Então dise Husai a Absalão: O conselho que Achitophel esta vez aconselhou não é bom` → `Então disse Husai a Absalão: O conselho que Achitophel esta vez aconselhou não é bom` — `www/data/bible/alm1911/9.json` chapters[16][6]
- **R033 (1 Reis 8:6):** `Assim trouxaram os sacerdotes a arca do concerto do Senhor ao seu logar, ao oraculo da casa, ao logar sanctissimo, até debaixo das azas dos cherubins.` → `Assim trouxeram os sacerdotes a arca do concerto do Senhor ao seu logar, ao oraculo da casa, ao logar sanctissimo, até debaixo das azas dos cherubins.` — `www/data/bible/alm1911/10.json` chapters[7][5]
- **R043 (Ester 8:9):** `Então foram chamados os escrivães do rei, n'aquelle mesmo tempo, e no mez terceiro (que é o mez de sivan), aos vinte e tres do mesmo, e se escrevou conforme a tudo quanto ordenou Mardoqueo aos judeos, como tambem aos satrapas, e aos governadores, e aos maioraes das provincias, que se estendem da India até Ethiopia, cento e vinte e sete provincias, a cada provincia segundo a sua escriptura, e a cada povo conforme a sua lingua: como tambem aos judeos segundo a sua escriptura, e conforme a sua lingua.` → `Então foram chamados os escrivães do rei, n'aquelle mesmo tempo, e no mez terceiro (que é o mez de sivan), aos vinte e tres do mesmo, e se escreveu conforme a tudo quanto ordenou Mardoqueo aos judeos, como tambem aos satrapas, e aos governadores, e aos maioraes das provincias, que se estendem da India até Ethiopia, cento e vinte e sete provincias, a cada provincia segundo a sua escriptura, e a cada povo conforme a sua lingua: como tambem aos judeos segundo a sua escriptura, e conforme a sua lingua.` — `www/data/bible/alm1911/16.json` chapters[7][8]
- **R044 (Jó 22:19):** `Os justos o viram, e se alegravam, e o innocente escarneceu d'elles.` → `Os justos o viram, e se alegraram, e o innocente escarneceu d'elles.` — `www/data/bible/alm1911/17.json` chapters[21][18]
- **R049 (Jeremias 26:12):** `E fallou Jeremias a todos os principes a todo o povo, dizendo: O Senhor me enviou a prophetizar contra esta casa, e contra esta cidade, todas as palavras que ouvistes.` → `E fallou Jeremias a todos os principes e a todo o povo, dizendo: O Senhor me enviou a prophetizar contra esta casa, e contra esta cidade, todas as palavras que ouvistes.` — `www/data/bible/alm1911/23.json` chapters[25][11]
- **R050 (Jeremias 26:19):** `Porventura logo o mataram, Ezequias, rei de Judah, e todo o Judah? Porventura não temeu ao Senhor, e o não supplicou á face do Senhor? e o Senhor se arrepende do mal que fallara contra elles: e nós fazemos um grande mal contra as nossas almas.` → `Porventura logo o mataram, Ezequias, rei de Judah, e todo o Judah? Porventura não temeu ao Senhor, e o não supplicou á face do Senhor? e o Senhor se arrependeu do mal que fallara contra elles: e nós fazemos um grande mal contra as nossas almas.` — `www/data/bible/alm1911/23.json` chapters[25][18]
- **R052 (Mateus 4:16):** `O povo, assentado em trevas, viu uma grande luz; e para os que estavam assentados na região e raiou a luz.` → `O povo, assentado em trevas, viu uma grande luz; e para os que estavam assentados na região e sombra da morte raiou a luz.` — `www/data/bible/alm1911/39.json` chapters[3][15]

### R011 — não aplicado

A Etapa 15 transcreve o impresso como `detruiram`, mas sua justificativa afirma `destruiram`. A imagem aberta nesta consolidação apresenta quebra de linha `de-truiram`; não confirma o `s` adicional. O corpus permaneceu `detruiram`. O QC histórico permanece registrado, mas a nova decisão de aplicação é suspensa. Evidência e hash no [adendo R011](./AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_R011_ADENDO_EVIDENCIA.md).

## Correções controladas de versificação

A impressão confirma limites impressos para R028, R034 e R053. Os vetores de capítulos continham apenas 42, 53 e 14 entradas; o conteúdo sob os numerais seguintes estava agregado no último campo. Criaram-se as entradas 43, 54 e 15, sem reordenar índices anteriores. A concatenação do campo anterior equivale exatamente à soma dos novos campos em cada caso. Os comentários já possuíam entradas nos índices seguintes (`8-19-42`, `10-21-53`, `63-0-14`). Nenhum texto foi perdido/acrescentado, e as referências existentes não foram deslocadas. R051 não foi modificado; a divergência é de vínculo Gutenberg. R054 não recebeu imagem ou texto presumido.

## Inventário dos 67 arquivos bíblicos

Formato: 66 arquivos JSON numerados de livros (`0.json`–`65.json`) e `index.json`. Todos foram lidos e validados como JSON; o índice lista 66 livros, seus nomes e contagens de capítulos. Após as correções, todos os 67 arquivos estão no [manifesto pós-correções](./AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_MANIFESTO_67_POS_CORRECOES.tsv), com SHA-256 individual:

| Caminho relativo | SHA-256 atual |
|---|---|
| `www/data/bible/alm1911/0.json` | `8edf93ac58bf7621eaa44431a911d32c2c6634e4f5f5f7fad7bf8bb7d5f19bd0` |
| `www/data/bible/alm1911/1.json` | `1718ecce426afa439a64a4648be9e4210eb30284d11109e24170aa73929d2e81` |
| `www/data/bible/alm1911/10.json` | `1332156d1731faedcc1021b93972fd6b06796c1a1d4a1996c16e41072ea9dd47` |
| `www/data/bible/alm1911/11.json` | `394b3231659ddcb46f16d5772df885b63f7bd772aa30840be503df58baecf06d` |
| `www/data/bible/alm1911/12.json` | `c592074799fd8241717197cf2c28cfb50d31a932b2bed3dd9ac3146de9c9e630` |
| `www/data/bible/alm1911/13.json` | `75590eda3a13dc2b6a6a13a0097dab05260d8267e55e440069b2463251172d89` |
| `www/data/bible/alm1911/14.json` | `a8181688cec68aea974ec7d41b1d6aa50aba0ba3ed137aef10629a331e346734` |
| `www/data/bible/alm1911/15.json` | `b6e14c1e2f98942387cb94e2127d3f0a5a6f92917fc18e9965dbe216d7712401` |
| `www/data/bible/alm1911/16.json` | `10aea1c125399c6a1178b78aafecd9d26f5815c6725139247972d0a87cc59f55` |
| `www/data/bible/alm1911/17.json` | `bae42945f55182b5083ebe0a16de6276f12c9212ab84e988072710c3dff09e1a` |
| `www/data/bible/alm1911/18.json` | `2e617b8e0017fcebfb55e81abfff7f180ace778182cfb29187a1c003ee24e061` |
| `www/data/bible/alm1911/19.json` | `915c008fadc9fb7bb5cca93fd46b40e294ff0ec6f8c0f86ac08daf712aedb7f0` |
| `www/data/bible/alm1911/2.json` | `4c9015e513bbf4dc48e938f61eacff16b38139af081a4b1f53c96b50ffffc0fc` |
| `www/data/bible/alm1911/20.json` | `c13c64995a7195083dbd7a8f28c4498203e368b70eb1904e3d45885ee104d585` |
| `www/data/bible/alm1911/21.json` | `f78f75bc49b1482a76ccc3d295c3395c6690e7c742205fb0c2f84ff1a5749af5` |
| `www/data/bible/alm1911/22.json` | `b510830bff372cea81db5a3e17ef87af2656160803405170c1951efc82beed68` |
| `www/data/bible/alm1911/23.json` | `07ec9ac7c1baeb7fcc2f303d6cbe5053a2bbed70c4fd59188696fe9de26de776` |
| `www/data/bible/alm1911/24.json` | `6c11e44b8cfa04ba36208094490e2f551b09a715ae5d70a40232302bdffe8ac1` |
| `www/data/bible/alm1911/25.json` | `e819ef6c9fc3bdf4d83169c75b139907967945bff893abcec3563854d45b38e8` |
| `www/data/bible/alm1911/26.json` | `eac28615265d42ad766e9ac8178c3c058e2a7e61e0fc9e6818d57a9ac5d69b2a` |
| `www/data/bible/alm1911/27.json` | `4bac852971ad00148e6ceb0cd5d3e972c1f0714bd8c18655f277b2652ebe332a` |
| `www/data/bible/alm1911/28.json` | `f60dd9b9e30bb1ae3ddc8cc873651195d61648992c58ba8acf41251f477670fd` |
| `www/data/bible/alm1911/29.json` | `20d5038ccca240a3c99a44cb791e1296230759c6604fad4872e2262db5e2baf0` |
| `www/data/bible/alm1911/3.json` | `ff5484b4f44e0c1b0de525f295524b3194e3d72208640b030a9982ab5d4758a3` |
| `www/data/bible/alm1911/30.json` | `17c92f0eeaf9ec6ca8319e4a1ab02097e9fff9eb818961ca3584ed20360ce1fc` |
| `www/data/bible/alm1911/31.json` | `fdb2c48c3285170e9174eefe8a458f2876177df15774036992a95cbf0009511f` |
| `www/data/bible/alm1911/32.json` | `5f671577e9294587c8a412f720f084c135dce57db2e4d79a93e9884043d81362` |
| `www/data/bible/alm1911/33.json` | `7390775fd9ac7353c1a0d4a7b4c3a1d3c799e951c0530dba84142d60aa443241` |
| `www/data/bible/alm1911/34.json` | `5fc04f79edc58ec5ebdf854a334c0f2641e6979f6b350324c1ced80a3cfe03c8` |
| `www/data/bible/alm1911/35.json` | `d65e02a8f543b06e9db8e3193f61863b925dcf5c34421ea2397ea041fd7a9c37` |
| `www/data/bible/alm1911/36.json` | `5ed583edde67ad5a29f6e2e026e1145ba584eb85683636d8115ce9e72084fc20` |
| `www/data/bible/alm1911/37.json` | `d121cb1074df692f465c26d2370686105f7bc04a51e77bfa4dcc910c6b0d78ca` |
| `www/data/bible/alm1911/38.json` | `e5fe6ac6d0f386b7b9e15f9fe9c143b9657f1b3b962dab8b2c0b37713653af07` |
| `www/data/bible/alm1911/39.json` | `c00f10f628fa999edd4501b022c68956c822840b38244690f218c62c7e107785` |
| `www/data/bible/alm1911/4.json` | `575ab8f75ed015905005822229560df8cc3ab79062d05508d7ae1d5727edf5b9` |
| `www/data/bible/alm1911/40.json` | `32c597f38c9ca61b0d0a2ee02b82f6e9b016f695d2362319b8796788ec392a54` |
| `www/data/bible/alm1911/41.json` | `3b6086a2e0283793b01ead87def601898a045142cbc6272b5078e95b5dbcb0db` |
| `www/data/bible/alm1911/42.json` | `71f43d65308aa0cf1f2936e40bdaae522c0255dcaa8ec6b77b039b040dd34fe8` |
| `www/data/bible/alm1911/43.json` | `cb091abd4dba2e655a4d86cf1c5afe39dca18e683fbb924b86d76546bf30c428` |
| `www/data/bible/alm1911/44.json` | `baa30357a0ce1e7e297d4b7e8e373d91e006211c84c7727cb888c3c1154d01dd` |
| `www/data/bible/alm1911/45.json` | `afaa727f671bf0fa687789eaece7ba4dcbc81f33ea18181e318f6a1f76df35e1` |
| `www/data/bible/alm1911/46.json` | `96f1de1bf5c164ce4d7be9bcd3caaeea680a0c49325d8e70379b84d636de04d8` |
| `www/data/bible/alm1911/47.json` | `6295139971e4c6cf05c3ecec202462bd52411f502e66b26aa471c318642871d2` |
| `www/data/bible/alm1911/48.json` | `e601dff3ee1d57d74018088bdce24b44fa18c91eee088a663093ab74aad6eb91` |
| `www/data/bible/alm1911/49.json` | `d53d16b9e046e3195a37db69b05410f620f87db508fe76883653df7b148cc09a` |
| `www/data/bible/alm1911/5.json` | `d4dc80f6f8d2bd1aaeacf3c298f070612b43151c77b89c4384965362ca314b13` |
| `www/data/bible/alm1911/50.json` | `82c7e2f40868cbc796b163db24bcf5902ef625df2fed4378a151197d3f32959d` |
| `www/data/bible/alm1911/51.json` | `5534fe73447d68297ea0681e25177bd33647b04df7c929811bc4f67e688953dc` |
| `www/data/bible/alm1911/52.json` | `2fd1b47336e647b97c93419f9fb50a9b386f36ca648b54913f5b2c95a3e7211a` |
| `www/data/bible/alm1911/53.json` | `a9642d4824131f1b1193782e8b2c0041d8586eeb5ffa7f0d9561d8cd4d318c73` |
| `www/data/bible/alm1911/54.json` | `4faedf367af19a17e0d4fc8cf758ee779c730ee7b47c29d19856a241efbe25dc` |
| `www/data/bible/alm1911/55.json` | `9a9ffa8316ffce385a93a15598db877dc87891cc9bc32a460630bd2ac7a1d8a5` |
| `www/data/bible/alm1911/56.json` | `f970d62af063ae3f2aed83dac33dfcb7763de53319ebbd7e59565122c415dfcd` |
| `www/data/bible/alm1911/57.json` | `a233f8378d208fe86d566a7bce2fa4e2db62b0186544c427221a39876e995ff4` |
| `www/data/bible/alm1911/58.json` | `3590f5736408f035dbdf9b4266954ee6e31a7b160c82712ab3cd72b318ab4d2d` |
| `www/data/bible/alm1911/59.json` | `7a7032ab776f4f58bbc1415ee7a51d0a6138008ec9aa6df8e20a82ae617b0677` |
| `www/data/bible/alm1911/6.json` | `30dfe1ada8408604ff803ff24a380ad03f7afadb33e8a57ef4df33860c4013c5` |
| `www/data/bible/alm1911/60.json` | `373e2c1e0156e259c83617aeec1c088396649b6736015f001c1be2c4c34ff652` |
| `www/data/bible/alm1911/61.json` | `0c861871b4aacccd12adfe0ea9715b108a500209299b848bc3c5234d0571b021` |
| `www/data/bible/alm1911/62.json` | `d9a2f2678713730fc94e5be2d51ee20d366f7870a1e567222ec818e5d458fd01` |
| `www/data/bible/alm1911/63.json` | `d1eb8f6729068dbdb6a9811a9e627e6a1b50497bb81174bb7e40944be7569b01` |
| `www/data/bible/alm1911/64.json` | `dc10c241d921b1138344b9e625d4524eaa8343e81893c8595ab900fbd40b2836` |
| `www/data/bible/alm1911/65.json` | `409149925bcb2349786245521eda648a1d9bf36cc4a05a724fc92e6620bb0081` |
| `www/data/bible/alm1911/7.json` | `7b0c53e74fc1bc74f97d5b69fa34505a6d6f3e496561e722260ca4f54bc40537` |
| `www/data/bible/alm1911/8.json` | `5d00d797ce648ed7bce08258c21f416b71eb8d69d6406a2b43ec829500b29430` |
| `www/data/bible/alm1911/9.json` | `65d91922d1d4ded7583f1787d96d5e905ce3d63cb52c3b70e1c7be6b6e9f0097` |
| `www/data/bible/alm1911/index.json` | `3b1b34c3cac56174e4aeb62d07339c9b33ace3a9d826d7ce3d080b42d68fb79a` |

Manifesto histórico pré-correções (Et17/Et18/Et19.1): `4e886508c67d335845106484d02c896f86b16c107349eefaae15d4b5dbc23516`. Novo hash agregado pós-correções: `421718da5c5e7c7b8ab5a240276e66586fe701a94750a2dd184349e4fd0cbed8`. O manifesto antigo não foi substituído.

## Documentos, inventários e hashes

Foram consultados os relatórios e artefatos disponíveis das Etapas 1–20. Os arquivos ausentes não foram reconstruídos. A tabela registra caminho, tamanho e SHA-256 dos relatórios/cadastros em Downloads e Et6/7/compl. Et5 no repositório. Inventários de imagem individuais e hashes TIFF/PNG dos 54 casos constam da matriz geral e cadastros Et15/18/19; manifestos de seleção estão listados abaixo.

| Documento | Caminho | bytes | SHA-256 |
|---|---|---:|---|
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911.md` | 51030 | `a9ac24f0b5dda950c82121893cfe50aa7ca2c90875c5ed654c15525fbb0e77c6` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA2.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA2.md` | 17771 | `195256e54df57fa627c38d83adc13358466f4a63548fb84f6f41535e778b7a44` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA3.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA3.md` | 33693 | `4909f5899602cebfa83e2cf756529a692aebee49a1e075f44c15ab1c91b17e61` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA4.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA4.md` | 33958 | `705bab7571dde1c4b07e259bab3ffee9265e31a4e7dadcd482850ea67105579b` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA5.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA5.md` | 48671 | `78324d30428caa9356ebca9ee52891c3c497acb02c76e3f197766b2a5f99d624` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA5_CORRECOES_DOCUMENTAIS.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA5_CORRECOES_DOCUMENTAIS.md` | 1553 | `647821f9fa571fe1f8efdde6999979868534be3609a64695ad81e96b4b0613a1` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA6.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA6.md` | 19271 | `e2924c6aea7de3f27587f3a1ec4357692fe1c95688c9a22bc7543087f954fbe4` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA7.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA7.md` | 7410 | `54748e4a65304c2a0437eb83cb98895af4e4f57d837d02f30e0ceb5ae9be96e5` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA10.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA10.md` | 49581 | `a19c97016d56afdfff36b5c326b1e32af916584ad93efdaab65c5be6b8614934` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA11.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA11.md` | 70238 | `88a5d30b919efc2b82983abe10f706071be5600b96ec7786d30407cd0d781c3d` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA12.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA12.md` | 14025 | `0a561bb28a36bf584020c35eaa2a32a5a144a94711aaf9e0114ab99e631c4986` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA13.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA13.md` | 15663 | `3cdc6747ed9f5effbda8d491c7efae5f7df17024a7158d212cc1db5e1b487b77` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA14.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA14.md` | 19376 | `f843bc5589b28be9c252c1d5cab57026e1f81a4a98bc9b22bae8282bc27a509d` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA15.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA15.md` | 60121 | `48ed89e3c0dc3fc69052049200376aff51c5d89941d443ba8733f6c7b9bb81b0` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA16.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA16.md` | 20399 | `b07d8448616ca42f133e189d073b4c5111eb0c1a5d06b633831c759511a73b52` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA17.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA17.md` | 20577 | `34784d39327780eee130867d69a3257f1762b46a2d5d3f4cca3a7e5d79a1a6ae` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA18.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA18.md` | 47147 | `278381d7a3aabaae6c0b498cbd75bb0553d8092f55b38fcab295054b904e042b` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19.md` | 15623 | `15a2af2cfcf16989af217b9b7d076ecb685275cf9db5fffb50f97bd2a01c819c` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_1.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_1.md` | 6211 | `825496635a3498423613d24d046ddce21131f65dd8c80f262904efb03cbf1205` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_1_COMPARACAO_CSV.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_1_COMPARACAO_CSV.md` | 4166 | `6b3fd964ff24f0a60a5f884ecc73044bb784179c32f154a79e087e29a427177c` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2.md` | 7949 | `89f875876c8ee3851818974c9e452effe2c782ce6e4d230986aec379ffa1c3c8` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_1.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_1.md` | 8398 | `a50df20f7284ad689015d9d5c2de67acd2a7dddeaf2e40ddcd3b54a3054faa98` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_1_ERRATA.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_1_ERRATA.md` | 4192 | `0ddf0a0442c022a87a0c7ced5467cdfbb3cebf8479ff11099b279f0621e574a1` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_2.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_2.md` | 8629 | `0d33396bb890fd8e306ae5ddc71ce4b0e0c80a9578fc39b928c7a34fa9c6aeee` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_2_ERRATA.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_2_ERRATA.md` | 4431 | `94e095293dbf3e72f8c71ae32a24c1e5c1a8d3f7b8c9cc9a9b1a03669e0eae70` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_2_EXECUCAO.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_2_EXECUCAO.md` | 4121 | `13c5cbf41b850bb6394eae65fb7add2ae26d67b3e9a147f64155da7c8a764280` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_2_EXECUCAO_ADITAMENTO.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_2_EXECUCAO_ADITAMENTO.md` | 1294 | `6366813bcee08e3677497a9eeebadc489d8975c6d105ce2ec3b475820b5b4df4` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_ERRATA.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_2_ERRATA.md` | 3791 | `6633117bebed4e51e8d8c46bd0378d1b7035ac8f0c16f10d1e06e3f097c5d5bd` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_PENDENCIAS.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_PENDENCIAS.md` | 2393 | `aac5e60ae348048bd7939707f588c5610a8be6c6ab6594c5be72db66f2a7e763` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA20.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA20.md` | 17139 | `c2fd41b3985bbf114370ea0d4a9463344838f3d0d8924eaff867ad032d2c7f43` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA20_EXECUCAO.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA20_EXECUCAO.md` | 1603 | `78516c761d446d2e03efd2f744c71524cfab97fea3bca01d77a3ace4d72aab53` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA20_PENDENCIAS.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA20_PENDENCIAS.md` | 2448 | `3f75048d035edef33b481f7c6e8b1cc3e4905a3ca01b471cbc511b5b338b5cd3` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA8.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA8.md` | 21392 | `8729972de541d8eb52b043fc1b7e90108449e3f8d26a227985b3cb5c89b02a37` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA9.md` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA9.md` | 42788 | `1e1ee689a9769076556256f1ef3666b143bf4298bc476c9fea96657843aa13a2` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA17_CADASTRO_54.csv` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA17_CADASTRO_54.csv` | 11366 | `c8edb5fd483c994e94cf900344ef4a248650f5ff76a417b5cf4cc702e25c35c8` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA18_CADASTRO_54.csv` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA18_CADASTRO_54.csv` | 52122 | `c46a475de95d1f7323878cf5a70940b9fea67ddbfb3d5b15dbe71bbb6c68760d` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_1_CADASTRO_54_NORMALIZADO.csv` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_1_CADASTRO_54_NORMALIZADO.csv` | 118653 | `0df80ce3cdcbd11f6ebf68ee0f46383af50a2bc2056abfbf1c201b17ea2166d0` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_CADASTRO_54.csv` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA19_CADASTRO_54.csv` | 162477 | `a3dc68effc74e599030a76bc450056ab77f0185f4702a5e47220e9c359401976` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA20_MATRIZ_EVIDENCIAS.csv` | `/sdcard/Download/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA20_MATRIZ_EVIDENCIAS.csv` | 9427 | `e25e7fe778b0c41cbf47adfb6caac2d39f7ca75b8b77a0c3b17a76141b5b1b02` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA6.md` | `/data/data/com.termux/files/home/biblia-app/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA6.md` | 19271 | `e2924c6aea7de3f27587f3a1ec4357692fe1c95688c9a22bc7543087f954fbe4` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA7.md` | `/data/data/com.termux/files/home/biblia-app/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA7.md` | 7410 | `54748e4a65304c2a0437eb83cb98895af4e4f57d837d02f30e0ceb5ae9be96e5` |
| `AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA5_CORRECOES_DOCUMENTAIS.md` | `/data/data/com.termux/files/home/biblia-app/AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_ETAPA5_CORRECOES_DOCUMENTAIS.md` | 1553 | `647821f9fa571fe1f8efdde6999979868534be3609a64695ad81e96b4b0613a1` |

Artefatos de seleção preservados em `/data/data/com.termux/files/usr/tmp/`: Et12 cadastro-mestre SHA `917f6a45e99e12e1e70da1b571f536dd8ba92462658acbc638c8b0829f8c2580`; Et15 `universo-54.tsv` `0ceebf65f49d81505526cc3593d724353cfc233cb5f8ed2ed8c4a3aa623bcd4a`, `selecao-completa-54.csv` `2af352359a939302e11dd956900e1a79120247a18273f1b8867d4930c365099b`, script `select_sample.py` `369f60ee9cf9aa60183766bd9c2140d5391b9879441e7d0ab1069b6b4585d763`, lista congelada `amostra-congelada-25.tsv` `e0fc20825e2937a02996450a7d09578f516986a6c89f70fd2dafc335c3afb561`; Et17 manifesto corpus histórico `4e886508c67d335845106484d02c896f86b16c107349eefaae15d4b5dbc23516`.

## Estado real e correções desta consolidação

- Conciliação das 26 recomendações da Etapa 19: 23 correções lexicais foram aplicadas; R011 foi examinada, mas permanece `NAO_APLICADA_PENDENTE_DE_EVIDENCIA`; R007 e R019 não foram aplicadas nesta rodada. Assim, 24 IDs foram conferidos para possível aplicação (23 aplicados e R011 suspenso), enquanto as duas recomendações excluídas completam o total histórico de 26. As três divisões de versificação (R028, R034, R053) são operações estruturais separadas, não correções lexicais. Os valores anteriores e os hashes dos TIFFs foram conferidos no registro e inventários.
- R001/R002/R004/R006/R008/R009/R010/R013/R014/R015/R018/R022/R023/R026/R027/R029/R031/R033/R043/R044/R049/R050/R052: aplicadas substituições mínimas.
- R011: não aplicado conforme evidência conflitante.
- R007, R016, R019, R032, R045, R051 e R054: sem alteração pelas exclusões/pendências especificadas.
- R028/R034/R053: campos separados conforme numerais impressos e comentários existentes.
- Backups exclusivos (16 JSONs) em `/sdcard/Download/ALM1911_BACKUPS_CONSOLIDACAO_20261216T123246Z`. Manifesto dos backups SHA-256 `4aceb2234151c7914f1922ea44300e6c3bd302af43f6bd2f783f3ce8ca2bccfe`. A matriz pré-correção está em [MATRIZ_PRE_CORRECAO.csv](./AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_MATRIZ_PRE_CORRECAO.csv), SHA `8e8eedfc3a4b00f4f73053ebf373bd06cb48ab1e635fc68453305f03aff70e0e`. Registro linha a linha (30 registros) em [REGISTRO_CORRECOES_APLICADAS.csv](./AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_REGISTRO_CORRECOES_APLICADAS.csv), SHA `957f99b495ee7566477741f4ab77d58baa302ae6da5615844924ab6ff8ffd330`. Diff semântico pré-publicação em [arquivo de diff](./AUDITORIA_COLACAO_VISUAL_ALMEIDA_1911_DIFF_SEMANTICO_PREPARACAO_GITHUB.md), SHA `6cb35040154af3822b14b5baf3288e10929dcf3c57c4604233b58eb0d40bf532`.

## GitHub e preparação de publicação

Remote `origin` usa `git@github.com:lusilvafsa/biblia-app.git`. Branch local `comentarios-biblicos` aponta ao HEAD `54c20fff...`, um commit à frente de `origin/comentarios-biblicos` (`446c1655...`); o remoto `main` está em `6921101d...`, enquanto `main` local está em `54c20fff...` (um atrás). `git ls-remote` confirmou esses OIDs. Não houve fetch, push ou alteração dos refs.

Há workflow ativo `.github/workflows/deploy.yml`; GitHub Pages está configurado como `build_type=workflow`, fonte `main:/`, URL `https://lusilvafsa.github.io/biblia-app/`, HTTPS obrigatório. Último workflow deploy consultado: sucesso em 2026-12-14, run `49405345201`. PRs abertos consultados eram Dependabot (#2–#8, #10–#12); não havia PR aberto para a auditoria/branch atual.

**Preparação seletiva:** só os 16 JSONs alterados são candidatos a staging de código nesta consolidação. Os 112 itens de status preexistentes não devem ser incluídos. Relatórios desta consolidação estão em Downloads e não foram copiados para o repositório. Nenhum arquivo foi staged, nenhum commit foi criado e nenhum push/merge foi executado. Próxima sequência de publicação a avaliar separadamente: revisar diff semântico e manifestos; preparar branch/PR apenas com os 16 JSONs e documentação deliberadamente escolhida; executar workflow/validação; integrar por PR conforme política do repositório; atualizar `main`/Pages somente após aprovação.

## Testes e limites

- 67/67 JSONs válidos; `index.json` com 66 livros e contagem de capítulos consistente.
- `node --input-type=module --check < www/js/features/bible/reader.js`: passou. Nenhum JavaScript foi alterado.
- `npm test`: 228 testes, 228 passaram, 0 falharam (duração registrada 270633 ms).
- Smoke test de renderização do contrato real do leitor (`reader.js` cria número `idx + 1`): as entradas finais renderizam numerais consecutivos 42/43, 53/54 e 14/15. O ambiente não contém navegador headless nem jsdom/happy-dom; não foi feita captura visual de browser.
- `git diff --check -- www/data/bible/alm1911`: passou. Comparação antes/depois das strings concatenadas de R028/R034/R053: igualdade exata.
- Nenhum arquivo JS/aplicação foi modificado por esta consolidação.

## Estado final, pendências e decisão

HEAD e branch continuam iguais. As 112 entradas iniciais permanecem; status agora tem 128 linhas (SHA `2cfedb24edadafc1cf86296677d2672f5818c20b8b193972ecb9e49e812e790d`), compostas pelas 112 antigas e 16 modificações autorizadas no corpus. Nenhuma operação Git proibida ocorreu.

Pendências: resolver R011 visualmente; preservar a questão histórica 52×54; não mexer em R007/R016/R019/R032/R045/R051/R054; conduzir PR/publicação em execução futura após revisão do diff. Nenhuma Etapa 21 foi iniciada.
