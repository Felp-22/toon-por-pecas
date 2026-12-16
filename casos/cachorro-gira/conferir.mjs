// Confere o alfa de toda a camada do protagonista antes da compressão.
// Uso a partir da raiz com o mesmo servidor local do render e a variável PORTA.
import { abrir } from '../../nucleo/navegador.mjs';
const faixas=[
 [[0,336,456],[1,895,899]],
 [[1,900,904],[2,1406,1414],[3,1766,1769]],
 [[3,1770,1775]]
];
const bases=[0,900,1770], provas=new Map();
for(const [i,grupos] of faixas.entries()){
 const {b,quadro}=await abrir('casos/cachorro-gira/takes/t0'+(i+1)+'.html',432,768);
 try {
  const pagina=(await b.pages()).find(p=>p.url().includes('/takes/'));
  await pagina.evaluate(()=>{
   window.auditar=camada=>{
    const gl=camada.getContext('webgl2');
    const rgba=new Uint8Array(432*768*4);
    gl.readPixels(0,0,432,768,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
    const alfa=new Uint8Array(432*768);
    for(let j=0;j<alfa.length;j++)alfa[j]=rgba[j*4+3];
    let str='';
    for(let i=0;i<alfa.length;i+=8192)str+=String.fromCharCode(...alfa.subarray(i,i+8192));
    window.prova=btoa(str);
   };
  });
  // Inicializa as texturas e a suavização das bordas como ocorre no filme.
  await quadro(.00001);
  for(const [id,a,z] of grupos){
   for(let f=a;f<=z;f++){
    await pagina.evaluate(()=>{window.prova=null});
    await quadro((f-bases[i]+.001)/60);
    const str=await pagina.evaluate(()=>window.prova);
    if(!str)throw Error('Camada ausente no quadro '+f);
    const alfa=Buffer.from(str,'base64');
    const opacos=alfa.reduce((n,v)=>n+(v>=250),0);
    if(opacos<5000)throw Error('Figura incompleta no quadro '+f);
    if(!provas.has(id))provas.set(id,{alfa,inicio:f,total:0,min:opacos,max:opacos,diferenca:0,pixels:0,perdas:0});
    const p=provas.get(id);
    p.min=Math.min(p.min,opacos);p.max=Math.max(p.max,opacos);
    let alterados=0,perdas=0;
    for(let j=0;j<alfa.length;j++){
     const d=Math.abs(alfa[j]-p.alfa[j]);
     if(d>0)alterados++;
     if(p.alfa[j]>=250 && alfa[j]<240)perdas++;
     p.diferenca=Math.max(p.diferenca,d);
    }
    p.pixels=Math.max(p.pixels,alterados);p.perdas=Math.max(p.perdas,perdas);
    // Em 15 s, o corte é 899 → 900. A aproximação da câmera começa no 901.
    // Durante o movimento, verificar as perdas e medir o contorno separadamente.
    if(f<=900 || f>904)p.deltaFixo=Math.max(p.deltaFixo||0,p.diferenca);
    p.total++;
   }
  }
 } finally {await b.close()}
}
for(const {alfa,...v} of provas.values()){
 console.log(JSON.stringify(v));
 if(v.perdas || v.deltaFixo>2)process.exitCode=1;
}
