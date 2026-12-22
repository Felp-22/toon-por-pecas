// O vídeo inteiro: cada plano entra no tempo da voz (audio/palavras_completa.json). quadro(q) -> canvas 1080x1920
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url'
import {tela,cl,lerp,prog,sai,mola,acabamento} from './base.mjs'
import {CENAS} from './planos2.mjs';import {p1,p2,p3,p6,p8,p9,p10,p11,p12} from './cena.mjs'
const AQUI=path.dirname(fileURLToPath(import.meta.url)),PAL=JSON.parse(fs.readFileSync(path.join(AQUI,'audio/palavras_completa.json'),'utf8'))
export const FPS=30,DUR=67,TOTAL=FPS*DUR
// tempo do filme -> tempo próprio do plano antigo, por pontos
const mapa=(...P)=>t=>{let i=0;while(i<P.length-2&&t>P[i+1][0])i++;const[a,b]=[P[i],P[i+1]];return b[1]+(t-b[0])*(b[1]-a[1])/(b[0]-a[0])}
const velho=(f,m)=>(x,t)=>f(x,m(t)),novo=(n,t0,M,off=0)=>(x,t)=>CENAS[n][1](x,t-t0+off,M)
const eu=t=>t
export const PLANOS=[
 ['apaga',0,velho(p1,eu)],['acesa',2.32,velho(p2,eu)],['espelho',3.2,velho(p3,t=>Math.min(t,5.6))],
 ['ano',5.64,novo('ano',5.64,{pronto:.82})],['rua',6.86,novo('rua',6.86)],['bancada',8.72,novo('bancada',8.72,{},.55)],
 ['relogio',10.42,velho(p6,mapa([10.42,9.5],[11.62,10.85],[12.68,11.95]))],
 ['borra',12.68,novo('borra',12.68)],['boca',13.94,novo('boca',13.94,{entra:.3,fecha:.64,puxa:.8,fora:1.12},.12)],
 ['tinta',15.38,velho(p8,mapa([15.38,13.62],[16.26,14.6]))],['traco',16.26,velho(p9,mapa([16.26,14.6],[17.16,15.32]))],
 ['chefe',17.16,velho(p10,mapa([17.16,15.32],[18.4,16.5],[19.46,17.48]))],
 ['depois',19.46,velho(p11,mapa([19.46,17.5],[20.7,18.02],[21.5,18.74]))],['palma',21.5,velho(p12,mapa([21.5,18.76],[22.82,20.05]))],
 ['dupla',22.82,novo('dupla',22.82,{dor:1.05})],['dentista',24.66,novo('dentista',24.66,{toca:.95,sai:2.62})],
 ['vazia',28.82,novo('vazia',28.82)],['atestado',31.06,novo('atestado',31.06,{bate:1.28})],
 ['laudo',33.1,novo('laudo',33.1,{clique:2.24})],['sala',37.06,novo('sala',37.06,{decide:.42})],['troca',38.24,novo('troca',38.24,{tira:.28,poe:.66},.06)],
 ['escada',40.62,novo('escada',40.62)],['portas',42.0,novo('portas',42.0,{bate:[.2,.46,.72],abre:.94})],
 ['caixao',43.62,novo('caixao',43.62,{perto:1.9,fresta:.7,abre:3.62})],['naoera',48.9,novo('atestado',48.9,{bate:-2,risca:.56,apaga:1.28})],
 ['tribunal',51.12,novo('tribunal',51.12,{sobe:1.2,cai:2.62})],['acordo',54.7,novo('acordo',54.7)],['luvas',56.32,novo('luvas',56.32)],
 ['viveu',59.02,novo('viveu',59.02)],['fim',61.32,velho(CENAS.fim[1],mapa([61.32,.1],[64.12,1.3],[65.12,2.3]))]]
// ---- legenda: grupos de linhas; item [texto, palavras faladas que ele ocupa, cor, escala] ----
const O='#ffcf5c',R='#ff5a45',V='#a6ff66'
const G=[
 [['Ela','apagava','a','luz'],['e','continuava',['acesa.',1,V,1.28]]],
 [['Esse','brilho','estava'],[['matando',1,R,1.45],'ela.']],
 [['Em',['1917,',1,O,1.2]]],[[['Grace',1,O],['Fryer',1,O]],['tinha',['18',1],'anos,']],
 [['e','pintava','relógios'],['com','tinta',['radioativa.',1,V,1.12]]],
 [['Pra',['afinar',1,O],'a','ponta,']],[['pincel','na',['boca...',1,O,1.15]]],[['na',['tinta...',1,V,1.15]]],[['no',['relógio.',1,O]]],
 [['O','chefe','garantiu:'],['“não','tem',['perigo”.',1,O]]],
 [['Anos','depois,','os',['dentes',1,R]],['dela','começaram','a',['cair.',1,R,1.25]]],
 [['Com','a','colega',['Mollie',1,O]],['foi',['pior.',1,R,1.25]]],
 [['O','dentista','encostou'],['na','mandíbula...']],[['e','o',['osso',1,R,1.2],'saiu'],['na','mão','dele.']],
 [['Ela',['morreu',1,R],'aos',['24 anos.',4]]],[['No','atestado:'],[['sífilis.',1,R,1.3]]],
 [['Um',['professor',1,O],'de',['Harvard',1,O]],['avisou:']],[['a','fábrica','está'],[['contaminada.',1,V,1.25]]],
 [['A','empresa',['trocou',1,R]],['o','laudo:']],[['“todas','em'],[['perfeito',1,O],['estado”.',1,O]]],
 [[['Grace',1,O],'levou',['dois',1,O],['anos',1,O]],['pra','achar','um','advogado.']],
 [['E','abriram','o',['caixão',1,R]],['da',['Mollie.',1,O]]],[['Cinco','anos'],['enterrado...']],[['e',['brilhava',1,V,1.3]],['por','dentro.']],
 [['Não','era','sífilis.']],[['Era','a',['tinta.',1,V,1.4]]],
 [['No','tribunal,'],[['Grace',1,O],'não','conseguiu']],[['levantar','o',['braço',1,R]],['pra','jurar.']],
 [['A','empresa','fez'],['um',['acordo.',1,O,1.2]]],[['E','o','caso','ajudou','a'],[['mudar',1,O],'as',['leis',1,O],'do','trabalho.']],
 [[['Grace',1,O],'viveu'],[['34 anos.',4,R,1.2]]],[['A',['radiação',1,V],'nos','ossos'],['dela','vai','durar','mais','de',['mil.',1,V,1.2]]],
 [['Segue','o',['perfil',1,V,1.1]],['pra','não','perder'],['o','próximo.']]]
{let k=0;for(const g of G)for(const l of g)l.forEach((w,i)=>{if(typeof w==='string')w=[w,1];l[i]={s:w[0],t:PAL[k][1],cor:w[2],e:w[3]||1,p:PAL[k][0]};k+=w[1]});if(k!==PAL.length)throw Error(`legenda usa ${k} palavras, a voz tem ${PAL.length}`)}
const INI=G.map(g=>g[0][0].t-.05);INI[0]=-1
export const GRUPOS=G
function legenda(x,t){let i=G.length-1;while(i>0&&t<INI[i])i--;const g=G[i],pl=PLANOS[plano(t)][1];if(i<G.length-1&&g.at(-1).at(-1).t<pl-.3&&INI[i+1]-t<.3&&INI[i+1]>pl)return;const f=92,al=106,n=g.length,y0=n>2?1340:n>1?1394:1424;x.save();x.font=`${f}px Legenda`;x.textBaseline='alphabetic';x.lineJoin='round'
  g.forEach((l,j)=>{const esp=x.measureText(' ').width*1.05,ws=l.map(w=>x.measureText(w.s).width*w.e),gr=Math.max(...l.map(w=>w.e)),tot=ws.reduce((a,b)=>a+b,0)+esp*(l.length-1);let X=540-tot/2;l.forEach((w,q)=>{const t0=i===0&&j===0&&q===0?-1:w.t-.04,u=prog(t,t0,t0+.13);if(u>0){const s=w.e*(w.cor?lerp(1.22,1,mola(u)):1);x.save();x.globalAlpha=cl(u*2.4);x.translate(X+ws[q]/2,y0+j*al+(1-sai(u))*20+(gr-1)*46);x.scale(s,s);x.textAlign='center';x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=14;x.shadowOffsetY=5;x.strokeStyle='#150a08';x.lineWidth=17;x.strokeText(w.s,0,0);x.shadowColor='transparent';x.fillStyle=w.cor||'#fffaf0';x.fillText(w.s,0,0);x.restore()}X+=ws[q]+esp})});x.restore()}
export const plano=t=>{let i=PLANOS.length-1;while(i>0&&t<PLANOS[i][1]-1e-6)i--;return i}
export function quadro(q){const t=q/FPS,x=tela();x.save();PLANOS[plano(t)][2](x,t);x.restore();acabamento(x,t,.5);legenda(x,t);return x.canvas}
