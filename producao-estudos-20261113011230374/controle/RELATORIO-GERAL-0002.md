# Relatório geral da retomada — produção por títulos

Produção integral ainda em andamento. Foram entregues 17 livros de Êxodo a Jó, com 655 candidatos tecnicamente validados e pendentes de aprovação editorial. A coleção prevista de Êxodo a Apocalipse possui 2.016 títulos; restam 1.361.

Nesta retomada, de 1 Reis a Jó, foram produzidos 270 estudos em oito livros. Gênesis permanece referência separada, com 83 candidatos e 50 Markdown preservados.

## Livros entregues

| Livro | Estudos | Capítulos com Markdown |
|---|---:|---:|
| Êxodo | 81 | 40 |
| Levítico | 40 | 27 |
| Números | 56 | 36 |
| Deuteronômio | 65 | 34 |
| Josué | 34 | 24 |
| Juízes | 32 | 21 |
| Rute | 6 | 4 |
| 1 Samuel | 38 | 31 |
| 2 Samuel | 33 | 24 |
| 1 Reis | 47 | 22 |
| 2 Reis | 51 | 25 |
| 1 Crônicas | 38 | 29 |
| 2 Crônicas | 47 | 36 |
| Esdras | 15 | 10 |
| Neemias | 21 | 13 |
| Ester | 14 | 10 |
| Jó | 37 | 42 |

## Arquivos e validações

- 655 chaves novas distintas e 655 candidatos conferidos por SHA-256, nas cópias técnicas e temporárias.
- Gerador e validador originais executados individualmente na ACF; zero erros e zero avisos estruturais nos candidatos.
- Sintaxe ES Module conferida; identificação, campos, tipos, referências e intervalos validados. Os quatro registros oficiais foram comparados integralmente em cada candidato.
- 428 Markdown de capítulos, 17 relatórios de livros e três observações adicionais: 448 Markdown efetivamente salvos e conferidos em Downloads. Cada livro possui manifesto, respeitada a exceção documentada de Levítico.
- Correspondência dos campos candidatos/Markdown conferida na finalização. Validação técnica não constitui aprovação editorial, histórica ou teológica.
- O log preservado dos testes da ferramenta registra 17 testes aprovados e zero falhas; esses testes não foram reexecutados nesta consolidação.

Raiz técnica: `/data/data/com.termux/files/home/biblia-app/producao-estudos-20261113011230374`.

Temporários: `/data/data/com.termux/files/usr/tmp/title-studies-lbMoqx`.

Downloads: `/storage/emulated/0/Download/estudos-titulos-biblia`.

Os índices de cada livro relacionam candidatos e Markdown com seus hashes. Lotes, textos ACF, referências ACF e logs permanecem nos diretórios técnicos.

## Integridade e alteração concorrente

A conferência dos 2.727 arquivos da linha inicial encontrou somente a mudança em `www/data/verseCommentaryExtra.js`. Nenhum arquivo inicial foi encontrado ausente. Não se deve declarar a integridade global totalmente encerrada enquanto a classificação da nova mudança estiver pendente.

As mudanças de Atos 5:31–33 foram esclarecidas pelo usuário e ficaram registradas sem restaurar arquivos. O último hash confirmado era `57c1c4fcffef713cd17ffe4d293754bafeedb9b99b37fd4ca870ddcda158aa47`.

O hash atual observado é `4f00aaee3ca036a62afcd29a62c9b68a4637496190b735e4bb53fd556dfa1271`. A comparação integral com `/data/data/com.termux/files/usr/tmp/atos5.34-backup-hrRb28/verseCommentaryExtra.js.backup`, cujo hash é o último confirmado, mostrou mudança somente na chave `43-4-33`, Atos 5:34. Não houve inclusão ou remoção de chaves. Ref, explicação, contexto e aplicação coincidem com o candidato de Atos 5:34; os conceitos coincidem após a conversão de array em string separada por ponto e vírgula. A confirmação do usuário foi solicitada e continua pendente. Esta produção não escreveu no arquivo oficial.

O campo `authorized: false` na auditoria bruta significa que o novo hash não integra a lista já confirmada, e não é prova de uma alteração indevida. O auditor encerrou com código 1 por essa divergência de hash; a validação dos candidatos e suas conferências passaram. Nenhum valor de proteção foi atualizado para encobrir a ocorrência.

| Arquivo | SHA-256 observado |
|---|---|
| `www/data/titleStudies.js` | `d0b374424a9138f76fd897190fc47bd34574df271ec3a5454fee5b0ee82b44d7` |
| `www/data/verseCommentaryExtra.js` | `4f00aaee3ca036a62afcd29a62c9b68a4637496190b735e4bb53fd556dfa1271` |
| `www/js/features/bible/reader.js` | `6fdafcf5abe8a37d9f41fdf44d7fdf8c5f217af64f469ef14c1de74839419daa` |
| `scripts/title-studies/core.cjs` | `8917076c6ee73c53d3b337ecfc91996996d1d848575f6e37981d6ab6060a4141` |
| `tests/fixtures/title-studies/existing.json` | `1d8d68d568c12f87c7395cedb36b1379be75481fdb450d7d6acf625d41a5f29e` |

O hash de `titleStudies.js` permanece idêntico. Leitor, configuração e demais arquivos iniciais conferiram. O manifesto original vazio de Levítico continua preservado, assim como `hashes-markdown.verificado-20261113-1223.sha256`. Os 83 candidatos de Gênesis e os 50 Markdown de referência coincidem com o índice e o ZIP preservados.

## Pendências de fonte e editoriais

- 1 Crônicas 3:12: sequência local Amazias–Jotão sem Azarias; a observação compara o dado com 2 Reis 15, sem correção silenciosa.
- Ester 8:9 e 9:9: grafia “Úndia” e caractere isolado “ú” preservados e registrados.
- Jó: capítulos 5, 7, 10, 13, 14, 17, 24, 37, 39 e 41 sem título próprio. Foram lidos como contexto, e seus Markdown indicam zero estudos. Nenhum título inventado nem intervalo ampliado.
- Jó 40:6–24: o título cita o leviatã, mas o bloco termina antes do capítulo 41. A observação de delimitação preserva título e intervalo.
- 6-0-0: lapso recapitulan no contexto; candidato preservado.
- Separar notas sobre estrutura/títulos do texto editorial antes de aprovar: 6-4-0, 8-5-0, 8-20-0, 9-16-0, 11-14-7, 17-3-0 e 17-5-0.
- 17-32-0: conferir a conveniência editorial da referência ao próprio bloco Jó 33:23–28; tecnicamente válida.

Todos os candidatos permanecem pendentes de revisão humana. Nenhum candidato antigo foi sobrescrito para resolver essas observações.

## Incidente do consolidado de entrega

O auxiliar inicial copiou e conferiu os arquivos de 2 Crônicas e gravou seu recibo, mas falhou ao consolidar progresso por interpretar o recibo adicional da nota de fonte como recibo de livro. O progresso foi reconstituído em arquivo novo. Um novo `entregar-livro.v2.py` filtra apenas recibos de livros; o auxiliar anterior foi preservado. As entregas de Esdras, Neemias, Ester e Jó foram concluídas com essa versão.

## Retomada exata

Próximo livro: **Salmos**, integralmente, 150 capítulos e 150 títulos. Primeiro estudo: **Salmos 1:1–6 — Os Dois Caminhos**, chave `18-0-0`. Os primeiros dez salmos já foram lidos para preparação, mas nenhum candidato de Salmos foi gerado. Após Salmos, continuar Provérbios e os demais livros em ordem até Apocalipse, sem incorporação automática.

Controle detalhado: `RETOMADA-0002.json`. Auditoria de hashes: `auditoria-retomada-20261113T171539438965Z.json`. A nova confirmação pendente de Atos 5:34 deve ser registrada em outro arquivo, sem sobrescrever esta auditoria. A autorização geral de produção permanece registrada; nenhum trabalho pode ser tratado como aprovado editorialmente por esse fato.

## Comandos

```sh
node scripts/gerar-estudo-titulo.cjs --livro LIVRO --capitulo CAPITULO --versiculo INICIO --versao acf --conteudo CONTEUDO_JSON --saida CANDIDATO_TEMPORARIO
node scripts/validar-estudos-titulo.cjs --arquivo CANDIDATO_TEMPORARIO --versao acf
node producao-estudos-20261113011230374/controle/processar-lote.cjs ARQUIVO_DE_LOTE_NOVO
node producao-estudos-20261113011230374/controle/finalizar-livro.cjs INDICE_DO_LIVRO
python producao-estudos-20261113011230374/controle/entregar-livro.v2.py NOME_DA_PASTA
```

Não repetir geração ou finalização em diretórios existentes: as gravações recusam sobrescrita. Somente arquivos novos de produção foram gravados. Não houve commit, push, publicação, build, APK ou incorporação.
