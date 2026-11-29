import re
import sys
import shutil
import subprocess
import difflib
from pathlib import Path
from datetime import datetime

ARQUIVO = Path("www/data/verseCommentaryExtra.js")
CANDIDATO = Path("www/data/.verseCommentaryExtra.joao18.candidate.mjs")

explicacoes = [
"Depois de orar, Jesus atravessa o ribeiro de Cedrom com seus discípulos e entra em um jardim onde costumavam se reunir.",
"Judas conhecia aquele jardim porque Jesus costumava se encontrar ali com seus discípulos.",
"Judas chega acompanhado de um destacamento de soldados romanos e de guardas do templo, levando equipamentos para prender Jesus.",
"Sabendo o que estava prestes a acontecer, Jesus se adianta e pergunta a quem eles procuram.",
"Eles identificam Jesus de Nazaré, e Jesus responde. Judas também está presente entre aqueles que vieram prendê-lo.",
"Quando Jesus responde, os que vieram prendê-lo recuam e caem por terra.",
"Jesus pergunta novamente a quem procuram, e eles repetem que querem Jesus de Nazaré.",
"Jesus declara que é quem procuram e pede que deixem os demais irem embora.",
"O narrador relaciona a proteção de Jesus aos discípulos com sua promessa anterior de não perder nenhum daqueles que lhe foram confiados.",
"Pedro usa uma espada e fere o servo do sumo sacerdote, cujo nome era Malco.",
"Jesus ordena que Pedro guarde a espada e aceita o sofrimento que entende ter sido confiado a ele pelo Pai.",
"O grupo armado prende Jesus e o amarra.",
"Jesus é levado primeiro a Anás, que era sogro de Caifás, o sumo sacerdote daquele ano.",
"O narrador recorda o argumento anterior de Caifás de que seria melhor um único homem morrer pelo povo.",
"Pedro e outro discípulo seguem Jesus. Esse outro discípulo, conhecido do sumo sacerdote, entra no pátio com Jesus.",
"Pedro permanece do lado de fora até que o outro discípulo converse com a porteira e consiga sua entrada.",
"A porteira pergunta a Pedro se ele também é discípulo de Jesus, e ele nega.",
"Pedro fica junto aos servos e guardas da casa, aquecendo-se perto de uma fogueira de carvão.",
"O sumo sacerdote interroga Jesus sobre seus discípulos e seus ensinamentos.",
"Jesus responde que ensinou publicamente, em lugares de reunião, e que nunca manteve uma doutrina secreta.",
"Jesus orienta o interrogador a perguntar às pessoas que ouviram seus ensinamentos, pois elas podem testemunhar sobre o que ele disse.",
"Um dos guardas dá uma bofetada em Jesus e questiona a maneira como ele respondeu ao sumo sacerdote.",
"Jesus desafia o guarda a apontar qualquer erro em suas palavras e pergunta por que foi agredido sem motivo.",
"Anás envia Jesus, ainda amarrado, a Caifás.",
"Enquanto Pedro se aquece, algumas pessoas perguntam novamente se ele é discípulo de Jesus, e ele nega.",
"Um parente do homem ferido no jardim reconhece Pedro e pergunta se ele estava com Jesus naquele lugar.",
"Pedro nega mais uma vez, e imediatamente o galo canta.",
"Jesus é levado da casa de Caifás ao palácio do governador, bem cedo pela manhã. Os acusadores permanecem do lado de fora para não se contaminarem antes da refeição da Páscoa.",
"Pilatos sai ao encontro dos acusadores e pergunta qual acusação apresentam contra Jesus.",
"Os acusadores afirmam que Jesus é um criminoso, mas inicialmente não apresentam uma acusação específica.",
"Pilatos manda que julguem Jesus segundo a própria lei, mas eles respondem que não têm autoridade para executar ninguém.",
"O narrador explica que essa conversa aponta para a maneira como Jesus havia anunciado que morreria.",
"Pilatos retorna ao palácio, chama Jesus e pergunta se ele é o Rei dos Judeus.",
"Jesus pergunta a Pilatos se aquela questão surgiu de seu próprio interesse ou se ele apenas repetia o que outros haviam dito.",
"Pilatos procura se distanciar da questão, mencionando que foram os próprios líderes e o povo de Jesus que o entregaram.",
"Jesus afirma que seu Reino não tem origem nos poderes deste mundo, pois, se tivesse, seus seguidores lutariam para impedir sua prisão.",
"Pilatos pergunta se Jesus é rei. Jesus responde que veio ao mundo para testemunhar da verdade, e aqueles que pertencem à verdade ouvem sua voz.",
"Pilatos pergunta o que é a verdade e, em seguida, declara aos acusadores que não encontra motivo para condenar Jesus.",
"Pilatos menciona o costume de libertar um prisioneiro durante a Páscoa e pergunta se desejam que ele solte o Rei dos Judeus.",
"A multidão pede que Barrabás seja libertado em seu lugar. O narrador informa que Barrabás era um assaltante."
]

conceitos = [
"O Cedrom e o jardim.",
"Judas conhece o local de encontro.",
"O grupo que veio prender Jesus.",
"Jesus se apresenta voluntariamente.",
"Jesus de Nazaré.",
"O grupo que veio prendê-lo recua e cai.",
"A pergunta repetida por Jesus.",
"A proteção dos discípulos.",
"O cumprimento da promessa de Jesus.",
"Pedro e Malco.",
"O cálice confiado pelo Pai.",
"Jesus é preso e amarrado.",
"Anás e Caifás.",
"A declaração política de Caifás.",
"O outro discípulo acompanha Jesus.",
"A entrada de Pedro no pátio.",
"A primeira negação de Pedro.",
"A fogueira de carvão.",
"O interrogatório sobre os ensinamentos de Jesus.",
"O ensino público de Jesus.",
"Testemunhas dos ensinamentos de Jesus.",
"A agressão contra Jesus.",
"A defesa de um tratamento justo.",
"Jesus é enviado a Caifás.",
"A segunda negação de Pedro.",
"Um parente reconhece Pedro.",
"O canto do galo.",
"A Páscoa e o palácio de Pilatos.",
"Pilatos pergunta qual é a acusação.",
"Uma acusação sem especificação.",
"Os limites da autoridade para executar alguém.",
"A previsão da morte de Jesus.",
"Pilatos questiona a realeza de Jesus.",
"Jesus questiona a origem da pergunta de Pilatos.",
"Pilatos e os acusadores de Jesus.",
"O Reino de Jesus não se fundamenta na força deste mundo.",
"Jesus testemunha da verdade.",
"A pergunta de Pilatos sobre a verdade e sua declaração de inocência.",
"O costume de libertação de um prisioneiro na Páscoa.",
"Barrabás escolhido pela multidão."
]

contextos = [
(1, 9, "Jesus é preso no jardim depois de atravessar o Cedrom. A narrativa destaca que ele se apresenta voluntariamente, consciente do que está prestes a acontecer."),
(10, 12, "Pedro reage usando uma arma, mas Jesus interrompe a violência e aceita ser preso."),
(13, 18, "Jesus é levado para ser interrogado por Anás e Caifás, enquanto Pedro o acompanha e começa a negar que o conhece."),
(19, 20, "Jesus responde abertamente ao sumo sacerdote. A cena contrasta seu testemunho com o tratamento injusto e as negações de Pedro."),
(21, 24, "Jesus responde ao sumo sacerdote com transparência. A cena contrasta seu testemunho com uma agressão injusta e com as negações de Pedro."),
(25, 27, "Pedro nega conhecer Jesus três vezes, conforme o relato do capítulo, e o canto do galo marca o cumprimento da previsão de Jesus."),
(28, 31, "Na residência do governador, os líderes levam Jesus diante de Pilatos, que questiona a acusação e os limites da autoridade deles."),
(32, 38, "Pilatos interroga Jesus sobre sua realeza, seu Reino e a verdade. Ao final, declara não encontrar fundamento para condená-lo."),
(39, 40, "O capítulo termina com Pilatos oferecendo uma escolha à multidão, que pede a libertação de Barrabás.")
]

aplicacoes = [
(1, 9, "Enfrente situações difíceis com coragem, sem abandonar o cuidado e a proteção das pessoas ao seu redor. A passagem não justifica a retaliação armada."),
(10, 12, "Não responda à violência com violência e assuma a responsabilidade pelas escolhas feitas em momentos de pressão."),
(13, 18, "O medo pode levar à negação da própria fé. A narrativa convida à reflexão sincera, sem tratar uma falha como o fim da caminhada de alguém."),
(19, 20, "Busque a justiça e dê testemunho da verdade, mesmo quando estiver diante de pessoas em posição de autoridade."),
(21, 24, "Defenda a verdade com respeito e busque um tratamento justo, mesmo diante de autoridades ou situações de injustiça."),
(25, 27, "Reconheça como o medo pode influenciar suas atitudes e procure fortalecer sua fé para permanecer firme nos momentos difíceis."),
(28, 31, "Avalie acusações com responsabilidade e não confunda procedimentos políticos ou interesses pessoais com a verdadeira justiça."),
(32, 38, "Reflita sobre o tipo de autoridade que serve à verdade, em vez de buscar domínio ou poder pela força."),
(39, 40, "A pressão da multidão pode conduzir a decisões injustas. Examine suas escolhas em vez de simplesmente seguir a opinião predominante.")
]

def validar(texto, descricao):
    resultado = subprocess.run(
        ["node", "--input-type=module", "--check"],
        input=texto.encode("utf-8"),
        capture_output=True
    )
    if resultado.returncode != 0:
        print(f"\nERRO: {descricao} não passou na validação JavaScript.")
        print(resultado.stderr.decode("utf-8", errors="replace"))
        return False
    print(f"{descricao}: sintaxe JavaScript válida.")
    return True

if not ARQUIVO.exists():
    sys.exit("ERRO: arquivo original não encontrado.")

original = ARQUIVO.read_text(encoding="utf-8")

if len(explicacoes) != 40 or len(conceitos) != 40:
    sys.exit("ERRO: quantidade incorreta de explicações ou conceitos.")

novos = {}
for i in range(40):
    versiculo = i + 1
    novos[versiculo] = {
        "explicacao": explicacoes[i],
        "conceitos": conceitos[i]
    }

for inicio, fim, valor in contextos:
    for v in range(inicio, fim + 1):
        novos[v]["contexto"] = valor

for inicio, fim, valor in aplicacoes:
    for v in range(inicio, fim + 1):
        novos[v]["aplicacao"] = valor

if any(len(novos[v]) != 4 for v in range(1, 41)):
    sys.exit("ERRO: algum versículo não possui os quatro campos.")

padrao = re.compile(r"(?m)^\s*'42-17-(\d+)'\s*:\s*\{")
matches = list(padrao.finditer(original))

if len(matches) != 40:
    sys.exit(f"ERRO: esperados 40 registros de João 18; encontrados {len(matches)}.")

resultado = original
alterados = 0

for i, m in reversed(list(enumerate(matches))):
    numero = int(m.group(1)) + 1
    if numero not in novos:
        sys.exit(f"ERRO: versículo inesperado: {numero}")

    inicio = m.end()
    proxima = re.search(
        r"(?m)^\s*'\d+-\d+-\d+'\s*:\s*\{",
        original[m.end():]
    )
    fim = m.end() + proxima.start() if proxima else len(original)
    bloco = resultado[inicio:fim]

    for campo, valor in novos[numero].items():
        padrao_campo = re.compile(
            rf"(?m)^(\s*{campo}\s*:\s*)'((?:\\.|[^'\\])*)'"
        )
        achados = list(padrao_campo.finditer(bloco))

        if len(achados) != 1:
            sys.exit(
                f"ERRO: João 18:{numero}, campo {campo}: "
                f"esperado 1 campo, encontrado {len(achados)}."
            )

        a = achados[0]
        substituicao = a.group(1) + "'" + valor + "'"
        bloco = bloco[:a.start()] + substituicao + bloco[a.end():]
        alterados += 1

    resultado = resultado[:inicio] + bloco + resultado[fim:]

if alterados != 160:
    sys.exit(f"ERRO: esperadas 160 alterações; realizadas {alterados}.")

CANDIDATO.write_text(resultado, encoding="utf-8")

if not validar(resultado, "Cópia candidata"):
    CANDIDATO.unlink(missing_ok=True)
    sys.exit("Arquivo original preservado.")

print(f"\nTotal de campos preparados: {alterados}")
print(f"Cópia temporária: {CANDIDATO}")

diff = list(difflib.unified_diff(
    original.splitlines(),
    resultado.splitlines(),
    fromfile="original",
    tofile="candidato",
    lineterm=""
))

print("\n=== COMPARAÇÃO DAS ALTERAÇÕES ===")
print("\n".join(diff))

if "--apply" not in sys.argv:
    print("\nSIMULAÇÃO CONCLUÍDA. O original NÃO foi alterado.")
    print("Confira as diferenças antes de aplicar.")
    sys.exit(0)

print("\nATENÇÃO: será feita a substituição do arquivo original.")
confirmacao = input("Digite exatamente APLICAR JOAO 18 para continuar: ")

if confirmacao != "APLICAR JOAO 18":
    sys.exit("Operação cancelada. O original permanece intacto.")

backup = ARQUIVO.with_name(
    ARQUIVO.name + ".backup_joao18_" +
    datetime.now().strftime("%Y%m%d_%H%M%S")
)

shutil.copy2(ARQUIVO, backup)

try:
    ARQUIVO.write_text(resultado, encoding="utf-8")
    texto_final = ARQUIVO.read_text(encoding="utf-8")

    if texto_final != resultado or not validar(texto_final, "Arquivo final"):
        raise RuntimeError("Falha na conferência final.")

except Exception as erro:
    shutil.copy2(backup, ARQUIVO)
    sys.exit(f"Falha: {erro}\nBackup restaurado: {backup}")

print("\nCORREÇÃO APLICADA E VALIDADA COM SUCESSO.")
print(f"Backup preservado em: {backup}")
print(f"Campos corrigidos: {alterados}")
