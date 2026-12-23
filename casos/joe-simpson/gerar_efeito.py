# Gera UM efeito sonoro na ElevenLabs (sound-generation). Uso: python gerar_efeito.py <arquivo_da_chave> <nome> <duracao_s> "<descrição em inglês>"
# Não sobrescreve: se o arquivo já existe, para (cada efeito é gerado uma vez).
import sys, os, json, urllib.request
import sys; sys.path.insert(0, r"C:\Users\felip\OpenBot\Shared\elevenlabs"); from eleven import pedir  # portão do Orçamento
pass  # (chave agora fica com o portão; leitura de chave removida)
nome, dur, texto = sys.argv[2], float(sys.argv[3]), sys.argv[4]
saida = os.path.join('sons', nome + '.mp3')
if os.path.exists(saida): sys.exit(f'já existe: {saida}')

open(saida, 'wb').write(pedir('/v1/sound-generation?output_format=mp3_44100_192', {'text': texto, 'duration_seconds': dur, 'prompt_influence': 0.5}, quem='Ainda Vivo', video='joe-simpson-efeitos', timeout=180))
with open(os.path.join('sons', 'efeitos.txt'), 'a', encoding='utf8') as f: f.write(f'{nome}\t{dur}\t{texto}\n')
print('ok', saida)
