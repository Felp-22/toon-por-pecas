"""Monta e confere pedido.json (não gera voz). Uma geração só, 1 para 1 com o roteiro."""
import json
T = 'Sabia que, se você vê o seu namorado de risadinha em risadinha no telefone, o mais recomendado é perguntar do que ele está rindo e não pegar uma frigideira de ferro fundido de trinta e dois centímetros, três vírgula seis quilos, revestimento de cerâmica com titânio, fundo de tripla camada, rebites de aço cirúrgico, cabo de madeira de carvalho e recém-saída do fogão a trezentos graus e arrebentar o telefone dele com uma frigideirada? Porque, senão, você fica sem namorado. Manda pra sua amiga pra ela não fazer isso.'
json.dump({'text': T, 'model_id': 'eleven_v4', 'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.2, 'use_speaker_boost': True, 'speed': 1.15}}, open('pedido.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(T), 'letras'); assert len(T) <= 519
