# Progresso geral da coleção — 13/11/2026

Produção parcial: 9 de 65 livros entre Êxodo e Apocalipse. A coleção ainda não está concluída.

- Estudos candidatos produzidos e validados na ACF: 385 de 2.016.
- Pendentes de produção: 1.631 estudos em 56 livros.
- Markdown por capítulo: 241.
- Relatórios dos livros: 9. Total de Markdown: 250.
- Aprovação editorial: pendente para os 385 estudos.
- Testes da ferramenta: 17 aprovados, 0 falhas.
- Sintaxe ES Module, estrutura, referências, chaves e comparação dos quatro estudos protegidos conferidas individualmente.
- Candidatos técnicos: `/data/data/com.termux/files/home/biblia-app/producao-estudos-20261113011230374`.
- Temporários do gerador: `/data/data/com.termux/files/usr/tmp/title-studies-lbMoqx`.

| Livro | Estudos | Capítulos com Markdown | Pasta Downloads |
|---|---:|---:|---|
| 1 Samuel | 38 | 31 | `/storage/emulated/0/Download/estudos-titulos-biblia/1-samuel` |
| 2 Samuel | 33 | 24 | `/storage/emulated/0/Download/estudos-titulos-biblia/2-samuel` |
| Deuteronômio | 65 | 34 | `/storage/emulated/0/Download/estudos-titulos-biblia/deuteronomio` |
| Êxodo | 81 | 40 | `/storage/emulated/0/Download/estudos-titulos-biblia/exodo` |
| Josué | 34 | 24 | `/storage/emulated/0/Download/estudos-titulos-biblia/josue` |
| Juízes | 32 | 21 | `/storage/emulated/0/Download/estudos-titulos-biblia/juizes` |
| Levítico | 40 | 27 | `/storage/emulated/0/Download/estudos-titulos-biblia/levitico` |
| Números | 56 | 36 | `/storage/emulated/0/Download/estudos-titulos-biblia/numeros` |
| Rute | 6 | 4 | `/storage/emulated/0/Download/estudos-titulos-biblia/rute` |

## Integridade e preservação

Foram comparados os hashes dos 2.727 arquivos preexistentes. Nenhum está ausente. Uma divergência foi encontrada em `www/data/verseCommentaryExtra.js`; nenhum comando desta produção escreveu nesse arquivo. A origem da mudança ainda não está confirmada. Nenhuma restauração ou alteração foi aplicada a ele. Os outros 2.726 arquivos comparados permanecem iguais à linha de base.

**www/data/titleStudies.js**

Antes: `d0b374424a9138f76fd897190fc47bd34574df271ec3a5454fee5b0ee82b44d7`

Agora: `d0b374424a9138f76fd897190fc47bd34574df271ec3a5454fee5b0ee82b44d7`

**www/data/verseCommentaryExtra.js**

Antes: `532aa8017093930f09b0ba85fedeb1d3bca3d51f26c3b4568e6290508a9f3266`

Agora: `36e09f7ea2db3c6fbf24fd46af10fda49b9c435afafa0c7d34c44612b041ea7f`

**www/js/features/bible/reader.js**

Antes: `6fdafcf5abe8a37d9f41fdf44d7fdf8c5f217af64f469ef14c1de74839419daa`

Agora: `6fdafcf5abe8a37d9f41fdf44d7fdf8c5f217af64f469ef14c1de74839419daa`

Os 385 candidatos mantêm os hashes registrados nos respectivos índices. Os 250 Markdown de capítulos e relatórios em Downloads correspondem às cópias técnicas. Não houve incorporação, Git, commit, push, publicação, build ou APK. A ferramenta, fixture, hash fixado, testes, documentação, leitor e configurações não foram editados.

## Divergência no manifesto de Levítico

O arquivo original `levitico/hashes-markdown.sha256` foi encontrado vazio depois da entrega inicialmente conferida. Foi preservado sem sobrescrita. Os 28 Markdown de Levítico continuam íntegros. Um manifesto adicional novo foi criado e conferido:

`/storage/emulated/0/Download/estudos-titulos-biblia/levitico/hashes-markdown.verificado-20261113-1223.sha256`

SHA-256: `18a9dcd67cc41e26e17996050eb72cc3f7c1f3830a4ced008ef88429e65fe88c`.

A auditoria anterior que registra a divergência permanece preservada; o manifesto adicional não altera aquele registro.

## Gênesis e revisão editorial

Os 83 candidatos de referência mantêm os hashes do índice. Os 50 Markdown estão em `/storage/emulated/0/Download/estudos-titulos-biblia/genesis` e todos coincidem com as entradas do ZIP preservado `/storage/emulated/0/Download/estudos-genesis.zip`. Nenhum foi alterado por esta produção.

Foram identificados títulos oficiais com grafias divergentes da passagem: Node/Nobe em 1 Samuel 21 e Ausitofel/Aitofel em 2 Samuel 17. Os dados foram preservados e as diferenças registradas. Capítulos sem títulos e intervalos que não começam no versículo 1 constam do inventário e dos relatórios; não serão inventados títulos.

A revisão editorial deve conferir as interpretações e referências no contexto. Há um lapso de redação em `6-0-0`, campo contexto, “recapitulan”, a revisar para “recapitulam” em uma nova versão. Também convém separar notas sobre dados e títulos do corpo editorial dos candidatos `6-4-0`, `8-5-0`, `8-20-0` e `9-16-0` antes de aprová-los. Nenhum candidato anterior foi sobrescrito para fazer esses ajustes.

## Retomada exata

Próximo livro: **1 Reis**, integralmente, 22 capítulos e 47 títulos. Nenhum candidato de 1 Reis foi produzido. Primeiro estudo: **1 Reis 1:1–27 — Adonias Tenta Tomar o Trono**, chave `10-0-0`. Após ele, continuar 2 Reis e os demais livros em ordem canônica até Apocalipse. A autorização de produção dos livros continua registrada; não é necessária nova autorização por livro.

Antes de fixar uma nova linha de integridade, esclarecer a alteração de `verseCommentaryExtra.js`. Não restaurar nem sobrescrever arquivos anteriores. Os controles, lotes, índices, logs e auditorias desta pasta permitem continuar sem repetir os 385 estudos.

## Comandos utilizados

```sh
node scripts/gerar-estudo-titulo.cjs --livro LIVRO --capitulo CAPITULO --versiculo INICIO --versao acf --conteudo CONTEUDO_JSON --saida CANDIDATO_TEMPORARIO
node scripts/validar-estudos-titulo.cjs --arquivo CANDIDATO_TEMPORARIO --versao acf
node --test tests/title-studies.test.cjs
```

Os auxiliares novos em `controle/processar-lote.cjs`, `controle/finalizar-livro.cjs` e `controle/entregar-livro.py` preservam o uso do gerador existente, gravam novas versões com recusa de sobrescrita e registram as conferências. Não substituem a revisão humana.
