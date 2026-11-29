import re
import difflib
import subprocess
from pathlib import Path

arquivo = Path("www/data/verseCommentaryExtra.js")
candidato = Path("www/data/.verseCommentaryExtra.joao21.candidate.mjs")

traducoes = {
    "42-20-0": "Jesus aparece novamente aos discípulos junto ao mar de Tiberíades, depois de sua ressurreição.",
    "42-20-1": "A cena menciona Pedro, Tomé, Natanael, os filhos de Zebedeu e outros dois discípulos.",
    "42-20-2": "Pedro decide ir pescar, e vários discípulos o acompanham; porém, passam a noite no mar sem conseguir pescar nada.",
    "42-20-3": "Ao amanhecer, Jesus aparece na praia, mas os discípulos não o reconhecem.",
    "42-20-4": "Jesus pergunta se eles conseguiram pescar alguma coisa, e eles respondem que não.",
    "42-20-5": "Jesus manda lançar a rede do lado direito do barco, e a quantidade de peixes se torna tão grande que eles não conseguem recolhê-la.",
    "42-20-6": "O discípulo amado reconhece Jesus; Pedro veste sua roupa às pressas e se lança na água para chegar até ele.",
    "42-20-7": "Os outros discípulos trazem no barco a rede cheia de peixes, estando a pouca distância da praia.",
    "42-20-8": "Ao chegarem à praia, os discípulos encontram uma fogueira de brasas, com pão e peixe já preparados.",
    "42-20-9": "Jesus pede que tragam alguns dos peixes que acabaram de pescar.",
    "42-20-10": "Pedro puxa a rede para a praia com 153 peixes grandes, e ela não se rompe, apesar da grande quantidade.",
    "42-20-11": "Jesus convida os discípulos para comer. Eles sabem que é ele, embora hesitem em perguntar.",
    "42-20-12": "Jesus serve pão e peixe aos discípulos durante a refeição.",
    "42-20-13": "Essa é a terceira vez que Jesus ressuscitado aparece a esse grupo de discípulos.",
    "42-20-14": "Depois da refeição, Jesus pergunta a Pedro se ele o ama mais do que estes e lhe confia o cuidado de seus cordeiros.",
    "42-20-15": "Jesus pergunta novamente a Pedro se ele o ama e lhe diz que cuide de suas ovelhas.",
    "42-20-16": "A terceira pergunta entristece Pedro; ele apela ao conhecimento de Jesus, que mais uma vez lhe confia suas ovelhas.",
    "42-20-17": "Jesus descreve um futuro em que Pedro perderá a liberdade de escolher para onde irá.",
    "42-20-18": "O narrador explica que as palavras de Jesus indicavam o tipo de morte pela qual Pedro glorificaria a Deus. Depois, Jesus o chama para segui-lo.",
    "42-20-19": "Pedro percebe que o discípulo amado os acompanha, o mesmo discípulo que estava próximo de Jesus durante a refeição em que a traição foi mencionada.",
    "42-20-20": "Pedro pergunta a Jesus o que acontecerá com o outro discípulo.",
    "42-20-21": "Jesus diz a Pedro que o futuro do outro discípulo não lhe diz respeito e repete o chamado para segui-lo.",
    "42-20-22": "O narrador corrige um rumor: Jesus não prometeu que o discípulo amado jamais morreria.",
    "42-20-23": "O discípulo amado é apresentado como testemunha desses acontecimentos, e seu testemunho é confirmado como verdadeiro.",
    "42-20-24": "O livro termina afirmando que Jesus realizou muitas outras coisas que não poderiam ser registradas integralmente."
}

original = arquivo.read_bytes()
texto = original.decode("utf-8")

padrao_chave = re.compile(r"(?m)^\s*'(42-20-\d+)'\s*:\s*\{")
registros = list(padrao_chave.finditer(texto))

if len(registros) != 25:
    raise SystemExit(
        f"ERRO: esperados 25 registros; encontrados {len(registros)}."
    )

if {m.group(1) for m in registros} != set(traducoes):
    raise SystemExit("ERRO: as chaves encontradas não correspondem às 25 traduções.")

chaves_globais = list(
    re.finditer(r"(?m)^\s*'\d+-\d+-\d+'\s*:\s*\{", texto)
)

alteracoes = []

for registro in registros:
    chave = registro.group(1)
    inicio = registro.end()

    proxima = re.search(
        r"(?m)^\s*'\d+-\d+-\d+'\s*:\s*\{",
        texto[inicio:]
    )

    fim = inicio + proxima.start() if proxima else len(texto)
    bloco = texto[inicio:fim]

    campo = re.compile(
        r"(?m)^(\s*explicacao:\s*)'((?:\\.|[^'\\])*)'"
    )

    encontrados = list(campo.finditer(bloco))

    if len(encontrados) != 1:
        raise SystemExit(
            f"ERRO: campo explicacao ausente ou duplicado em {chave}."
        )

    encontrado = encontrados[0]
    valor_atual = encontrado.group(2)

    if valor_atual == traducoes[chave]:
        raise SystemExit(f"ERRO: {chave} já contém exatamente a tradução proposta.")

    novo_valor = traducoes[chave].replace("\\", "\\\\").replace("'", "\\'")
    inicio_valor = inicio + encontrado.start(2)
    fim_valor = inicio + encontrado.end(2)

    alteracoes.append((inicio_valor, fim_valor, novo_valor))

for inicio, fim, novo in reversed(alteracoes):
    texto = texto[:inicio] + novo + texto[fim:]

if arquivo.read_bytes() != original:
    raise SystemExit("ERRO: o arquivo original foi alterado inesperadamente.")

resultado = subprocess.run(
    ["node", "--input-type=module", "--check"],
    input=texto,
    text=True,
    capture_output=True
)

if resultado.returncode != 0:
    print(resultado.stderr)
    raise SystemExit("ERRO: o candidato não passou na validação JavaScript.")

candidato.write_text(texto, encoding="utf-8")

print("=== SIMULAÇÃO CONCLUÍDA ===")
print(f"Registros verificados: {len(registros)}")
print(f"Explicações traduzidas: {len(alteracoes)}")
print("Contextos modificados: 0")
print("Aplicações modificadas: 0")
print("Conceitos modificados: 0")
print("Sintaxe JavaScript: VÁLIDA")
print("Arquivo original: PRESERVADO")
print(f"Candidato: {candidato}")

print("\n=== DIFERENÇAS PROPOSTAS ===")
diferenca = difflib.unified_diff(
    original.decode("utf-8").splitlines(),
    texto.splitlines(),
    fromfile="original",
    tofile="candidato",
    lineterm=""
)

for linha in diferenca:
    print(linha)

print("\nNENHUMA ALTERAÇÃO FOI APLICADA AO ORIGINAL.")
