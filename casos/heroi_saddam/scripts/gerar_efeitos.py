# Efeitos do heroi_saddam: cada um gerado UMA vez na ElevenLabs (sound-generation). Não imprime a chave.
import json, urllib.request, urllib.error, os
base = r"C:\Users\felip\AppData\Roaming\OpenBot\agent-api-keys\.vault\agent-0637cfdb-cff0-4dd1-ab0b-7c10d47bbecd"
S = r"C:\Trabalho\producao-nullnuclear\trabalho\heroi_saddam\efeitos"; os.makedirs(S, exist_ok=True)
EF = {
 "roleta": ("mechanical roulette selector ticking, metallic clicks that slow down and stop, no music", 3.0),
 "whoosh_impacto": ("fast rising whoosh ending in a big cinematic impact hit", 1.2),
 "boom": ("deep cinematic boom with long low rumbling decay", 3),
 "canteiro_dia": ("outdoor construction site ambience in a hot desert, distant trowels tapping bricks, light wind, faint workers far away, no music, no speech", 20),
 "canteiro_tarde": ("evening construction site in the desert, quiet wind, crickets, low electrical hum of floodlights, no speech, no music", 12),
 "canteiro_manha": ("early morning in the desert near old ruins, soft wind and a few distant birds, very calm, no speech", 10),
 "passos_tabua": ("man walking slowly on a wooden scaffold plank, footsteps on wood, outdoors", 2.2),
 "prensa": ("heavy iron hand press stamping into a soft clay brick, one solid thud with metal clank", 1.2),
 "tijolo": ("a clay brick being placed on top of a wall with mortar, single soft thud and scrape", 1.0),
 "cha": ("small glass tea cups clinking on a metal tray and tea being poured, outdoors", 2.0),
 "risada": ("a man laughing quietly, muffled behind his hand, short suppressed chuckle", 1.4),
 "carro_chega": ("an old black sedan approaches on a dirt road, slows down, brakes and stops with engine idling", 3.0),
 "porta_carro": ("car door opening and closing firmly, outdoors at dusk", 1.2),
 "carro_sai": ("car engine revs and drives away on a dirt road, fading into the distance", 3.0),
 "drone": ("deep dark low drone, ominous sub bass ambience, cinematic, sad, no melody", 6),
 "deserto_antigo": ("ancient desert at sunset, warm soft wind over sand, very quiet, no birds, no speech", 5),
 "risco": ("scratching letters into wet clay with a wooden stick, close up, slow strokes", 2.2),
 "museu": ("quiet museum gallery room tone, faint air conditioning, distant footsteps echo", 3),
}
k = open(base + "\\ELEVENLABS_API_KEY_CONTA3", encoding="utf-8").read().strip()
for nome, (txt, dur) in EF.items():
    arq = f"{S}\\{nome}.mp3"
    if os.path.exists(arq): continue
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation",
        data=json.dumps({"text": txt, "duration_seconds": dur, "prompt_influence": 0.5}).encode(),
        headers={"xi-api-key": k, "Content-Type": "application/json"})
    try:
        open(arq, "wb").write(urllib.request.urlopen(req, timeout=180).read()); print("ok", nome, flush=True)
    except urllib.error.HTTPError as e:
        print("erro", nome, e.code, e.read()[:200].decode(errors="ignore"), flush=True)
