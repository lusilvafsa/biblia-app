import ast
import hashlib
import json
import shutil
import subprocess
from datetime import datetime
from pathlib import Path
import re

ORIGINAL = Path("www/data/verseCommentaryExtra.js")
CANDIDATO = Path("www/data/.verseCommentaryExtra.atos2.20-33.candidate.mjs")
BIBLIA = Path("www/data/bible/acf/43.json")

CTX_JOEL = (
    "Pedro continua interpretando o derramamento do Espírito à luz da "
    "profecia de Joel. Os sinais anunciados apontam para a intervenção "
    "decisiva de Deus na história e preparam a declaração sobre a salvação "
    "no versículo seguinte."
)

CTX_SALVACAO = (
    "Depois de mencionar os sinais que antecedem o dia do Senhor, Pedro "
    "destaca a promessa de salvação. Essa declaração prepara a apresentação "
    "de Jesus e o chamado à resposta de fé."
)

CTX_JESUS = (
    "Pedro passa da profecia de Joel à proclamação sobre Jesus. Ele recorda "
    "o ministério público de Cristo e destaca que suas obras demonstravam "
    "a atuação de Deus."
)

CTX_MORTE = (
    "Pedro apresenta a morte de Jesus sem separar a soberania de Deus da "
    "responsabilidade humana. O cumprimento do propósito divino não "
    "transforma a injustiça praticada pelos homens em uma ação moralmente "
    "correta."
)

CTX_RESURREICAO = (
    "Após mencionar a crucificação, Pedro anuncia a ressurreição como a "
    "resposta de Deus à morte de Jesus. Esse acontecimento é central para "
    "o testemunho apostólico."
)

CTX_SALMO = (
    "Pedro utiliza as Escrituras para explicar a ressurreição de Jesus. "
    "A confiança de Davi em Deus fornece a base para o argumento "
    "desenvolvido nos versículos seguintes."
)

CTX_CITACAO = (
    "A citação do Salmo 16 continua descrevendo a confiança do salmista. "
    "Pedro utiliza essas palavras no desenvolvimento de seu argumento "
    "sobre a ressurreição."
)

CTX_CORRUPCAO = (
    "A citação apresenta uma esperança que ultrapassa a morte. Nos "
    "versículos seguintes, Pedro explica por que essas palavras não "
    "podem ser entendidas como uma referência definitiva à experiência "
    "pessoal de Davi."
)

CTX_CAMINHOS = (
    "Pedro conclui a citação do Salmo 16, que sustenta seu argumento "
    "sobre a esperança e a ressurreição. A passagem prepara a comparação "
    "entre Davi e Jesus."
)

CTX_DAVI = (
    "Pedro passa da citação do salmo à sua interpretação. A morte e o "
    "sepultamento de Davi ajudam a estabelecer a distinção entre o rei "
    "e aquele cuja ressurreição estava sendo anunciada."
)

CTX_PROMESSA = (
    "Pedro explica que Davi não escreveu apenas sobre sua própria "
    "experiência, mas também anunciou algo relacionado à promessa divina "
    "de um descendente que reinaria."
)

CTX_PROFECIA = (
    "A promessa feita a Davi e as palavras do Salmo 16 são relacionadas "
    "por Pedro à ressurreição de Jesus. A interpretação prepara a "
    "declaração apostólica de que Deus realmente o ressuscitou."
)

CTX_TESTEMUNHO = (
    "Depois de interpretar as palavras de Davi, Pedro apresenta a "
    "ressurreição como um acontecimento testemunhado pelos apóstolos, "
    "não apenas como uma interpretação das Escrituras."
)

CTX_ESPIRITO = (
    "Pedro conecta a ressurreição e a exaltação de Jesus ao derramamento "
    "do Espírito. O acontecimento presenciado pela multidão confirma "
    "a mensagem que ele está anunciando."
)

APLIC_JOEL = (
    "Leve a sério as advertências das Escrituras e reconheça que a história "
    "está sob a autoridade de Deus. A esperança cristã não deve ser "
    "conduzida pelo medo, mas pela confiança no Senhor."
)

APLIC_SALVACAO = (
    "Busque a Deus com fé e reconheça que a salvação depende de sua graça, "
    "não de mérito humano."
)

APLIC_JESUS = (
    "Considere o testemunho das obras de Jesus e reconheça que sua "
    "mensagem e seu ministério devem ocupar o centro da fé cristã."
)

APLIC_MORTE = (
    "Reconheça a soberania de Deus sem usar essa verdade para justificar "
    "o pecado ou transferir culpa coletiva a um povo inteiro."
)

APLIC_RESURREICAO = (
    "Fundamente sua esperança na ressurreição de Cristo e reconheça que "
    "a morte não teve a palavra final sobre ele."
)

APLIC_CONFIANCA = (
    "Cultive uma confiança constante em Deus, inclusive nos momentos "
    "de insegurança e sofrimento."
)

APLIC_ESPERANCA = (
    "Permita que a esperança em Deus sustente sua vida e não dependa "
    "apenas das circunstâncias momentâneas."
)

APLIC_ESCRITURAS = (
    "Encontre na ressurreição de Jesus uma esperança que ultrapassa "
    "o poder da morte, mantendo atenção ao sentido das Escrituras."
)

APLIC_CAMINHOS = (
    "Procure orientar suas escolhas pelos caminhos de Deus e encontre "
    "nele a fonte de uma alegria que não depende apenas das circunstâncias."
)

APLIC_HISTORIA = (
    "Examine os argumentos das Escrituras com atenção e considere como "
    "os acontecimentos históricos contribuem para compreender a mensagem bíblica."
)

APLIC_PROMESSAS = (
    "Reconheça a fidelidade de Deus às suas promessas e compreenda a "
    "importância da esperança messiânica na mensagem bíblica."
)

APLIC_FE = (
    "Reconheça a ressurreição como elemento central da fé cristã e "
    "fundamento da esperança em Cristo."
)

APLIC_TESTEMUNHO = (
    "Valorize o testemunho apostólico sobre a ressurreição e permita "
    "que essa verdade fortaleça sua fé e seu testemunho cristão."
)

APLIC_ESPIRITO = (
    "Reconheça a autoridade de Cristo e valorize a atuação do Espírito "
    "Santo na vida e no testemunho da comunidade cristã."
)

# Cada registro contém somente os quatro campos aprovados.
ALTERACOES = {
    "43-1-19": {
        "explicacao": (
            "A profecia de Joel anuncia sinais cósmicos, como o escurecimento "
            "do sol e a transformação da lua em sangue, antes da chegada "
            "do grande dia do Senhor."
        ),
        "contexto": CTX_JOEL,
        "aplicacao": APLIC_JOEL,
        "conceitos": "Sinais cósmicos e o dia do Senhor.",
    },
    "43-1-20": {
        "explicacao": (
            "A profecia declara que todo aquele que invocar o nome do Senhor "
            "será salvo. A salvação é apresentada como uma promessa de Deus "
            "acessível a todos os que o invocam."
        ),
        "contexto": CTX_SALVACAO,
        "aplicacao": APLIC_SALVACAO,
        "conceitos": "Invocar o nome do Senhor e receber salvação.",
    },
    "43-1-21": {
        "explicacao": (
            "Pedro apresenta Jesus de Nazaré como alguém aprovado por Deus "
            "por meio de milagres, prodígios e sinais realizados por "
            "intermédio dele diante do povo."
        ),
        "contexto": CTX_JESUS,
        "aplicacao": APLIC_JESUS,
        "conceitos": "Jesus de Nazaré e os sinais realizados por Deus.",
    },
    "43-1-22": {
        "explicacao": (
            "Jesus foi entregue conforme o propósito e a presciência de Deus, "
            "mas Pedro também responsabiliza os agentes humanos que "
            "participaram de sua prisão e crucificação."
        ),
        "contexto": CTX_MORTE,
        "aplicacao": APLIC_MORTE,
        "conceitos": "Propósito divino e responsabilidade humana.",
    },
    "43-1-23": {
        "explicacao": (
            "Deus ressuscitou Jesus, libertando-o do poder da morte. A morte "
            "não poderia mantê-lo preso, pois a ressurreição fazia parte "
            "da ação salvadora de Deus."
        ),
        "contexto": CTX_RESURREICAO,
        "aplicacao": APLIC_RESURREICAO,
        "conceitos": "Ressurreição e vitória de Jesus sobre a morte.",
    },
    "43-1-24": {
        "explicacao": (
            "Pedro inicia a citação do Salmo 16, no qual Davi expressa sua "
            "confiança contínua na presença e no auxílio do Senhor."
        ),
        "contexto": CTX_SALMO,
        "aplicacao": APLIC_CONFIANCA,
        "conceitos": "Confiança na presença e no cuidado de Deus.",
    },
    "43-1-25": {
        "explicacao": (
            "A confiança expressa no salmo produz alegria no coração e "
            "esperança. Mesmo diante da fragilidade humana, o salmista "
            "demonstra segurança no cuidado de Deus."
        ),
        "contexto": CTX_CITACAO,
        "aplicacao": APLIC_ESPERANCA,
        "conceitos": "Alegria, esperança e confiança em Deus.",
    },
    "43-1-26": {
        "explicacao": (
            "O salmo declara que Deus não abandonará seu Santo ao mundo dos "
            "mortos nem permitirá que ele veja a corrupção. Pedro relaciona "
            "essa declaração à ressurreição de Cristo."
        ),
        "contexto": CTX_CORRUPCAO,
        "aplicacao": APLIC_ESCRITURAS,
        "conceitos": "O Santo de Deus, o mundo dos mortos e a corrupção.",
    },
    "43-1-27": {
        "explicacao": (
            "O salmo descreve Deus revelando os caminhos da vida e "
            "proporcionando alegria em sua presença. A imagem expressa "
            "a confiança na vida que procede do Senhor."
        ),
        "contexto": CTX_CAMINHOS,
        "aplicacao": APLIC_CAMINHOS,
        "conceitos": "Caminhos da vida e alegria na presença de Deus.",
    },
    "43-1-28": {
        "explicacao": (
            "Pedro recorda que Davi morreu, foi sepultado e possuía uma "
            "sepultura conhecida entre o povo. Esses fatos demonstram que "
            "as palavras do salmo apontavam para algo além da experiência "
            "final do próprio Davi."
        ),
        "contexto": CTX_DAVI,
        "aplicacao": APLIC_HISTORIA,
        "conceitos": "Morte, sepultamento e testemunho histórico sobre Davi.",
    },
    "43-1-29": {
        "explicacao": (
            "Davi era profeta e conhecia a promessa de Deus, confirmada por "
            "juramento, de que um de seus descendentes ocuparia o trono. "
            "Pedro relaciona essa promessa à esperança messiânica."
        ),
        "contexto": CTX_PROMESSA,
        "aplicacao": APLIC_PROMESSAS,
        "conceitos": "Davi como profeta e a promessa do descendente real.",
    },
    "43-1-30": {
        "explicacao": (
            "Pedro interpreta a profecia de Davi como uma antecipação da "
            "ressurreição de Cristo: ele não seria abandonado ao mundo dos "
            "mortos, nem seu corpo sofreria corrupção."
        ),
        "contexto": CTX_PROFECIA,
        "aplicacao": APLIC_FE,
        "conceitos": "Profecia messiânica e ressurreição de Cristo.",
    },
    "43-1-31": {
        "explicacao": (
            "Pedro declara que Deus ressuscitou Jesus e afirma que os "
            "apóstolos são testemunhas desse acontecimento."
        ),
        "contexto": CTX_TESTEMUNHO,
        "aplicacao": APLIC_TESTEMUNHO,
        "conceitos": "Ressurreição de Jesus e testemunho apostólico.",
    },
    "43-1-32": {
        "explicacao": (
            "Exaltado à direita de Deus, Jesus recebeu do Pai a promessa "
            "do Espírito Santo e derramou o Espírito sobre seus seguidores. "
            "O que a multidão vê e ouve é apresentado por Pedro como evidência "
            "dessa ação."
        ),
        "contexto": CTX_ESPIRITO,
        "aplicacao": APLIC_ESPIRITO,
        "conceitos": "Exaltação de Cristo e derramamento do Espírito Santo.",
    },
}

REFERENCIAS = {
    f"43-1-{i}": f"Atos 2:{i + 1}"
    for i in range(19, 33)
}

def sha256(conteudo):
    return hashlib.sha256(conteudo).hexdigest()

def localizar_registro(texto, chave):
    padrao = re.compile(
        r"""(?m)^[ \t]*(['"])""" + re.escape(chave) + r"""\1[ \t]*:[ \t]*\{"""
    )
    encontrados = list(padrao.finditer(texto))

    if len(encontrados) != 1:
        raise ValueError(
            f"{chave}: esperada 1 ocorrência, encontradas {len(encontrados)}"
        )

    inicio = texto.find("{", encontrados[0].start())
    profundidade = 0
    estado = None
    escape = False
    i = inicio

    while i < len(texto):
        c = texto[i]
        prox = texto[i + 1] if i + 1 < len(texto) else ""

        if estado in ("'", '"', "`"):
            if escape:
                escape = False
            elif c == "\\":
                escape = True
            elif c == estado:
                estado = None
        elif estado == "linha":
            if c == "\n":
                estado = None
        elif estado == "bloco":
            if c == "*" and prox == "/":
                estado = None
                i += 1
        else:
            if c in ("'", '"', "`"):
                estado = c
            elif c == "/" and prox == "/":
                estado = "linha"
                i += 1
            elif c == "/" and prox == "*":
                estado = "bloco"
                i += 1
            elif c == "{":
                profundidade += 1
            elif c == "}":
                profundidade -= 1
                if profundidade == 0:
                    return inicio, i + 1

        i += 1

    raise ValueError(f"{chave}: objeto não foi fechado corretamente")

def localizar_campo(texto, inicio, fim, campo):
    trecho = texto[inicio:fim]
    padrao = re.compile(
        r"(?m)^[ \t]*" + re.escape(campo) + r"[ \t]*:[ \t]*"
    )
    encontrados = list(padrao.finditer(trecho))

    if len(encontrados) != 1:
        raise ValueError(
            f"Campo {campo}: esperada 1 ocorrência, encontradas {len(encontrados)}"
        )

    pos = inicio + encontrados[0].end()
    aspas = texto[pos]

    if aspas not in ("'", '"'):
        raise ValueError(f"Campo {campo}: valor não é string literal")

    fim_string = pos + 1
    escape = False

    while fim_string < fim:
        c = texto[fim_string]

        if escape:
            escape = False
        elif c == "\\":
            escape = True
        elif c == aspas:
            break

        fim_string += 1

    if fim_string >= fim:
        raise ValueError(f"Campo {campo}: string não terminada")

    valor = ast.literal_eval(texto[pos:fim_string + 1])
    return pos, fim_string + 1, valor

def validar_biblia():
    dados = json.loads(BIBLIA.read_text(encoding="utf-8"))
    versos = dados["chapters"][1]

    for chave, referencia in REFERENCIAS.items():
        indice = int(chave.split("-")[-1])
        if indice >= len(versos):
            raise ValueError(f"{chave}: índice bíblico inexistente")

        if referencia != f"Atos 2:{indice + 1}":
            raise ValueError(f"{chave}: referência inesperada")

def validar_registros(texto):
    for chave, campos in ALTERACOES.items():
        inicio, fim = localizar_registro(texto, chave)
        trecho = texto[inicio:fim]

        _, _, ref = localizar_campo(texto, inicio, fim, "ref")
        if ref != REFERENCIAS[chave]:
            raise ValueError(
                f"{chave}: referência encontrada {ref!r}; "
                f"esperada {REFERENCIAS[chave]!r}"
            )

        for campo, esperado in campos.items():
            _, _, encontrado = localizar_campo(
                texto, inicio, fim, campo
            )
            if encontrado != esperado:
                raise ValueError(f"{chave}: validação falhou em {campo}")

    return True

def main():
    if not ORIGINAL.is_file():
        raise FileNotFoundError(ORIGINAL)

    if not BIBLIA.is_file():
        raise FileNotFoundError(BIBLIA)

    if CANDIDATO.exists():
        raise FileExistsError(
            f"O candidato já existe. Não será sobrescrito: {CANDIDATO}"
        )

    if shutil.which("node") is None:
        raise RuntimeError("Node.js não encontrado. Nenhum arquivo foi criado.")

    validar_biblia()

    original = ORIGINAL.read_text(encoding="utf-8")
    hash_original = sha256(original.encode("utf-8"))

    # Conferência inicial das chaves, referências e campos.
    for chave in ALTERACOES:
        inicio, fim = localizar_registro(original, chave)
        _, _, ref = localizar_campo(original, inicio, fim, "ref")

        if ref != REFERENCIAS[chave]:
            raise ValueError(
                f"{chave}: referência original inesperada: {ref!r}"
            )

        for campo in ALTERACOES[chave]:
            localizar_campo(original, inicio, fim, campo)

    # Preparar todas as substituições sem tocar no original.
    substituicoes = []

    for chave, campos in ALTERACOES.items():
        inicio, fim = localizar_registro(original, chave)

        for campo, novo_valor in campos.items():
            pos_inicio, pos_fim, _ = localizar_campo(
                original, inicio, fim, campo
            )
            novo_literal = json.dumps(
                novo_valor, ensure_ascii=False
            )
            substituicoes.append(
                (pos_inicio, pos_fim, novo_literal, chave, campo)
            )

    if len(substituicoes) != 56:
        raise ValueError(
            f"Esperadas 56 substituições; encontradas {len(substituicoes)}"
        )

    candidato = original

    # Substituir do fim para o início para preservar as posições.
    for inicio, fim, novo, chave, campo in sorted(
        substituicoes, reverse=True
    ):
        candidato = candidato[:inicio] + novo + candidato[fim:]

    validar_registros(candidato)

    # Criar backup único, sem sobrescrever backups existentes.
    horario = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup = Path(
        f"www/data/verseCommentaryExtra.js.backup_atos2_20-33_{horario}"
    )
    sufixo = 1

    while backup.exists():
        backup = Path(
            f"www/data/verseCommentaryExtra.js.backup_atos2_20-33_"
            f"{horario}_{sufixo}"
        )
        sufixo += 1

    shutil.copy2(ORIGINAL, backup)

    # Criar somente o arquivo candidato.
    CANDIDATO.write_text(candidato, encoding="utf-8")

    # Validar sintaxe JavaScript.
    resultado = subprocess.run(
        ["node", "--check", str(CANDIDATO)],
        capture_output=True,
        text=True
    )

    if resultado.returncode != 0:
        CANDIDATO.unlink(missing_ok=True)
        raise RuntimeError(
            "Falha na sintaxe. Candidato removido.\n"
            + resultado.stderr
        )

    # Validar novamente o candidato gravado.
    gravado = CANDIDATO.read_text(encoding="utf-8")
    validar_registros(gravado)

    # Garantir que o original permaneceu byte a byte inalterado.
    hash_final = sha256(ORIGINAL.read_bytes())

    if hash_final != hash_original:
        raise RuntimeError(
            "ALERTA: o hash do original mudou durante a operação."
        )

    print("\n========== RESULTADO ==========")
    print("Backup criado:", backup)
    print("Candidato criado:", CANDIDATO)
    print("Registros corrigidos:", len(ALTERACOES))
    print("Campos alterados:", len(substituicoes))
    print("Referências preservadas: 14/14")
    print("Campos validados: 56/56")
    print("Sintaxe JavaScript: OK")
    print("Hash original preservado: SIM")
    print("Original substituído: NÃO")
    print("\nSHA256 original:", hash_original)
    print("SHA256 candidato:", sha256(gravado.encode("utf-8")))
    print("\nNenhuma alteração foi aplicada ao arquivo original.")

if __name__ == "__main__":
    main()
