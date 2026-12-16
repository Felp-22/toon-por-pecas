import json,pathlib
d=json.load(open('dados.json',encoding='utf8'))
for i,(obj,act,cam,txt) in enumerate(d['rows'],1):
 a,b=[v/60 for v in d['cuts'][i-1:i+1]]
 dur=round(b-a,6)
 foco=obj.split(',')[0]
 h='fora do campo' if cam.startswith(('Detalhe','Rosto')) else 'na metade superior'
 pos=['abre em '+obj,'mantém '+foco+' no eixo','sustenta a leitura de '+foco,'fecha em '+foco] if i!=56 else ['janela à esquerda','recua do rosto','abre até o avental','escurece o quarto']
 data=dict(take=i,referencia=dict(inicio=round(a,6),fim=round(b,6)),duracao=dur,camera=[dict(t=round(dur*k/3,6),descricao=f'{cam}, horizonte {h}, {s}') for k,s in enumerate(pos)],acoes=[dict(de=0,ate=dur,quem=act.split(' ')[0] if act.split(' ')[0] not in ['A','O','Os','As'] else foco,verbo=act,objeto=obj,muda_no_mundo=act)],sistemas=[dict(nome=foco,regra={9:'Fruta sobre tábua, fatia solta após o corte',10:'Cabo descreve elipse ao redor do eixo preso à tampa',3:'Cada convidado sentado diante da própria taça',5:'Os lugares da mesa permanecem depois que as pessoas saem',4:'Os bacilos nascem sobre o sorvete'}.get(i,'Acessórios acompanham o suporte em coordenadas locais'))],elementos=['novo: '+e for e in obj.split(', ')],texto=txt,palavras=[],grade_referencia=f'referencia/grades/t{i:02}.jpg')
 pathlib.Path(f'fichas/t{i:02}.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')