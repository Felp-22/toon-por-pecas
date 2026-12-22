// Textos da tela e da legenda por idioma (textos.json). Trocar de idioma não mexe em cena nenhuma.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url'
const AQUI=path.dirname(fileURLToPath(import.meta.url)),TUDO=JSON.parse(fs.readFileSync(path.join(AQUI,'textos.json'),'utf8'))
export const IDIOMA=process.env.TINTA_IDIOMA||'pt';const I=TUDO[IDIOMA];if(!I)throw Error('idioma sem texto: '+IDIOMA)
export const tx=k=>{const s=I.tela[k];if(s==null)throw Error('falta o texto '+k+' em '+IDIOMA);return s}
// escreve e, se o idioma pedir mais espaço, encolhe até caber na largura
export function cabe(x,s,X,Y,max,fill=true){const w=x.measureText(s).width;if(max&&w>max){x.save();x.translate(X,Y);x.scale(max/w,max/w);x.fillText(s,0,0);x.restore()}else x.fillText(s,X,Y)}
const COR={O:'#ffcf5c',R:'#ff5a45',V:'#a6ff66'},grupo=l=>l.split(' / ').map(q=>[...q.matchAll(/\{([^}]*)\}|(\S+)/g)].map(m=>{const[s,n=1,c,e=1]=(m[1]||m[2]).split('|');return{s,n:+n,cor:COR[c],e:+e}}))
export const FRASES=(I.clipe||[]).map(([a,b,l])=>({a,b,g:grupo(l)}))
const le=(n,i)=>{const f=path.join(AQUI,'audio',i.palavras);return fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):null}
const tempos=(i,P)=>{let k=0;const G=i.legenda.map(grupo);for(const g of G)for(const l of g)for(const w of l){if(!P[k])throw Error('a legenda tem mais palavras que a voz');w.t=P[k][1];k+=w.n}if(k!==P.length)throw Error(`legenda usa ${k} palavras, a voz tem ${P.length}`);return G}
const P=le(IDIOMA,I);export const PROVISORIO=!P
export const GRUPOS=P?tempos(I,P):(()=>{ // sem voz gravada: espalha as palavras no tempo da voz em português, só para ver se cabe na tela
  const B=tempos(TUDO.pt,le('pt',TUDO.pt)),G=I.legenda.map(grupo);if(B.length!==G.length)throw Error('número de grupos diferente do português');G.forEach((g,i)=>{const a=B[i][0][0].t,b=B[i+1]?B[i+1][0][0].t-.25:66.6,W=g.flat();W.forEach((w,j)=>w.t=a+(b-a)*j/W.length)});return G})()
