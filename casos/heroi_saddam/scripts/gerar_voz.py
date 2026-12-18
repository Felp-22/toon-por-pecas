# heroi_saddam: gera a narração UMA vez (ElevenLabs eleven_v4, mesma voz do Stálin, com tempos por caractere). Não imprime a chave.
import json, base64, urllib.request, os, sys
base = r"C:\Users\felip\AppData\Roaming\OpenBot\agent-api-keys\.vault\agent-0637cfdb-cff0-4dd1-ab0b-7c10d47bbecd"
saida = r"C:\Trabalho\producao-nullnuclear\trabalho\heroi_saddam\audio"
os.makedirs(saida, exist_ok=True)
if os.path.exists(saida + r"\voz.mp3") and "--de-novo" not in sys.argv:
    print("voz já existe: não gero de novo"); sys.exit(0)
FRASES = [
 "Um ditador vai mandar na sua vida.", "Caiu o Saddam.", "E o nome dele vai nos tijolos que você carrega.",
 "Iraque, mil novecentos e oitenta e sete.", "Você é pedreiro na Babilônia.",
 "Os tijolos novos saem carimbados:", "Na era de Saddam Hussein, protetor do grande Iraque.",
 "O rei Nabucodonosor fazia igual.", "Saddam gostou da ideia.",
 "Você assenta tudo em cima da parede original.", "Os arqueólogos ficam horrorizados.", "Mas ninguém reclama.",
 "Insultar o presidente pode dar prisão perpétua.",
 "No chá, seu colega sussurra uma piada sobre o bigode dele.", "Você ri, baixinho.", "O capataz do partido vê.",
 "No fim do dia, chega um carro preto.", "Dois homens levam o seu colega.",
 "Sob Saddam, até duzentos e noventa mil iraquianos desapareceram.",
 "De manhã, o lugar dele no andaime está vazio.", "Você assenta o próximo tijolo. Com o nome dele para fora.",
 "Na Babilônia antiga, um pedreiro riscou o próprio nome no tijolo do rei.",
 "Está num museu até hoje.", "Você riscaria o seu?", "Você sobreviveria?"]
texto = "\n".join(FRASES)
k = open(base + "\\ELEVENLABS_API_KEY_CONTA3", encoding="utf-8").read().strip()
corpo = {"text": texto, "model_id": "eleven_v4", "language_code": "pt",
         "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "speed": 1.1}}
req = urllib.request.Request(
    "https://api.elevenlabs.io/v1/text-to-speech/acdKA5HckGxoxxvy40dA/with-timestamps?output_format=mp3_44100_128",
    data=json.dumps(corpo).encode(), headers={"xi-api-key": k, "Content-Type": "application/json"})
try:
    r = json.load(urllib.request.urlopen(req, timeout=300))
except urllib.error.HTTPError as e:
    print("erro", e.code, e.read()[:300].decode(errors="ignore")); sys.exit(1)
open(saida + r"\voz.mp3", "wb").write(base64.b64decode(r["audio_base64"]))
json.dump({"frases": FRASES, "texto": texto, "alinhamento": r.get("alignment")}, open(saida + r"\voz_tempos.json", "w", encoding="utf-8"), ensure_ascii=False)
print("ok", len(texto), "caracteres")

