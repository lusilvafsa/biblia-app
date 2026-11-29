# Relatório de recuperação e análise dos 33 estudos históricos

Data/hora: 2026-11-19T13:04:16.192Z (UTC).

## Escopo e resultado executivo

Foram conferidos **33 fragmentos únicos** do arquivo histórico `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md` (linhas indicadas em cada ficha), referentes aos títulos ausentes no catálogo. A classificação pedida é exclusiva: **RECUPERÁVEL COM COMPLEMENTAÇÃO: 5; PARCIAL: 28; RECUPERÁVEL: 0; DUPLICADO: 0; CORROMPIDO: 0; NÃO LOCALIZADO: 0.** As cópias em comentário por versículo são fonte correlata, não foram contadas como candidatos de estudo de título duplicados.

Como avaliação de recuperação paralela à classe exclusiva: **33/33 podem ser preservados como material-base**, e **33/33 exigem complementação** para o formato de estudo de título, pois não têm `identificacao` nem array `referencias`. Em 28/33, o texto também cobre apenas o início de um intervalo de título mais amplo; cinco funcionam como síntese melhor alinhada ao tema, ainda assim concisa. Nenhum fragmento apresenta truncamento ou corrupção sintática.

## Arquivos examinados

- `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`: origem dos diffs históricos; os objetos foram extraídos dos blocos de adição, sem alterar o arquivo.
- `www/data/titleStudies.js`, `www/data/titleStudyStatus.js`, `www/js/data-access/titleRepository.js`, `www/data/titles/0.json`: confirmação de ausência, títulos e intervalos do catálogo.
- `data/bible-acf.json`: conferência dos versículos iniciais; referências dos 33 fragmentos coincidem com a referência inicial do respectivo título.
- `www/data/verseCommentaryExtra.js` e `www/data/verseCommentary.js`: versão encontrada no módulo ativo de comentários por versículo. O repositório retorna `VERSE_COMMENTARY_EXTRA[chave]` como comentário quando não há entrada principal.
- 21 snapshots de comentário em `www/data/` e seus 21 espelhos em `android/app/src/main/assets/public/data/`; nomes listados no apêndice. Também foram pesquisados backups da família `verseCommentaryExtra`.
- Candidatos adjacentes em `producao-estudos-20261113011230374/genesis/estudos/`, incluindo o estudo especial 0-2-13 e 0-2-21.

## Integridade e repetição

Todos os 33 objetos históricos foram decodificados como objeto JavaScript válido; cada um contém `ref`, `explicacao`, `contexto`, `aplicacao` e `conceitos`. As quatro partes textuais são frases completas, terminam com pontuação e não exibem marcador de truncamento. Comprimento médio: explicação 90 caracteres, contexto 101, aplicação 104 e conceitos 111. Isso confirma integridade do fragmento, mas também mostra desenvolvimento muito breve.

Não há campos textuais integralmente repetidos entre os 33 IDs. Há repetição de formato/frases de transição, sem evidência de cópia integral entre estudos. Em 32 IDs, os cinco valores (ref e quatro campos) coincidem exatamente com `www/data/verseCommentaryExtra.js`; em 0-22-0, a explicação nessa fonte foi condensada, mantendo os outros quatro valores. Os snapshots espelhados preservam versões equivalentes do mesmo conjunto, não 42 produções independentes.

## Distribuição de cobertura do intervalo

Cinco fragmentos são sínteses utilizáveis do núcleo do título, ainda precisando de desenvolvimento: `0-7-19`, `0-9-0`, `0-10-9`, `0-20-0`, `0-21-19`. Os outros 28 cobrem principalmente o versículo inicial, e não a ação/argumento completo do título. A presença de texto equivalente no módulo de comentário é registrada como fonte de recuperação, não muda a classificação do fragmento como estudo de título; a avaliação por intervalo mostra o quanto ainda falta para cobrir a passagem completa.

## Fichas individuais

### 0-1-17 — A Criação da Mulher

- Referência do catálogo: **Gênesis 2:18–25**; referência registrada no fragmento: `Gênesis 2:18` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 2997.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 101; contexto 106; aplicacao 114; conceitos 132.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: A explicação acompanha Gn 2:18; o intervalo do título segue até 2:25, mas os demais versículos sobre formação e união não são tratados. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Ampliar a cobertura do intervalo com o conteúdo existente como ponto de partida. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-2-0 — A Queda do Homem

- Referência do catálogo: **Gênesis 3:1–13**; referência registrada no fragmento: `Gênesis 3:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 3233.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 97; contexto 126; aplicacao 118; conceitos 142.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Descreve a pergunta da serpente (3:1), sem cobrir a resposta, a transgressão e o diálogo até 3:13. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Usar o texto preservado e completar a sequência de 3:1–13. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-3-24 — Sete e Enos

- Referência do catálogo: **Gênesis 4:25–26**; referência registrada no fragmento: `Gênesis 4:25` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 3698.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 93; contexto 113; aplicacao 104; conceitos 135.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Explica Sete (3:25), mas não aborda Enos nem a invocação do nome do Senhor em 4:26. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Complementar 4:26 e delimitar o título para os dois versículos. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-4-0 — De Adão a Noé

- Referência do catálogo: **Gênesis 5:1–32**; referência registrada no fragmento: `Gênesis 5:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 3880.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 84; contexto 87; aplicacao 102; conceitos 110.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Apresenta a fórmula da genealogia e o percurso até Noé, mas não resume seus principais elos (5:1–32). Cobertura parcial do intervalo do título.
- Recuperação recomendada: Recuperar como introdução e complementar a genealogia. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-5-0 — A Maldade dos Homens

- Referência do catálogo: **Gênesis 6:1–8**; referência registrada no fragmento: `Gênesis 6:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 4300.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 95; contexto 120; aplicacao 107; conceitos 124.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Trata o início da multiplicação e remete ao episódio seguinte; não cobre a avaliação da maldade e o anúncio do juízo em 6:5–8. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Expandir para cobrir o argumento de 6:1–8. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-5-8 — Noé e a Arca

- Referência do catálogo: **Gênesis 6:9–22**; referência registrada no fragmento: `Gênesis 6:9` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 4356.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 90; contexto 104; aplicacao 83; conceitos 122.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Explica a caracterização de Noé em 6:9, mas não a ordem/construção da arca descrita até 6:22. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Preservar como introdução e completar as instruções da arca. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-6-0 — O Dilúvio

- Referência do catálogo: **Gênesis 7:1–24**; referência registrada no fragmento: `Gênesis 7:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 4585.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 98; contexto 97; aplicacao 94; conceitos 123.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Foca na ordem para entrar na arca (7:1); não acompanha a entrada dos animais nem o dilúvio até 7:24. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Ampliar para a passagem completa do dilúvio. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-7-0 — O Fim do Dilúvio

- Referência do catálogo: **Gênesis 8:1–19**; referência registrada no fragmento: `Gênesis 8:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 4900.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 93; contexto 99; aplicacao 115; conceitos 114.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Resume o começo da descida das águas em 8:1; não cobre o envio das aves e a saída da arca até 8:19. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Completar as etapas do fim do dilúvio. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-7-19 — O Altar de Noé

- Referência do catálogo: **Gênesis 8:20–22**; referência registrada no fragmento: `Gênesis 8:20` (confere com o versículo inicial).
- Classificação: **RECUPERÁVEL COM COMPLEMENTAÇÃO**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 5033.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 76; contexto 109; aplicacao 88; conceitos 135.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Descreve diretamente o altar e o holocausto de 8:20; há base útil para o foco do título, embora falte a resposta divina de 8:21–22. Síntese útil do núcleo; ampliar para o intervalo.
- Recuperação recomendada: Aproveitar como núcleo e acrescentar a resposta/conclusão da passagem. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-8-0 — A Aliança com Noé

- Referência do catálogo: **Gênesis 9:1–17**; referência registrada no fragmento: `Gênesis 9:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 5217.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 82; contexto 89; aplicacao 107; conceitos 71.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Trata a bênção e a ordem de povoar a terra em 9:1; o título “aliança” abrange também a aliança e seu sinal em 9:8–17. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Manter como abertura e acrescentar os termos e o sinal da aliança. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-8-17 — Noé e Seus Filhos

- Referência do catálogo: **Gênesis 9:18–29**; referência registrada no fragmento: `Gênesis 9:18` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 5336.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 82; contexto 115; aplicacao 92; conceitos 94.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Explica a apresentação dos filhos e Canaã em 9:18; não cobre a cena familiar e a bênção/maldição até 9:29. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Expandir a narrativa familiar e suas consequências. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-9-0 — A Tabela das Nações

- Referência do catálogo: **Gênesis 10:1–32**; referência registrada no fragmento: `Gênesis 10:1` (confere com o versículo inicial).
- Classificação: **RECUPERÁVEL COM COMPLEMENTAÇÃO**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 5587.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 107; contexto 123; aplicacao 95; conceitos 113.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Oferece síntese própria da genealogia e da função da lista; é útil como panorama, embora não desenvolva seus grupos/regiões. Síntese útil do núcleo; ampliar para o intervalo.
- Recuperação recomendada: Aproveitar como síntese e complementar exemplos ou estrutura da tabela. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-10-0 — A Torre de Babel

- Referência do catálogo: **Gênesis 11:1–9**; referência registrada no fragmento: `Gênesis 11:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 5952.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 72; contexto 103; aplicacao 123; conceitos 93.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Explica apenas a língua comum em 11:1; o título abrange construção, propósito, confusão e dispersão em 11:2–9. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Completar os movimentos narrativos e o desfecho. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-10-9 — De Sem a Abrão

- Referência do catálogo: **Gênesis 11:10–32**; referência registrada no fragmento: `Gênesis 11:10` (confere com o versículo inicial).
- Classificação: **RECUPERÁVEL COM COMPLEMENTAÇÃO**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 6015.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 79; contexto 88; aplicacao 107; conceitos 104.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Identifica a genealogia e sua função de conduzir a Abrão; funciona como síntese do segmento, sem desenvolver os elos. Síntese útil do núcleo; ampliar para o intervalo.
- Recuperação recomendada: Aproveitar como introdução e completar a progressão genealógica. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-11-0 — O Chamado de Abrão

- Referência do catálogo: **Gênesis 12:1–9**; referência registrada no fragmento: `Gênesis 12:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 6335.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 97; contexto 107; aplicacao 112; conceitos 115.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Apresenta o chamado inicial em 12:1; não aborda promessas, resposta de Abrão e chegada à terra até 12:9. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Complementar promessa, partida e percurso. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-11-9 — Abrão no Egito

- Referência do catálogo: **Gênesis 12:10–20**; referência registrada no fragmento: `Gênesis 12:10` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 6398.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 78; contexto 81; aplicacao 125; conceitos 98.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Descreve fome e descida ao Egito (12:10); menciona que uma decisão problemática virá, mas não a desenvolve. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Completar o episódio de Sarai, Faraó e a saída do Egito. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-12-0 — Abrão e Ló se Separam

- Referência do catálogo: **Gênesis 13:1–18**; referência registrada no fragmento: `Gênesis 13:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 6596.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 75; contexto 106; aplicacao 117; conceitos 110.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Explica o retorno do Egito (13:1), não a separação entre Abrão e Ló que dá nome ao trecho. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Usar como ligação narrativa e cobrir a separação e seus motivos. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-13-0 — Abrão Liberta Ló

- Referência do catálogo: **Gênesis 14:1–17**; referência registrada no fragmento: `Gênesis 14:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 6838.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 107; contexto 97; aplicacao 86; conceitos 131.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Resume a lista inicial de reis (14:1); não descreve guerra, captura de Ló nem libertação em 14:2–17. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Tratar como introdução histórica, não como estudo completo do título. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-13-17 — Melquisedeque

- Referência do catálogo: **Gênesis 14:18–24**; referência registrada no fragmento: `Gênesis 14:18` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 6957.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 87; contexto 88; aplicacao 108; conceitos 138.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Descreve a chegada de Melquisedeque e o pão/vinho (14:18), mas não a bênção, dízimo e recusa dos bens em 14:19–24. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Completar os atos e diálogos que compõem o encontro. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-14-0 — A Aliança de Deus com Abrão

- Referência do catálogo: **Gênesis 15:1–21**; referência registrada no fragmento: `Gênesis 15:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 7151.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 114; contexto 100; aplicacao 96; conceitos 137.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Foca na fala de Deus em 15:1; não cobre a promessa, a aliança e sua confirmação no restante do capítulo. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Manter como abertura e complementar a promessa e o rito da aliança. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-15-0 — Agar e Ismael

- Referência do catálogo: **Gênesis 16:1–16**; referência registrada no fragmento: `Gênesis 16:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 7416.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 97; contexto 109; aplicacao 129; conceitos 116.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Apresenta Sarai e Agar (16:1); a passagem aborda a decisão, conflito, fuga e nascimento de Ismael. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Completar as ações e perspectivas de Sarai, Abrão e Agar. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-16-0 — A Aliança da Circuncisão

- Referência do catálogo: **Gênesis 17:1–27**; referência registrada no fragmento: `Gênesis 17:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 7655.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 86; contexto 93; aplicacao 86; conceitos 105.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Explica a ordem introdutória de 17:1; não cobre os termos da aliança, mudança de nomes e circuncisão. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Complementar as promessas e o sinal da aliança em 17:1–27. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-17-0 — Os Três Visitantes

- Referência do catálogo: **Gênesis 18:1–15**; referência registrada no fragmento: `Gênesis 18:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 7987.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 114; contexto 90; aplicacao 96; conceitos 135.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Descreve a aparição e o cenário de 18:1; não cobre a hospitalidade, promessa a Sara e riso até 18:15. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Expandir o encontro e a promessa. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-17-15 — Abraão Intercede por Sodoma

- Referência do catálogo: **Gênesis 18:16–33**; referência registrada no fragmento: `Gênesis 18:16` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 8092.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 93; contexto 76; aplicacao 95; conceitos 90.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Descreve os visitantes partindo (18:16), mas a intercessão começa depois, em 18:23. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Preservar apenas como transição e completar a intercessão. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-18-0 — A Destruição de Sodoma

- Referência do catálogo: **Gênesis 19:1–29**; referência registrada no fragmento: `Gênesis 19:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 8385.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 85; contexto 90; aplicacao 89; conceitos 108.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Descreve a chegada dos anjos (19:1); não cobre a ameaça, saída de Ló nem destruição de Sodoma até 19:29. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Completar o episódio e evitar que o título seja representado só pela chegada. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-18-29 — Ló e Suas Filhas

- Referência do catálogo: **Gênesis 19:30–38**; referência registrada no fragmento: `Gênesis 19:30` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 8588.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 89; contexto 77; aplicacao 83; conceitos 98.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Resume a ida de Ló à caverna (19:30); não aborda o episódio posterior com as filhas (19:31–38). Cobertura parcial do intervalo do título.
- Recuperação recomendada: Manter como contexto inicial e completar com cuidado o restante narrativo. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-19-0 — Abraão e Abimeleque

- Referência do catálogo: **Gênesis 20:1–18**; referência registrada no fragmento: `Gênesis 20:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 9936.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 71; contexto 114; aplicacao 111; conceitos 104.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Descreve a mudança de Abraão para Gerar (20:1), não o conflito com Abimeleque e Sara. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Completar o episódio até 20:18. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-20-0 — O Nascimento de Isaque

- Referência do catálogo: **Gênesis 21:1–7**; referência registrada no fragmento: `Gênesis 21:1` (confere com o versículo inicial).
- Classificação: **RECUPERÁVEL COM COMPLEMENTAÇÃO**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 10220.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 102; contexto 124; aplicacao 125; conceitos 108.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Relaciona o nascimento ao cumprimento da promessa e é representativo do foco do título; faltam detalhes do nascimento, nomeação e circuncisão em 21:2–7. Síntese útil do núcleo; ampliar para o intervalo.
- Recuperação recomendada: Aproveitar como síntese e completar os detalhes da passagem. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-20-7 — Agar e Ismael São Expulsos

- Referência do catálogo: **Gênesis 21:8–21**; referência registrada no fragmento: `Gênesis 21:8` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 10269.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 77; contexto 107; aplicacao 92; conceitos 95.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Fala do desmame e banquete em 21:8; a expulsão de Agar e Ismael começa em 21:9. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Não tratar o fragmento como estudo da expulsão; completar 21:9–21. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-20-21 — A Aliança com Abimeleque

- Referência do catálogo: **Gênesis 21:22–34**; referência registrada no fragmento: `Gênesis 21:22` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 10367.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 90; contexto 97; aplicacao 108; conceitos 105.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Registra o reconhecimento de Abimeleque (21:22), mas não o acordo, juramento e disputa do poço em 21:23–34. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Completar os termos do pacto e o episódio do poço. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-21-0 — O Sacrifício de Isaque

- Referência do catálogo: **Gênesis 22:1–19**; referência registrada no fragmento: `Gênesis 22:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 10588.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 91; contexto 103; aplicacao 122; conceitos 86.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Explica a prova e o chamado (22:1), sem desenvolver a viagem, interrupção, substituto e conclusão até 22:19. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Usar somente como abertura e completar o arco narrativo. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-21-19 — Os Descendentes de Naor

- Referência do catálogo: **Gênesis 22:20–24**; referência registrada no fragmento: `Gênesis 22:20` (confere com o versículo inicial).
- Classificação: **RECUPERÁVEL COM COMPLEMENTAÇÃO**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 10721.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 76; contexto 93; aplicacao 92; conceitos 94.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Resume a notícia genealógica e sua função de preparar Rebeca; é uma síntese aproveitável, mas não enumera os descendentes de 22:21–24. Síntese útil do núcleo; ampliar para o intervalo.
- Recuperação recomendada: Aproveitar como panorama e completar a lista e sua ligação narrativa. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

### 0-22-0 — A Morte e o Sepultamento de Sara

- Referência do catálogo: **Gênesis 23:1–20**; referência registrada no fragmento: `Gênesis 23:1` (confere com o versículo inicial).
- Classificação: **PARCIAL**.
- Versão correlata: conteúdo equivalente localizado em `www/data/verseCommentaryExtra.js` (módulo de comentário por versículo; não é registro de estudo de título).
- Arquivo histórico: `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, linha 10880.
- Campos encontrados: ref, explicacao, contexto, aplicacao, conceitos. Ausentes: identificacao e array referencias.
- Tamanho (caracteres): explicacao 105; contexto 106; aplicacao 102; conceitos 66.
- Leitura dos campos: explicação, contexto, aplicação e conceitos são conteúdos próprios e relacionados ao versículo inicial; cada campo é conciso, e os conceitos são explicados em frase, mas não cobrem suficientemente todo o intervalo quando o título é mais amplo.
- Integridade: objeto parseável; sem truncamento/corrupção visível.
- Avaliação: Informa a idade de Sara em 23:1; não aborda morte, luto, negociação e sepultamento que compõem 23:2–20. Cobertura parcial do intervalo do título.
- Recuperação recomendada: Completar o capítulo, sobretudo a aquisição do local de sepultamento. Para um estudo de título, consultar como fonte textual `www/data/verseCommentaryExtra.js`; não presumir aprovação editorial.

## Análise especial — 0-2-13, As Consequências do Pecado

Este ID é adicional à lista exclusiva dos 33 fragmentos incompletos; foi pedido para comparação por haver uma versão candidata completa. A versão histórica está na linha 3324 de `codex-session-01a1989d-aec3-7c33-a0d8-277b7d6effff.md`, com `ref: Gênesis 3:14` e quatro campos curtos. Ela coincide integralmente com a entrada ativa em `www/data/verseCommentaryExtra.js`.

| Campo | Fragmento histórico | Candidato revisado | Comparação |
|---|---|---|---|
| Identificação | Ausente | Gênesis 3:14–21 — As Consequências do Pecado | Candidato delimita o intervalo completo |
| Referência | Gênesis 3:14 | 3:14–21 no campo de identificação | O fragmento marca só o versículo inicial |
| Explicação | 92 caracteres; juízo contra a serpente | 694 caracteres; desenvolve 3:14–15, conflito e leitura cristã posterior | A versão candidata amplia o conteúdo e distingue texto imediato de leitura posterior |
| Contexto | 117 caracteres; abertura das declarações após o diálogo | 537 caracteres; liga 3:9–13 a 3:14–21 e à expulsão posterior | A versão candidata situa melhor o intervalo |
| Aplicação | 80 caracteres; consequência de enganar | 754 caracteres; consequências, abuso, sofrimento e limites de inferência | Candidato é mais desenvolvido e específico |
| Conceitos | 132 caracteres; “comer pó” como humilhação | 669 caracteres; sete conceitos com ressalvas | Candidato cobre mais temas do intervalo |
| Referências relacionadas | Ausente | Quatro referências com explicações | Candidato atende ao campo ausente no fragmento |

O candidato integral está em `producao-estudos-20261113011230374/genesis/estudos/0-2-13__as-consequencias-do-pecado/titleStudies.v2.revisado.candidate.mjs`. É estruturalmente mais completo, mas este relatório **não o aprova editorialmente**.

Um estudo adjacente para Gênesis 3:22–24, ID `0-2-21`, tem os candidatos `producao-estudos-20261113011230374/genesis/estudos/0-2-21__a-expulsao-do-eden/titleStudies.v2.revisado.candidate.mjs` e `producao-estudos-20261113011230374/genesis/estudos/0-2-21__a-expulsao-do-eden/titleStudies.v3.revisado.candidate.mjs` (com arquivos `validacao.v2.json` e `validacao.v3.json` na mesma pasta); trata de outro título e não complementa por si só os 33 IDs. O ID 0-2-21 já existe no arquivo oficial de estudos.

## Versões relacionadas e localização

Os quatro campos dos fragmentos aparecem no módulo oficial de comentários por versículo. Isso quer dizer que o texto já existe no aplicativo **como comentário por versículo**, mas os 33 IDs continuam sem registro de estudo de título em `titleStudies.js`. A diferença formal continua sendo identificação e referências relacionadas, além da necessidade de desenvolver os intervalos mais amplos. A busca por IDs em arquivos com nome `verseCommentaryExtra` localizou 157 arquivos fora de `node_modules`, `.git` e diretórios de build/cache; 119 contêm os 33 IDs. Isso abrange backups como `www/data/verseCommentaryExtra.js.backup-20261118T092601Z`, `.verseCommentaryExtra.js.backup-atos-c-aprovados-20261116-1794867777786.bak` e `android/app/src/main/assets/public/data/verseCommentaryExtra.js.backup_antes_atos3_1_26_20261107`. A presença de IDs identifica versões correlatas, mas não torna os 119 arquivos produções independentes; a comparação textual detalhada foi feita na fonte ativa e nos snapshots enumerados, não como diff individual de cada backup.

Além do módulo oficial `www/data/verseCommentaryExtra.js`, estes snapshots em `www/data/` contêm o conjunto de entradas; há arquivos espelhados com os mesmos basenames em `android/app/src/main/assets/public/data/`:

- `www/data/.verseCommentaryExtra.atos2.1-11.revisao.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos2.12-19.revisao.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos2.20-33.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos2.20-33.pre_refinamentos.mjs`
- `www/data/.verseCommentaryExtra.atos2.20-33.revisado.mjs`
- `www/data/.verseCommentaryExtra.atos2.20-36.aprovado.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos2.20-36.reconstruido.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos2.37-47.aprovado.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos2.37-47.revisado.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos2.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos3.1-10.aprovado.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos3.1-26.revisao.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos3.11-16.aprovado.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos3.17-26.aprovado.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos3.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos4.1-10.aprovado.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos4.11-22.aprovado.candidate.mjs`
- `www/data/.verseCommentaryExtra.atos4.23-31.aprovado.candidate.mjs`
- `www/data/.verseCommentaryExtra.joao17.candidate.mjs`
- `www/data/.verseCommentaryExtra.joao18.candidate.mjs`
- `www/data/.verseCommentaryExtra.joao21.candidate.mjs`

O arquivo oficial de comentários é importado por `www/data/verseCommentary.js` e consultado como fallback. Os snapshots candidatos foram encontrados junto a lotes de Atos/João, mas carregam o mesmo conjunto Genesis como base; não devem ser contados como produções independentes. A entrada `0-17-0` foi localizada nos 44 arquivos espelhados analisados. Para `0-22-0`, os espelhos têm versão revisada da explicação: “O narrador informa a idade alcançada por Sara antes de relatar sua morte”, em lugar da frase histórica mais detalhada.

## Conclusões e próximos passos

- Conteúdo histórico preservado e recuperável como material-base: **33/33**.
- Classificação exclusiva dos 33: **5 RECUPERÁVEL COM COMPLEMENTAÇÃO** e **28 PARCIAL**; zero corrompidos/não localizados. A fonte de comentário correlata existe para todos os 33, sem registro deles como estudos de título.
- Necessitam complementação formal para estudo de título: **33/33** (identificação e array de referências relacionados ausentes no fragmento; desenvolvimento adicional necessário conforme o intervalo).
- Cobertura parcial do intervalo: **28/33**; sínteses mais representativas, ainda breves: **5/33**.
- Nenhum estudo foi reconstruído, completado, aplicado ou aprovado neste trabalho.

