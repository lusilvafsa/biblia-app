import re
import difflib
import subprocess
from pathlib import Path

arquivo = Path("www/data/verseCommentaryExtra.js")
candidato = Path("www/data/.verseCommentaryExtra.atos2.candidate.mjs")

explicacoes = [
"Quando chega o dia de Pentecostes, os discípulos estão reunidos no mesmo lugar.",
"Um som poderoso vindo do céu enche a casa onde o grupo está reunido.",
"Eles veem algo semelhante a chamas, que se separam e repousam sobre cada pessoa.",
"O Espírito capacita todos os presentes a falar em outras línguas.",
"Jerusalém recebe visitantes judeus piedosos que vieram de diversas regiões.",
"O som atrai uma multidão, admirada porque cada pessoa ouve os discípulos em sua própria língua.",
"Os ouvintes se perguntam como galileus podem falar as línguas que aprenderam desde a infância.",
"As pessoas reconhecem que os que falam são galileus e ficam admiradas com a diversidade de idiomas.",
"A lista menciona visitantes de regiões a leste da Judeia e de diferentes partes da Ásia Menor.",
"A relação continua com visitantes da África e de Roma, incluindo judeus e convertidos ao judaísmo.",
"Pessoas de Creta e da Arábia também ouvem os discípulos anunciar as grandezas de Deus em suas próprias línguas.",
"A multidão fica admirada e pergunta o que aquele acontecimento significa.",
"Alguns ouvintes zombam dos discípulos e afirmam que estão embriagados.",
"Pedro se levanta com os demais apóstolos e se dirige aos moradores e visitantes judeus que estão em Jerusalém.",
"Pedro rejeita a acusação de embriaguez, observando que ainda é cedo.",
"Pedro explica o acontecimento fazendo referência ao profeta Joel.",
"A profecia de Joel descreve Deus derramando seu Espírito sobre pessoas de todas as idades e de ambos os sexos, que profetizarão e terão visões e sonhos.",
"A profecia estende o dom do Espírito a servos e servas, que também falarão da parte de Deus.",
"As palavras de Joel mencionam sinais no céu e na terra antes do dia do Senhor.",
"A profecia anuncia que todo aquele que invocar o nome do Senhor será salvo.",
"Pedro aponta para Jesus de Nazaré, cujos sinais públicos foram obras realizadas por Deus por meio dele.",
"Pedro fala da entrega e da morte de Jesus dentro do propósito de Deus, sem deixar de mencionar a responsabilidade dos agentes humanos.",
"Deus ressuscita Jesus dentre os mortos, pois a morte não poderia mantê-lo preso.",
"Pedro começa a citar as palavras de Davi sobre a presença e o cuidado sustentador do Senhor.",
"A citação descreve alegria e esperança mesmo diante da morte.",
"O salmo expressa a confiança de que Deus não abandonará o fiel ao mundo dos mortos nem permitirá que seu corpo sofra decomposição.",
"A oração citada demonstra confiança de que Deus revelará o caminho da vida e a alegria duradoura em sua presença.",
"Pedro observa que Davi morreu, foi sepultado e teve seu túmulo conhecido entre o povo.",
"Como profeta, Davi podia falar sobre um descendente que ocuparia o trono real prometido.",
"Pedro interpreta o salmo como uma antecipação da ressurreição do Messias.",
"Pedro declara que Deus ressuscitou Jesus e que os apóstolos são testemunhas desse acontecimento.",
"Exaltado por Deus, Jesus recebeu do Pai o Espírito prometido e derramou aquilo que a multidão vê e ouve.",
"As próprias palavras de Davi mostram que ele não estava falando de sua própria subida ao céu.",
"A citação apresenta o Senhor convidando o Senhor de Davi a sentar-se à sua direita.",
"O salmo descreve a submissão dos inimigos do Messias ao seu governo.",
"Pedro conclui que Israel deve reconhecer Jesus, a quem o povo crucificou, como Senhor e Messias, por ação de Deus.",
"As palavras de Pedro comovem os ouvintes, que perguntam aos apóstolos o que devem fazer.",
"Pedro os chama ao arrependimento e ao batismo em nome de Jesus, prometendo perdão e o dom do Espírito Santo.",
"Pedro afirma que a promessa se estende aos seus ouvintes, aos seus descendentes e também aos que estão longe, a todos quantos Deus chamar.",
"Pedro continua exortando seus ouvintes a se afastarem dos caminhos corruptos daquela geração.",
"Os que recebem a mensagem de Pedro são batizados, e cerca de três mil pessoas se unem à comunidade naquele dia.",
"A nova comunidade persevera no ensino dos apóstolos, na comunhão, no partir do pão e nas orações.",
"O povo reage com reverência enquanto os apóstolos realizam muitos sinais e maravilhas.",
"Os que creem permanecem unidos e consideram seus bens recursos que podem ser compartilhados.",
"Eles vendem propriedades e bens conforme surgem as necessidades e repartem os recursos com aqueles que precisam.",
"Eles se reúnem regularmente no templo e compartilham refeições em suas casas com alegria e sinceridade.",
"A comunidade louva a Deus e conquista a simpatia de muitas pessoas; novos membros são acrescentados diariamente."
]

conceitos = [
"O dia de Pentecostes.",
"O som vindo do céu.",
"Manifestações semelhantes a chamas.",
"O Espírito capacita a falar.",
"Peregrinos em Jerusalém.",
"A multidão ouve em suas próprias línguas.",
"Os galileus que falam.",
"Línguas compreendidas pelos visitantes.",
"Visitantes da Ásia Menor.",
"Visitantes da África e de Roma.",
"Creta, Arábia e as grandezas de Deus.",
"Perguntas sobre o acontecimento.",
"Zombaria contra os discípulos.",
"Pedro se dirige à multidão.",
"O horário do acontecimento.",
"A profecia de Joel.",
"O Espírito derramado sobre todas as gerações.",
"A profecia entre servos e servas.",
"Sinais antes do dia do Senhor.",
"Invocar o Senhor para receber salvação.",
"Os sinais e o ministério público de Jesus.",
"O propósito de Deus e a responsabilidade humana.",
"Jesus ressuscitado dentre os mortos.",
"As palavras de Davi sobre Deus.",
"Esperança e alegria no salmo.",
"O mundo dos mortos e a decomposição.",
"O caminho da vida.",
"A morte e o túmulo de Davi.",
"O descendente prometido de Davi.",
"O salmo e a ressurreição do Messias.",
"O testemunho dos apóstolos.",
"Jesus exaltado e o Espírito concedido.",
"As palavras de Davi se referem a outro Senhor.",
"O Senhor à direita de Deus.",
"O governo do Messias sobre seus inimigos.",
"Jesus reconhecido como Senhor e Messias.",
"A multidão pergunta o que deve fazer.",
"Arrependimento, batismo, perdão e o Espírito.",
"A promessa para os que estão perto e longe.",
"A exortação de Pedro.",
"O batismo e a nova comunidade.",
"O ensino dos apóstolos e a comunhão.",
"Reverência e sinais.",
"A vida compartilhada entre os cristãos.",
"A distribuição conforme as necessidades.",
"O culto e as refeições compartilhadas.",
"Adoração, favor e crescimento."
]

contextos = {
    range(0, 11):
        "A narrativa de Pentecostes começa com o Espírito capacitando os discípulos reunidos a falar em línguas compreendidas pelos visitantes de muitas regiões.",
    range(11, 20):
        "Pedro se dirige à multidão e interpreta o acontecimento à luz da profecia de Joel sobre o derramamento do Espírito e o dia da salvação do Senhor.",
    range(20, 31):
        "Pedro anuncia o ministério público, a morte e a ressurreição de Jesus, interpretando esses acontecimentos à luz das palavras de Davi nos Salmos.",
    range(31, 36):
        "Pedro reúne os temas da ressurreição, da exaltação de Jesus, do dom do Espírito e da linguagem real presente nos Salmos.",
    range(36, 40):
        "Os ouvintes perguntam como devem responder; Pedro os chama ao arrependimento, ao batismo e ao recebimento do Espírito.",
    range(40, 44):
        "Aqueles que recebem a mensagem passam a formar uma comunidade marcada pelo ensino, pela comunhão, pela adoração e pelo compartilhamento.",
    range(44, 47):
        "A vida da comunidade une a adoração no templo, as refeições nas casas, a generosidade e o crescimento contínuo."
}

aplicacoes = {
    range(0, 11):
        "O Espírito capacita a comunicação entre línguas e culturas. Trate pessoas de diferentes origens com dignidade e esteja disposto a ouvir e compreender suas diferenças.",
    range(11, 20):
        "Interprete as experiências à luz das Escrituras com responsabilidade e reconheça que a promessa de Deus se estende amplamente a todos os que ele chama.",
    range(20, 31):
        "Reconheça tanto o propósito de Deus quanto a responsabilidade humana. Este texto não justifica atribuir culpa coletiva ao povo judeu.",
    range(31, 36):
        "Permita que a ressurreição e a exaltação de Jesus orientem sua fé, sua esperança e seu testemunho.",
    range(36, 40):
        "Responda à mensagem com arrependimento e viva de maneira coerente com a ação do Espírito e com a comunhão da comunidade cristã.",
    range(40, 44):
        "Cultive o aprendizado compartilhado, a oração, a comunhão e o cuidado concreto com as necessidades das pessoas.",
    range(44, 47):
        "Una a adoração à hospitalidade, à generosidade e à alegria de viver em comunhão."
}

def valor_por_grupo(indice, grupos):
    for faixa, valor in grupos.items():
        if indice in faixa:
            return valor
    raise ValueError(f"Não há tradução de grupo para o índice {indice}")

if not arquivo.exists():
    raise SystemExit("ERRO: arquivo original não encontrado.")

original = arquivo.read_bytes()
texto = original.decode("utf-8")

padrao = re.compile(r"(?m)^\s*'(43-1-(\d+))'\s*:\s*\{")
registros = list(padrao.finditer(texto))

if len(registros) != 47:
    raise SystemExit(f"ERRO: esperados 47 registros; encontrados {len(registros)}.")

indices = {int(m.group(2)) for m in registros}
if indices != set(range(47)):
    raise SystemExit("ERRO: os índices encontrados não correspondem a 0–46.")

campos_traduzidos = {
    "explicacao": explicacoes,
    "contexto": None,
    "aplicacao": None,
    "conceitos": conceitos
}

for m in reversed(registros):
    indice = int(m.group(2))
    inicio = m.end()
    proxima = re.search(
        r"(?m)^\s*'\d+-\d+-\d+'\s*:\s*\{",
        texto[inicio:]
    )
    fim = inicio + proxima.start() if proxima else len(texto)
    bloco = texto[inicio:fim]

    substituicoes = {
        "explicacao": explicacoes[indice],
        "contexto": valor_por_grupo(indice, contextos),
        "aplicacao": valor_por_grupo(indice, aplicacoes),
        "conceitos": conceitos[indice]
    }

    for campo, novo_valor in substituicoes.items():
        padrao_campo = re.compile(
            r"(?m)^(\s*" + campo + r":\s*)'((?:\\.|[^'\\])*)'"
        )
        encontrados = list(padrao_campo.finditer(bloco))

        if len(encontrados) != 1:
            raise SystemExit(
                f"ERRO: campo {campo} ausente ou duplicado em 43-1-{indice}."
            )

        encontrado = encontrados[0]
        valor_atual = encontrado.group(2)

        if valor_atual == novo_valor:
            raise SystemExit(
                f"ERRO: tradução já aplicada em 43-1-{indice}, campo {campo}."
            )

        valor_seguro = novo_valor.replace("\\", "\\\\").replace("'", "\\'")
        bloco = (
            bloco[:encontrado.start(2)]
            + valor_seguro
            + bloco[encontrado.end(2):]
        )

    texto = texto[:inicio] + bloco + texto[fim:]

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
    raise SystemExit("ERRO: candidato inválido. Original preservado.")

candidato.write_text(texto, encoding="utf-8")

print("=== SIMULAÇÃO DE ATOS 2 CONCLUÍDA ===")
print("Registros verificados:", len(registros))
print("Explicações traduzidas:", len(explicacoes))
print("Contextos traduzidos:", len(registros))
print("Aplicações traduzidas:", len(registros))
print("Conceitos traduzidos:", len(conceitos))
print("Total de campos preparados:", 188)
print("Sintaxe JavaScript: VÁLIDA")
print("Arquivo original: PRESERVADO")
print("Candidato:", candidato)

print("\n=== DIFERENÇAS PROPOSTAS ===")
for linha in difflib.unified_diff(
    original.decode("utf-8").splitlines(),
    texto.splitlines(),
    fromfile="original",
    tofile="candidato",
    lineterm=""
):
    print(linha)

print("\nNENHUMA ALTERAÇÃO FOI APLICADA AO ORIGINAL.")
