# Gera UM efeito sonoro na ElevenLabs (sound-generation). Uso: python gerar_efeito.py <arquivo_da_chave> <nome> <duracao_s> "<descrição em inglês>"
# Não sobrescreve: se o arquivo já existe, para (cada efeito é gerado uma vez).
import sys, os, json, urllib.request
chave = open(sys.argv[1], encoding='utf8').read().strip()
nome, dur, texto = sys.argv[2], float(sys.argv[3]), sys.argv[4]
saida = os.path.join('sons', nome + '.mp3')
if os.path.exists(saida): sys.exit(f'já existe: {saida}')
req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192',
    data=json.dumps({'text': texto, 'duration_seconds': dur, 'prompt_influence': 0.5}).encode(),
    headers={'xi-api-key': chave, 'Content-Type': 'application/json'})
open(saida, 'wb').write(urllib.request.urlopen(req, timeout=180).read())
with open(os.path.join('sons', 'efeitos.txt'), 'a', encoding='utf8') as f: f.write(f'{nome}\t{dur}\t{texto}\n')
print('ok', saida)
