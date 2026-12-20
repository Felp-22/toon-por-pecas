"""Gera cada efeito sonoro e a música na ElevenLabs (sound-generation), um arquivo por efeito.
Uso: python gerar_sons.py <arquivo_da_chave>   -> saida/audio/sons/<nome>.mp3 (pula os que já existem)."""
import json, sys, pathlib, urllib.request

CASO = pathlib.Path(__file__).resolve().parent.parent
SONS = {
    'chicote': ('quick cartoon whoosh swish transition, short airy swipe', 0.6),
    'chicote_forte': ('strong fast cartoon whoosh, big swipe transition', 0.8),
    'moedas': ('gold coins clinking and jingling inside a clay pot being lowered, cartoon', 1.2),
    'brilho': ('magical sparkle twinkle shimmer, short cartoon glint', 1.0),
    'pazada': ('shovel digging into soft dirt and tossing it, single scoop, cartoon foley', 0.9),
    'pazadas_rapidas': ('fast repeated shovel digging into dirt, frantic scooping, dirt flying', 2.5),
    'bode_bravo': ('angry goat bleating loudly, single bleat', 1.0),
    'boing': ('short cartoon boing spring sound, comedic', 0.6),
    'pop': ('cartoon pop sound, bubble pop, short', 0.4),
    'madeira_rangendo': ('old wooden fence creaking under weight', 1.0),
    'terra_caindo': ('dirt and pebbles falling and trickling down', 1.2),
    'cadeira_arrastando': ('wooden chair dragged on dirt ground then set down', 1.2),
    'petiscos': ('crunchy snack munching, someone eating nuts from a bowl', 1.4),
    'passos_correndo': ('running footsteps on stone street, fast sandals', 1.5),
    'brilho_magico': ('short magical chime shimmer, dusk falling, soft fairy dust', 1.0),
    'papel': ('paper map flapping and fluttering in air', 0.6),
    'plim_lupa': ('bright cartoon ping, magnifying glass glint', 0.5),
    'tapete_batendo': ('rolled carpet thumping into arms, soft fabric thud', 0.6),
    'tapete_desenrolando': ('carpet rug unrolling on the ground, fabric flap', 1.0),
    'estalo_costas': ('cartoon back cracking crunch, bones popping', 0.8),
    'grilos': ('night crickets chirping, calm desert night ambience', 3.0),
    'ding': ('bright single ding bell, idea moment, cartoon', 0.8),
    'clanc': ('metal shovel hitting a clay pot full of gold, loud clunk clang', 0.8),
    'sopro_sombrio': ('dark eerie whoosh breath, sinister shadow appearing, low', 1.5),
    'chaves': ('bunch of keys jingling', 1.0),
    'plins': ('several magical sparkle pings in a row, items appearing', 1.5),
    'pop_forte': ('big punchy cartoon pop with sparkle, number appearing', 0.6),
    'galo_passaros': ('rooster crowing far away and morning birds chirping', 2.5),
    'passaro': ('single small bird chirping, morning', 1.0),
    'bracos_muro': ('arms leaning on a mud brick wall, soft dusty thump', 0.5),
    'musica': ('cheerful middle eastern folk loop, plucked oud and soft accordion, light hand percussion, playful storytelling background music, no vocals', 30.0),
}

def main():
    chave = pathlib.Path(sys.argv[1]).read_text().strip()
    pasta = CASO / 'saida' / 'audio' / 'sons'; pasta.mkdir(parents=True, exist_ok=True)
    for nome, (texto, dur) in SONS.items():
        arq = pasta / f'{nome}.mp3'
        if arq.exists(): continue
        corpo = {'text': texto, 'duration_seconds': max(0.5, dur), 'prompt_influence': 0.5}
        if nome == 'musica': corpo['loop'] = True
        req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192', data=json.dumps(corpo).encode(),
                                     headers={'xi-api-key': chave, 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=300) as r: arq.write_bytes(r.read())
            print('ok', nome)
        except urllib.error.HTTPError as e:
            print('falhou', nome, e.code, e.read()[:200])

main()
