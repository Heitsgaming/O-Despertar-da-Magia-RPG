// Grimório — telas e navegação (protótipo 7, 14/12/2026)
"use strict";
const CHAVE="grimorio.v1", CHAVE_RASC="grimorio.rascunho";
const VERSAO="7"; // subir a cada atualização publicada; o build gera grimorio/versao.txt com este número
// ícones das classes: grimorio/classes-<tema>.png, 24 x 24 cada, nesta ordem
const ORDEM_ICONES=["Mago","Bardo","Bruxo","Clérigo","Druida","Feiticeiro","Guardião","Paladino","Bárbaro","Guerreiro"];
function temaDaMesa(id){ const m=MESAS.find(x=>x.id===id); return m?m.tema:"trevas"; }
function icCls(cls, grande, tema){ const i=ORDEM_ICONES.indexOf(cls); if (i<0) return "";
  return `<span class="ic-cls${grande?" g":""}${tema?" t-"+tema:""}" style="--i:${i}" aria-hidden="true"></span>`; }
let D = {perfis:{}, ordem:[], ultimaAbertura:0, dicaVista:false};
const S = {tela:"perfis", params:{}, pilha:[], modal:null, desfazer:null, filtros:{}, aba:"prep", renderEm:0, travado:false, novaSessao:false, perguntouAtiva:{}, falha:null, sujo:false};

// ---------- utilidades ----------
const h=(s)=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clone=(o)=>JSON.parse(JSON.stringify(o));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const ord=(n)=>n+"º";
const ICON={
 voltar:"M5 2h1v1h-1zM4 3h1v1h-1zM3 4h1v1h-1zM2 5h9v1h-9zM2 6h9v1h-9zM3 7h1v1h-1zM4 8h1v1h-1zM5 9h1v1h-1z",
 fechar:"M2 2h2v1h-2zM8 2h2v1h-2zM3 3h2v1h-2zM7 3h2v1h-2zM4 4h4v1h-4zM5 5h2v2h-2zM4 7h4v1h-4zM3 8h2v1h-2zM7 8h2v1h-2zM2 9h2v1h-2zM8 9h2v1h-2z",
 subir:"M5 0h2v1h-2zM4 1h4v1h-4zM3 2h6v1h-6zM2 3h8v1h-8zM5 4h2v4h-2zM1 9h10v2h-10z",
 livro:"M1 1h10v1h-10zM1 2h1v8h-1zM10 2h1v8h-1zM3 3h6v1h-6zM3 5h6v1h-6zM3 7h4v1h-4zM1 9h10v1h-10zM2 10h1v1h-1zM9 10h1v1h-1z",
 funil:"M0 1h12v1h-12zM1 2h10v1h-10zM2 3h8v1h-8zM3 4h6v1h-6zM4 5h4v1h-4zM5 6h2v5h-2z",
 lua:"M4 1h4v1h-4zM2 2h3v1h-3zM1 3h3v1h-3zM1 4h2v4h-2zM1 8h3v1h-3zM2 9h4v1h-4zM4 10h5v1h-5zM8 9h2v1h-2z",
 fogueira:"M5 0h1v2h-1zM4 2h3v2h-3zM3 4h5v2h-5zM4 6h3v1h-3zM1 8h10v1h-10zM2 9h1v1h-1zM9 9h1v1h-1zM0 10h12v1h-12z",
 estrela:"M5 0h2v3h-2zM0 3h12v2h-12zM2 5h8v2h-8zM2 7h3v2h-3zM7 7h3v2h-3zM1 9h2v2h-2zM9 9h2v2h-2z",
 perfil:"M4 1h4v1h-4zM3 2h6v3h-6zM4 5h4v1h-4zM2 7h8v1h-8zM1 8h10v3h-10z",
 caixa:"M1 2h10v2h-10zM2 4h8v6h-8zM5 5h2v1h-2z",
 check:"M10 2h1v1h-1zM9 3h1v1h-1zM8 4h1v1h-1zM1 5h1v1h-1zM7 5h1v1h-1zM2 6h1v1h-1zM6 6h1v1h-1zM3 7h1v1h-1zM5 7h1v1h-1zM4 8h1v1h-1z",
 dado:"M2 1h8v1h-8zM1 2h1v8h-1zM10 2h1v8h-1zM2 10h8v1h-8zM3 3h2v2h-2zM7 7h2v2h-2zM5 5h2v2h-2z",
 mais:"M5 1h2v4h-2zM1 5h10v2h-10zM5 7h2v4h-2z",
};
const ic=(n,s=20)=>`<svg viewBox="0 0 12 12" width="${s}" height="${s}" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path d="${ICON[n]||""}"/></svg>`;
const ehAndroid=()=>/Android/i.test(navigator.userAgent);
const ehIOS=()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const dtc=(t)=>t?new Date(t).toLocaleString("pt-BR",{dateStyle:"short",timeStyle:"short"}):"?";
// link do perfil: o perfil inteiro dentro do endereço, depois do # (não vai a servidor nenhum)
function b64url(t){ const b=new TextEncoder().encode(t); let x=""; for (let i=0;i<b.length;i+=0x8000) x+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000)); return btoa(x).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
function deB64url(t){ t=t.replace(/-/g,"+").replace(/_/g,"/"); while (t.length%4) t+="="; const x=atob(t); const b=new Uint8Array(x.length); for (let i=0;i<x.length;i++) b[i]=x.charCodeAt(i); return new TextDecoder().decode(b); }
const ENDERECO=()=>location.href.split("#")[0].split("?")[0];
const RE_LINK=/#(mesa|perfil)=([A-Za-z0-9_-]+)/;
// mesa (campanha) de cada perfil: escolhida ao criar, travada depois (só o mestre troca, com a senha)
const corMesa=(id)=>((MESAS.find(m=>m.id===id)||{}).cor||"");
const nomeMesa=(id)=>id?((MESAS.find(m=>m.id===id)||{}).nome||id):"sem mesa";
function sha256(t){ // SHA-256 sem depender do navegador (funciona também abrindo o arquivo do PC)
  const K=[], H=[]; let n=2, c=0; const ehPrimo=(x)=>{ for(let i=2;i*i<=x;i++) if(x%i===0) return false; return true; };
  const frac=(x)=>((x-Math.floor(x))*4294967296)|0;
  while (c<64){ if (ehPrimo(n)){ if (c<8) H[c]=frac(Math.pow(n,1/2)); K[c]=frac(Math.pow(n,1/3)); c++; } n++; }
  const b=new TextEncoder().encode(t), l=b.length, m=new Uint8Array(((l+9+63)>>6)<<6); m.set(b); m[l]=0x80;
  const dv=new DataView(m.buffer); dv.setUint32(m.length-4, (l*8)>>>0); dv.setUint32(m.length-8, Math.floor(l/536870912));
  const r=(x,y)=>(x>>>y)|(x<<(32-y)), W=new Array(64), h=H.slice();
  for (let o=0;o<m.length;o+=64){
    for (let i=0;i<16;i++) W[i]=dv.getUint32(o+i*4);
    for (let i=16;i<64;i++){ const s0=r(W[i-15],7)^r(W[i-15],18)^(W[i-15]>>>3), s1=r(W[i-2],17)^r(W[i-2],19)^(W[i-2]>>>10); W[i]=(W[i-16]+s0+W[i-7]+s1)|0; }
    let [a,bb,cc,d,e,f,g,hh]=h;
    for (let i=0;i<64;i++){ const t1=(hh+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+W[i])|0, t2=((r(a,2)^r(a,13)^r(a,22))+((a&bb)^(a&cc)^(bb&cc)))|0;
      hh=g; g=f; f=e; e=(d+t1)|0; d=cc; cc=bb; bb=a; a=(t1+t2)|0; }
    h[0]=(h[0]+a)|0; h[1]=(h[1]+bb)|0; h[2]=(h[2]+cc)|0; h[3]=(h[3]+d)|0; h[4]=(h[4]+e)|0; h[5]=(h[5]+f)|0; h[6]=(h[6]+g)|0; h[7]=(h[7]+hh)|0;
  }
  return h.map(x=>(x>>>0).toString(16).padStart(8,"0")).join("");
}
function linkDoPerfil(p, tipo){ const c=clone(p); delete c.mesa; return ENDERECO()+"#"+tipo+"="+b64url(JSON.stringify({app:"Grimório", fmt:1, perfis:[c]})); }
function mensagemMestre(p){ return `Grimório: ${p.nome||"Sem nome"} (${descClasses(p)}) · mesa ${nomeMesa(p.campanha)}\nMestre, toque no link para guardar na sua mesa:\n${linkDoPerfil(p,"mesa")}`; }
let pedidoInstalar=null; window.addEventListener("beforeinstallprompt",(e)=>{ e.preventDefault(); pedidoInstalar=e; if (S.tela==="perfis") render(); });
const instalado=()=>window.navigator.standalone===true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);

// ---------- guardar ----------
function carregar(){
  try{ const t=localStorage.getItem(CHAVE); if (t) D=Object.assign(D, JSON.parse(t)); }
  catch(e){ S.aviso="Não consegui ler os perfis guardados neste aparelho. Se você tem um arquivo exportado, use Importar perfil."; }
  const agora=Date.now(); S.novaSessao = D.ultimaAbertura && (agora-D.ultimaAbertura) > 6*3600000;
  D.ultimaAbertura=agora; gravar();
  try{ if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(e){}
}
function gravar(){
  try{ localStorage.setItem(CHAVE, JSON.stringify(D)); return true; }
  catch(e){ S.aviso="Não consegui guardar neste aparelho (memória cheia ou navegação privada). Exporte o perfil para não perder."; return false; }
}
function salvar(p, opt={}){ if (!opt.semVer){ p.ver=(p.ver||0)+1; p.alterado=Date.now(); } D.perfis[p.id]=p; if (!D.ordem.includes(p.id)) D.ordem.push(p.id); gravar(); }
const P=()=>D.perfis[S.pid];

// ---------- navegação (o gesto de voltar = o ←) ----------
function ir(tela, params={}){ S.pilha.push({tela:S.tela, params:S.params}); S.tela=tela; S.params=params; window.scrollTo(0,0); render(); }
function trocar(tela, params={}){ S.tela=tela; S.params=params; window.scrollTo(0,0); render(); }
function irPainel(){ S.pilha=[{tela:"perfis",params:{}}]; S.sujo=false; trocar("painel"); }
function irPerfis(){ S.pilha=[]; S.pid=null; S.sujo=false; trocar("perfis"); }
const FLUXOS={como:"criar",c1:"criar",c2:"criar",c3:"criar",c4:"criar",c5:"criar",conjurar:"conjurar",meta:"conjurar",resumo:"descanso",subir:"subir",ganhou:"subir"};
function voltar(){
  if (S.modal){ fecharModal(); return true; }
  const fl=(S.tela==="como"&&!S.params.criacao)?null:FLUXOS[S.tela], ant=S.pilha[S.pilha.length-1];
  if (fl && S.sujo && (!ant || FLUXOS[ant.tela]!==fl)){ perguntarSair(); return true; }
  if (S.tela==="painel"){ irPerfis(); return true; }
  if (!S.pilha.length) return false;
  const a=S.pilha.pop(); S.tela=a.tela; S.params=a.params; window.scrollTo(0,0); render(); return true;
}
function sairDoFluxo(){
  if (S.sujo){ perguntarSair(); return; }
  fecharFluxo();
}
function fecharFluxo(){ S.sujo=false; if (FLUXOS[S.tela]==="criar"){ apagarRascunho(); if (S.params.edicao) { irPainel(); ir("personagem"); return; } irPerfis(); } else irPainel(); }
function perguntarSair(){ modal({tit:"Sair sem salvar?", txt:"As escolhas deste passo ainda não foram gravadas.", ok:"Sair", okCls:"perigo", cancel:"Continuar", acao:()=>{ fecharModal(); fecharFluxo(); }}); }
const LINK_DE_ENTRADA=location.hash;
history.replaceState({g:0},"",ENDERECO()); history.pushState({g:1},"");
// link de perfil aberto com o Grimório já aberto: chega como mudança do # (o popstate dele é ignorado)
window.addEventListener("hashchange",()=>{ const m=RE_LINK.exec(location.hash); if (!m) return; history.replaceState({g:1},"",ENDERECO()); receber(m[1],m[2]); });
window.addEventListener("popstate",(e)=>{
  if (e.state===null && RE_LINK.test(location.hash)) return;
  if (voltar()) history.pushState({g:1},"");
  else history.back();
});

// ---------- janelas ----------
function modal(m){ S.modal=m; render(); }
function fecharModal(){ S.modal=null; render(); }
function tenhaCerteza(txt, fn, opt={}){ modal({tit:opt.tit||"Tem certeza?", txt, sub:opt.sub, ok:opt.ok||"Sim", okCls:opt.okCls||"prin", cancel:"Voltar", acao:()=>{ S.modal=null; fn(); }}); }

// ---------- desfazer (até a próxima mudança, sair do perfil ou 30 s) ----------
function comDesfazer(p, texto, fn){
  const antes=clone(p); fn(); salvar(p);
  S.desfazer={pid:p.id, ver:p.ver, ate:Date.now()+30000, antes, texto};
}
function desfazerValido(){
  const d=S.desfazer; if (!d) return null;
  const p=D.perfis[d.pid];
  if (!p || S.pid!==d.pid || p.ver!==d.ver || Date.now()>d.ate){ S.desfazer=null; return null; }
  return d;
}
function desfazer(){
  const d=desfazerValido(); if (!d) return;
  const p=d.antes; p.ver=(D.perfis[d.pid].ver||0)+1; D.perfis[d.pid]=p; gravar(); S.desfazer=null; S.msg="Desfeito."; render();
}
setInterval(()=>{ if (S.msg && !S.msgAte) S.msgAte=Date.now()+5000; if (S.msg && Date.now()>S.msgAte){ S.msg=null; S.msgAte=0; render(); return; }
  const t=document.querySelector(".toast [data-seg]"); if (!t) return; const d=desfazerValido(); if (!d){ render(); return; } t.textContent=Math.ceil((d.ate-Date.now())/1000)+" s"; },1000);

// ---------- rascunho da criação ----------
function guardarRascunho(){ try{ localStorage.setItem(CHAVE_RASC, JSON.stringify({r:S.r, tela:S.tela})); }catch(e){} }
function lerRascunho(){ try{ return JSON.parse(localStorage.getItem(CHAVE_RASC)||"null"); }catch(e){ return null; } }
function apagarRascunho(){ try{ localStorage.removeItem(CHAVE_RASC); }catch(e){} S.r=null; }
function novoPerfil(){ return {id:uid(), fmt:1, nome:"", criado:Date.now(), alterado:Date.now(), ver:0, verExportada:0, exportadoEm:0,
  classes:[{cls:"Mago", sub:"", nivel:3}], especie:"", especieOpcao:"", atrEspecie:"", antecedente:"", atrIniciado:"", atributos:{FOR:10,DES:10,CON:10,INT:10,SAB:10,CAR:10},
  cdManual:"", cdManualAtr:"", resp:{}, esc:{}, gastos:[0,0,0,0,0,0,0,0,0], pactoGastos:0, criados:[], pontos:0, usos:{}, gratisUsados:[], inata:false, furia:false, conc:null, extras:[]}; }

// ---------- erros inesperados ----------
function falhou(msg){ S.falha=String(msg); render(); }
window.addEventListener("error",e=>falhou((e.error&&e.error.stack)||e.message));
window.addEventListener("unhandledrejection",e=>falhou(e.reason&&(e.reason.stack||e.reason)));

// ---------- exportar / importar ----------
function baixar(nome, obj){
  const txt=JSON.stringify(obj,null,1);
  // iPhone: baixar dentro do app instalado não funciona direito; abre o "Compartilhar" (Salvar em Arquivos, WhatsApp...)
  if (ehIOS()){ try{ const f=new File([txt],nome,{type:"text/plain"}); if (navigator.canShare && navigator.canShare({files:[f]})){ navigator.share({files:[f], title:nome}).catch(()=>{}); return "compartilhar"; } }catch(e){} }
  const b=new Blob([txt],{type:"application/json"});
  const a=document.createElement("a"); a.href=URL.createObjectURL(b); a.download=nome; document.body.appendChild(a); a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href); a.remove();},500);
  return "baixar";
}
const slug=(s)=>String(s||"perfil").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"").toLowerCase()||"perfil";
function exportar(ids){
  const lista=ids.map(id=>D.perfis[id]).filter(Boolean);
  const modo=baixar(lista.length===1?`grimorio-${slug(lista[0].nome)}.json`:"grimorio-perfis.json", {app:"Grimório", fmt:1, exportadoEm:new Date().toISOString(), perfis:lista});
  lista.forEach(marcarExportado);
  S.msg = modo==="compartilhar" ? "Escolha onde guardar o arquivo: Salvar em Arquivos, ou mande para você no WhatsApp."
        : lista.length===1 ? "Arquivo do perfil baixado (pasta Downloads). Guarde-o fora do celular também (mande para você ou para o mestre)." : "Arquivo com todos os perfis baixado (pasta Downloads).";
  render();
}
function textoDoPerfil(ids){ return JSON.stringify({app:"Grimório", fmt:1, exportadoEm:new Date().toISOString(), perfis:ids.map(id=>D.perfis[id]).filter(Boolean)}); }
function marcarExportado(p){ p.exportadoEm=Date.now(); p.verExportada=p.ver; salvar(p,{semVer:true}); }
function perfisDoDado(dado){
  const lista=(dado&&dado.app==="Grimório"&&Array.isArray(dado.perfis))?dado.perfis.filter(q=>q&&typeof q==="object"&&q.id&&Array.isArray(q.classes)):null;
  if (!lista||!lista.length){ S.msg="Isso não é um perfil do Grimório."; render(); return null; }
  if (dado.fmt>1){ S.msg="Esse perfil é de uma versão mais nova do Grimório. Atualize a página e tente de novo."; render(); return null; }
  return lista;
}
// aceita o texto do perfil ({...}), o link do perfil ou a mensagem inteira do WhatsApp com o link dentro
function importarTexto(t){
  t=String(t||"").replace(/^\uFEFF/,"").trim();
  const m=RE_LINK.exec(t); if (m) return receber(m[1],m[2]);
  const ini=t.indexOf("{"), fim=t.lastIndexOf("}");
  let dado; try{ dado=JSON.parse(ini>=0&&fim>ini?t.slice(ini,fim+1):t); }catch(e){ S.msg="Isso não é um perfil do Grimório. Copie o link (ou o texto) inteiro."; render(); return false; }
  const lista=perfisDoDado(dado); if (!lista) return false;
  importarFila(lista.slice()); return true;
}
function receber(tipo, carga){
  let dado; try{ dado=JSON.parse(deB64url(carga)); }catch(e){ S.msg="Esse link de perfil veio cortado. Peça para mandarem de novo."; render(); return false; }
  const lista=perfisDoDado(dado); if (!lista) return false;
  if (tipo==="mesa") receberNaMesa(lista.slice()); else importarFila(lista.slice().map(q=>{ delete q.mesa; return q; }));
  return true;
}
// Perfis da mesa: o mestre guarda os personagens dos jogadores, separados dos dele
function receberNaMesa(fila){
  if (!fila.length){ render(); return; }
  const q=fila.shift(); delete q.mesa; const ex=D.perfis[q.id];
  const guardar=(x)=>{ x.mesa={recebido:Date.now(), alteradoJogador:q.alterado||0}; salvar(x,{semVer:true}); S.msg=`"${x.nome}" está nos Perfis da mesa.`; };
  const seguir=()=>{ S.modal=null; receberNaMesa(fila); };
  if (!ex){ modal({tit:"Guardar na sua mesa?", txt:`${q.nome||"Sem nome"} · ${descClasses(q)} · ${nomeMesa(q.campanha)}`, sub:"Fica em Perfis da mesa, separado dos seus personagens.",
    botoes:[{t:"Guardar na mesa", cls:"prin", fn:()=>{ guardar(q); seguir(); }}], cancel:"Agora não"}); return; }
  if (!ex.mesa){ modal({tit:`"${q.nome}" é um perfil seu neste aparelho`, txt:"Ele foi criado ou importado como seu personagem.",
    botoes:[{t:"Guardar uma cópia na mesa", cls:"prin", fn:()=>{ const c=clone(q); c.id=uid(); guardar(c); seguir(); }}], cancel:"Agora não"}); return; }
  const antes=ex.mesa.alteradoJogador||0, agora=q.alterado||0;
  if (agora===antes){ guardar(q); S.msg=`"${q.nome}" já estava atualizado na sua mesa.`; receberNaMesa(fila); return; }
  const novo=agora>antes;
  modal({tit:novo?`Atualizar "${q.nome}"?`:`Esse "${q.nome}" é mais antigo`, txt:`Na sua mesa: mudado pelo jogador em ${dtc(antes)}. O que chegou: mudado em ${dtc(agora)}.`,
    sub:novo?"O que você mudou nele aqui será trocado pelo que chegou.":"O que está na sua mesa é mais novo que o que chegou.",
    botoes:[{t:novo?"Atualizar":"Trocar mesmo assim", cls:novo?"prin":"perigo", fn:()=>{ guardar(q); seguir(); }}], cancel:"Manter o que está"});
}
function importarArquivo(file){
  if (file.size>3*1024*1024){ S.msg="Esse arquivo é grande demais para ser um perfil do Grimório."; render(); return; }
  const fr=new FileReader();
  fr.onload=()=>{
    importarTexto(fr.result);
  };
  fr.onerror=()=>{ S.msg="Não consegui ler o arquivo."; render(); };
  fr.readAsText(file);
}
function importarFila(fila){
  if (!fila.length){ render(); return; }
  const q=fila.shift(); const dt=dtc;
  const existe=D.perfis[q.id];
  if (!existe){ salvar(q,{semVer:true}); S.msg=`Perfil "${q.nome}" importado.`; importarFila(fila); return; }
  modal({tit:`"${q.nome}" já existe neste aparelho`, txt:`No aparelho: alterado em ${dt(existe.alterado)}. No arquivo: alterado em ${dt(q.alterado)}.`,
    botoes:[{t:"Substituir pelo do arquivo", cls:"perigo", fn:()=>{ S.modal=null; salvar(q,{semVer:true}); S.msg=`"${q.nome}" substituído.`; importarFila(fila); }},
            {t:"Importar como cópia", cls:"", fn:()=>{ S.modal=null; const c=clone(q); c.id=uid(); c.nome=q.nome+" (cópia)"; salvar(c,{semVer:true}); S.msg=`Cópia de "${q.nome}" importada.`; importarFila(fila); }}],
    cancel:"Cancelar"});
}

// ---------- pedaços de tela ----------
const SELO_CLS={classe:"selo-classe",sub:"selo-sub",especie:"selo-especie",antec:"selo-antec",talento:"selo-talento",item:"selo-item",mutacao:"selo-mutacao"};
const selo=(o)=>`<span class="og ${SELO_CLS[o.tipoSelo]||"selo-classe"}">${h(String(o.selo||"").toUpperCase())}</span>`;
function topo(tit, sub, opt={}){
  const fl=FLUXOS[S.tela] && !(S.tela==="como"&&!S.params.criacao);
  return `<div class="topo"><button class="bq" data-a="voltar" aria-label="Voltar">${ic("voltar",22)}</button>
  <div class="tit"><h1>${h(tit)}</h1>${sub?`<span class="apoio peq">${sub}</span>`:""}</div>
  ${opt.dir||""}${fl?`<button class="bq" data-a="sair" aria-label="Sair">${ic("fechar",20)}</button>`:""}</div>`;
}
function linhaMagia(p,o,acao){
  const m=MAGIAS[o.i]; const ok=disponivel(p,o);
  const tempo=m.t.replace(/ ou Ritual$/,""); const tags=[m.dano?m.dano[1]:null, m.cura?"cura":null, m.co?"concentração":null, m.ri?"ritual":null, /Bônus|Reação|minuto|hora/.test(tempo)?tempo:null].filter(Boolean);
  return `<button class="row ${ok?"":"apag"}" data-a="${acao||"carta"}" data-i="${o.i}" data-o='${h(JSON.stringify({selo:o.selo,tipoSelo:o.tipoSelo,dono:o.dono,linha:o.linha,extra:o.extra,gratis:o.gratis,vontade:o.vontade,atr:o.atr}))}'>
    <span class="lv">${m.c===0?"T":m.c}</span><span class="meio"><span class="nome">${h(m.n)}</span>
    <span class="tg">${o.selo?selo(o):""}${o.linha?`<span>${h(o.linha)}</span>`:""}${tags.map(t=>`<span>${h(t)}</span>`).join("")}${!ok?"<span>sem espaço</span>":""}${o.gratis&&gratisDisponivel(p,o)?`<span class="ouro">grátis: disponível</span>`:""}</span></span></button>`;
}
function resumoHtml(t){ const l=String(t).split("\n"); return `<div class="resumo"><p>${h(l[0])}</p>${l.length>1?`<ul>${l.slice(1).map(x=>`<li>${h(x)}</li>`).join("")}</ul>`:""}</div>`; }
function descClasses(p){ return p.classes.map(c=>`${c.cls}${c.sub?" · "+c.sub:""} ${c.nivel}`).join(" / "); }
function cdsTexto(p){
  const atrs=[...new Set(p.classes.map(c=>CLASSES[c.cls].atr).filter(Boolean))];
  return atrs.map(a=>{const x=cdDe(p,a); return `CD ${x.cd} · ataque ${sinal(x.at)}${atrs.length>1?" ("+NOMES_ATR[a]+")":""}`;}).join(" · ");
}

// ---------- telas ----------
const T={};

T.dica=()=>{
  const and=`<div class="mold col"><b>Android (Chrome):</b>${pedidoInstalar?`<button class="btn prin" data-a="instalar">Instalar o Grimório</button><span class="apoio peq">Ou pelo menu:</span>`:""}<span>1. Abra o Grimório no Chrome.</span><span>2. Toque no menu ⋮ (canto de cima, à direita).</span><span>3. Toque em "Instalar app" ou "Adicionar à tela inicial".</span><span>4. Confirme. Depois, abra pelo ícone.</span></div>`;
  const ios=`<div class="mold col"><b>iPhone (Safari):</b><span>1. Abra o Grimório no Safari.</span><span>2. Toque em Compartilhar (o quadrado com a seta para cima).</span><span>3. Role e toque em "Adicionar à Tela de Início".</span><span>4. Toque em Adicionar. Depois, abra pelo ícone.</span>
   <span class="apoio peq">No iPhone, o Grimório instalado guarda os perfis separado do Safari. Já criou personagem no Safari? Lá: Personagem → Copiar o perfil. No Grimório instalado: Perfis → Colar perfil copiado.</span></div>`;
  return topo("Instalar no celular","Android e iPhone")+`<div class="col">
<p>Instalado, o Grimório abre pelo ícone, em tela cheia, sem a barra do navegador, e funciona sem internet depois da primeira vez.</p>
${ehIOS()?ios+and:and+ios}
<p class="apoio peq">Os perfis ficam guardados no celular. Mesmo assim, mande para o mestre ou exporte de vez em quando (tela Personagem): se limpar os dados do navegador ou trocar de celular, é isso que salva você.</p></div>`;
};

function grupos(ps){ const ids=[...MESAS.map(m=>m.id)]; ps.forEach(p=>{ if (!ids.includes(p.campanha||"")) ids.push(p.campanha||""); }); return ids.map(id=>[id, ps.filter(p=>(p.campanha||"")===id)]).filter(g=>g[1].length); }
T.perfis=()=>{
  const todos=D.ordem.map(id=>D.perfis[id]).filter(Boolean);
  const meus=todos.filter(p=>!p.mesa), mesa=todos.filter(p=>p.mesa);
  const linha=(p)=>`<button class="row" data-a="abrir" data-id="${p.id}">${p.classes&&p.classes[0]?icCls(p.classes[0].cls,true,temaDaMesa(p.campanha)):`<span class="lv">${nivelTotal(p)}</span>`}<span class="meio"><span class="nome">${h(p.nome||"Sem nome")}</span><span class="tg"><span>${h(descClasses(p))}</span>${p.mesa?`<span>recebido ${dtc(p.mesa.recebido)}</span>`:`<span class="marca" style="--cor-mesa:${corMesa(p.campanha)||"var(--apagado)"}">${h(nomeMesa(p.campanha))}</span>`}</span></span></button>`;
  const cab=`<div class="topo"><div class="tit"><span class="logo">Grimório</span><span class="apoio peq">Quem é você?</span></div></div>`;
  const inst=!instalado()?`<button class="btn sec" data-a="ver-dica">${pedidoInstalar?"Instalar o Grimório no celular":"Instalar no celular"}</button>`:"";
  const avIOS=ehIOS()&&!instalado()?`<div class="aviso verm">No iPhone, sem instalar, o Safari pode apagar os perfis se o Grimório ficar 7 dias sem ser aberto. Instale (botão abaixo) e mande o perfil para o mestre.</div>`:"";
  if (!todos.length) return cab+avIOS+`<div class="vazio col"><span>Nenhum perfil neste aparelho.</span><span class="peq">Já tinha um? Carregue o arquivo que você exportou, ou cole o link do perfil.</span></div>
   <div class="col"><button class="btn prin" data-a="novo">${ic("mais",18)} Novo perfil</button><button class="btn" data-a="importar">Importar perfil (arquivo)</button><button class="btn sec" data-a="ir" data-v="colar">Colar perfil copiado</button>${inst}</div>`;
  return cab+avIOS+(mesa.length?`<div class="sc" style="margin-bottom:4px">Seus personagens</div>`:"")+(meus.length?`<div class="lista">${meus.map(linha).join("")}</div>`:`<div class="vazio">Nenhum personagem seu neste aparelho.</div>`)
  +(mesa.length?`<div class="sp"></div><div class="sc">Perfis da mesa</div><div class="apoio peq" style="margin-bottom:4px">Personagens que os jogadores mandaram. São cópias: atualize pedindo que mandem de novo.</div>${grupos(mesa).map(([id,ps])=>`<div class="ouro peq" style="margin:8px 0 2px;font-weight:700">${h(nomeMesa(id))}</div><div class="lista">${ps.map(linha).join("")}</div>`).join("")}`:"")
  +`<div class="sp"></div><div class="col"><button class="btn prin" data-a="novo">${ic("mais",18)} Novo perfil</button>
  <div class="lin"><button class="btn" data-a="importar">Importar perfil</button><button class="btn" data-a="exportar-todos">Exportar todos</button></div>
  <button class="btn sec" data-a="ir" data-v="colar">Colar perfil copiado</button>${inst}</div>`;
};

T.mesa=()=>{
  const p=P(); if (!p) return T.perfis(); const trav=!!p.campanha, esc=S.params.esc||p.campanha||"";
  return topo(trav?"Trocar a mesa":"Escolher a mesa", h(p.nome||""))+`<div class="col">
  ${trav?`<div class="aviso">Hoje: <b>${h(nomeMesa(p.campanha))}</b>. Só o mestre troca a mesa de um perfil.</div>`:`<div class="aviso">Depois de escolhida, a mesa fica travada. Só o mestre troca.</div>`}
  <div class="mold col"><span class="sc">Mesa</span><div class="grade">${MESAS.map(m=>`<button class="chip ${esc===m.id?"on":""}" data-a="mesa-esc" data-v="${m.id}">${h(m.nome)}</button>`).join("")}</div></div>
  ${trav?`<div class="campo"><label>Senha do mestre</label><input type="password" data-a="mesa-senha" autocomplete="off"></div>`:""}
  </div><div class="rodape"><button class="btn prin" data-a="mesa-ok">${trav?"Trocar a mesa":"Escolher esta mesa"}</button></div>`;
};

T.colar=()=>topo("Colar perfil","o link ou o texto do perfil")+`<div class="col"><textarea data-a="colar-txt" rows="8" placeholder="Cole aqui o link do perfil (ou a mensagem inteira do WhatsApp)"></textarea>
  <span class="apoio peq">No outro aparelho: Personagem → Copiar o perfil. Também serve a mensagem do "Enviar para o mestre": colada aqui, ela vai para os Perfis da mesa.</span></div>
  <div class="rodape"><button class="btn prin" data-a="colar-ok">Importar</button></div>`;

// criação, passo 1: nome, classes, nível
T.c1=()=>{
  const r=S.r, ed=S.params.edicao;
  const classes=Object.keys(CLASSES);
  const blocoClasse=(c,ix)=>`<div class="mold col"><div class="lin" style="align-items:center"><span class="sc">${ix===0?"Classe":"2ª classe"}</span>${ix>0?`<button class="mini-btn" data-a="c-tirar" data-ix="${ix}" style="flex:none">Tirar</button>`:""}</div>
   <div class="grade">${classes.map(k=>`<button class="chip ${c.cls===k?"on":""}" data-a="c-cls" data-ix="${ix}" data-v="${k}" ${ed?"disabled":""}>${icCls(k)}<span>${k}</span></button>`).join("")}</div>
   ${CLASSES[c.cls].tipo==="nenhum"?`<span class="apoio peq">${c.cls} não conjura (só a Trilha do Coração Selvagem tem 2 rituais; fica para a próxima versão).</span>`:""}
   <div class="lin" style="align-items:center"><span>Nível</span><button class="mini-btn" data-a="c-niv" data-ix="${ix}" data-d="-1" style="flex:none" ${ed?"disabled":""}>−</button><b style="flex:none;font-size:20px;min-width:30px;text-align:center">${c.nivel}</b><button class="mini-btn" data-a="c-niv" data-ix="${ix}" data-d="1" style="flex:none" ${ed?"disabled":""}>+</button></div>
   ${c.nivel>=3&&SUBCLASSES[c.cls]?`<div class="campo"><label>Subclasse</label><select data-a="c-sub" data-ix="${ix}"><option value="">Ainda não sei</option>${SUBCLASSES[c.cls].map(s=>`<option ${c.sub===s?"selected":""}>${s}</option>`).join("")}</select></div>`:""}</div>`;
  return topo(ed?"Nome e subclasse":"Novo perfil", ed?"":"Passo 1 de 4")+`<div class="col">
  ${ed?"":`<div class="mold col"><span class="sc">Qual é a sua mesa?</span><div class="grade">${MESAS.map(m=>`<button class="chip chip-mesa ${r.campanha===m.id?"on":""}" style="border-left-color:${m.cor||"var(--borda)"}" data-a="c-mesa" data-v="${m.id}">${h(m.nome)}</button>`).join("")}</div><span class="apoio peq">Depois de criado, o perfil fica preso nesta mesa. Só o mestre troca.</span></div>`}
  <div class="campo"><label>Nome do personagem</label><input data-a="c-nome" value="${h(r.nome)}" placeholder="Ex.: Lyra" maxlength="40"></div>
  ${r.classes.map(blocoClasse).join("")}
  ${r.classes.length<2&&!ed?`<button class="btn sec" data-a="c-add">${ic("mais",16)} Adicionar outra classe (multiclasse)</button>`:""}
  ${r.classes.length===2?`<span class="apoio peq">Máximo de 2 classes. Nível total: ${nivelTotal(r)}.</span>`:""}
  </div><div class="rodape"><button class="btn prin" data-a="c1-ok">${ed?"Salvar":"Próximo: espécie e antecedente"}</button></div>`;
};
T.c2=()=>{
  const r=S.r, ed=S.params.edicao, es=ESPECIES[r.especie], an=ANTECEDENTES[r.antecedente];
  const ops=es&&es.opcoes?Object.keys(es.opcoes):[];
  const casting=[...new Set(r.classes.map(c=>CLASSES[c.cls].atr).filter(Boolean))];
  let avisoAn=""; if (an) avisoAn = casting.map(a=>an.atr.includes(a)?`Este antecedente pode subir o seu ${NOMES_ATR[a]} (CD).`:`Este antecedente não sobe o seu ${NOMES_ATR[a]} (atributo de magia).`).join(" ");
  const opN=es&&es.opcoes&&es.opcoes[r.especieOpcao];
  return topo(ed?"Espécie e antecedente":"Espécie e antecedente", ed?"":"Passo 2 de 4")+`<div class="col">
  <div class="campo"><label>Espécie</label><select data-a="c-esp"><option value="">Escolher…</option>${Object.keys(ESPECIES).map(e=>`<option ${r.especie===e?"selected":""}>${e}</option>`).join("")}<option value="__outra" ${r.especie&&!ESPECIES[r.especie]?"selected":""}>Outra (escrever)</option></select></div>
  ${r.especie&&!ESPECIES[r.especie]?`<input data-a="c-esp-txt" value="${h(r.especie==="__outra"?"":r.especie)}" placeholder="Nome da espécie">`:""}
  ${ops.length?`<div class="campo"><label>Linhagem / legado</label><div class="chips">${ops.map(o=>`<button class="chip ${r.especieOpcao===o?"on":""}" data-a="c-espop" data-v="${o}">${o}</button>`).join("")}</div></div>`:""}
  ${opN?`<div class="aviso">Dá: ${Object.entries(opN).map(([n,l])=>`${l.join(", ")}${+n>1?` (nível ${n})`:""}`).join("; ")}.</div>
   ${es.atrFixo?"":`<div class="campo"><label>Atributo dessas magias</label><div class="chips">${["INT","SAB","CAR"].map(a=>`<button class="chip ${r.atrEspecie===a?"on":""}" data-a="c-atresp" data-v="${a}">${NOMES_ATR[a]}</button>`).join("")}</div></div>`}`:""}
  <div class="campo"><label>Antecedente</label><select data-a="c-ant"><option value="">Escolher…</option>${Object.keys(ANTECEDENTES).map(e=>`<option ${r.antecedente===e?"selected":""}>${e}</option>`).join("")}<option value="__outro" ${r.antecedente&&!ANTECEDENTES[r.antecedente]?"selected":""}>Outro (escrever)</option></select></div>
  ${r.antecedente&&!ANTECEDENTES[r.antecedente]?`<input data-a="c-ant-txt" value="${h(r.antecedente==="__outro"?"":r.antecedente)}" placeholder="Nome do antecedente">`:""}
  ${an&&an.iniciado?`<div class="aviso">Dá o talento Iniciado em Magia (${an.iniciado}): 2 truques e 1 magia de 1º círculo, 1× grátis por descanso longo.</div>
   <div class="campo"><label>Atributo do Iniciado em Magia</label><div class="chips">${["INT","SAB","CAR"].map(a=>`<button class="chip ${r.atrIniciado===a?"on":""}" data-a="c-atrini" data-v="${a}">${NOMES_ATR[a]}</button>`).join("")}</div></div>`:""}
  ${avisoAn?`<span class="apoio peq">${avisoAn}</span>`:""}
  </div><div class="rodape"><button class="btn prin" data-a="c2-ok">${ed?"Salvar":"Próximo: atributos"}</button></div>`;
};
T.c3=()=>{
  const r=S.r, ed=S.params.edicao;
  const casting=[...new Set(r.classes.map(c=>CLASSES[c.cls].atr).filter(Boolean))];
  return topo("Atributos", ed?"":"Passo 3 de 4")+`<div class="col"><span class="apoio peq">Digite os 6 valores da sua ficha. O Grimório calcula a CD e o ataque de magia.</span>
  <div class="grade">${Object.keys(NOMES_ATR).map(a=>`<div class="campo"><label>${NOMES_ATR[a]}${casting.includes(a)?" ★":""}</label><input type="number" inputmode="numeric" min="1" max="30" data-a="c-atr" data-v="${a}" value="${h(r.atributos[a])}"></div>`).join("")}</div>
  ${casting.length?`<div class="mold">${casting.map(a=>{const x=cdDe(r,a); return `<div>${NOMES_ATR[a]}: <b>CD ${x.cd}</b> · ataque <b>${sinal(x.at)}</b></div>`;}).join("")}<span class="apoio peq">★ atributo de magia. Bônus de proficiência ${sinal(prof(r))} (nível ${nivelTotal(r)}).</span></div>`:""}
  ${casting.length?`<details><summary class="apoio peq">Prefere digitar a CD direto?</summary><div class="lin" style="margin-top:8px"><select data-a="c-cdatr">${casting.map(a=>`<option value="${a}" ${r.cdManualAtr===a?"selected":""}>${NOMES_ATR[a]}</option>`).join("")}</select><input type="number" data-a="c-cd" value="${h(r.cdManual)}" placeholder="CD"></div></details>`:""}
  </div><div class="rodape"><button class="btn prin" data-a="c3-ok">${ed?"Salvar":"Próximo: perguntas"}</button></div>`;
};
T.c4=()=>{
  const r=S.r, ed=S.params.edicao, qs=perguntas(r);
  const card=(q)=>{
    if (q.tela) return `<div class="mold col"><span class="sc">${h(q.txt)}</span><span class="apoio peq">${respondida(r,q)?"Escolhidas: "+h((r.resp[q.k]||[]).join(", ")):"Ainda faltam."}</span><button class="btn" data-a="ir-${q.tela}">${respondida(r,q)?"Mudar":"Escolher"}</button></div>`;
    const atual=q.sub?(classeDe(r,q.cls)||{}).sub:r.resp[q.k];
    return `<div class="mold col"><span class="sc">${h(q.txt)}</span>${Object.entries(q.ops).map(([o,ef])=>`<button class="row" data-a="c-resp" data-k="${q.k}" data-v="${h(o)}"><span class="check ${atual===o?"on":""}">${atual===o?ic("check",14):""}</span><span class="meio"><span class="nome">${h(o)}</span>${ef?`<span class="apoio peq">${h(ef)}</span>`:""}</span></button>`).join("")}
     <button class="row" data-a="c-resp" data-k="${q.k}" data-v="?"><span class="check ${(atual===""||atual==="?"||!atual)?"on":""}"></span><span class="meio"><span class="nome">Ainda não sei</span><span class="apoio peq">vira a pendência "Decidir"</span></span></button></div>`;
  };
  return topo("Perguntas de conjuração", ed?"Mudar uma resposta muda as pendências":"Passo 4 de 4")+`<div class="col">${qs.length?qs.map(card).join(""):`<div class="vazio">Nenhuma pergunta para esta classe e nível.</div>`}</div>
  <div class="rodape"><button class="btn prin" data-a="c4-ok">${ed?"Salvar":"Próximo: como funcionam as magias"}</button></div>`;
};
T.como=()=>{
  const p=S.params.criacao?S.r:P(); if (!p) return T.perfis(); const cs=p.classes.filter(c=>CLASSES[c.cls].tipo!=="nenhum");
  const num=(c)=>{ const d=CLASSES[c.cls], L=c.nivel; const t=d.truq?d.truq[L-1]:0; return `No seu nível (${c.cls} ${L}): ${t?t+" truques, ":""}${c.cls==="Mago"?(6+2*(L-1))+" magias no Livro, ":""}${d.prep[L-1]} magias preparadas, até o ${ord(circuloMax(c.cls,L))} círculo.`; };
  const card=(c)=>{ const k=COMO_FUNCIONA[c.cls]; return `<div class="mold col como"><span class="sc" style="font-size:19px">${h(c.cls)} <span class="apoio peq">· atributo: ${k.atr}</span></span>
    <div><b>Truques.</b> ${h(k.truq)}</div><div><b>Magias de 1º círculo ou mais.</b> ${h(k.prep)}</div><div><b>Quando trocar.</b> ${h(k.troca)}</div>${k.extra?`<div><b>Além disso.</b> ${h(k.extra)}</div>`:""}
    <div class="ouro">${h(num(c))}</div></div>`; };
  return topo("Como funcionam as suas magias", h(p.nome||""))+`<div class="col">
  <div class="mold col como"><span class="sc" style="font-size:19px">O básico</span>
   <div><b>Truque</b> é uma magia sem círculo: você usa quantas vezes quiser, nunca gasta espaço.</div>
   <div><b>Magias de 1º círculo ou mais</b> gastam 1 espaço de magia do círculo delas, ou de um círculo maior (aí muitas ficam mais fortes). Os espaços voltam no descanso longo.</div>
   <div><b>Preparadas</b> são as magias que você pode conjurar agora. Todas as classes trabalham com uma lista de preparadas; o que muda de classe para classe é de onde elas vêm e quando dá para trocar.</div>
   <div><b>Sempre preparadas</b> (da subclasse, da espécie, de um talento) não contam no limite e não saem da lista.</div>
   <div><b>Concentração:</b> só uma magia de concentração por vez. Conjurar outra encerra a primeira, e levar dano pode quebrar (salvaguarda de Constituição).</div>
   <div><b>Ritual:</b> uma magia com a marca Ritual que está preparada pode ser conjurada sem gastar espaço, levando 10 minutos a mais.</div></div>
  ${cs.map(card).join("")}
  ${cs.length>1?`<div class="aviso">Multiclasse: cada classe tem a própria lista e os próprios números, mas os espaços de magia das duas são somados numa tabela só${cs.some(c=>c.cls==="Bruxo")?"; os espaços de Pacto do Bruxo ficam separados e servem para as magias das duas classes":""}.</div>`:""}
  <div class="mold col como"><span class="sc" style="font-size:19px">No Grimório</span>
   <div><b>Preparadas:</b> o que você conjura. Magia apagada = sem espaço livre para ela agora.</div>
   <div>${cs.some(c=>c.cls==="Mago")?"<b>Livro de Magias:</b> tudo o que o Mago tem no livro; daqui ele escolhe as preparadas. ":""}${cs.some(c=>c.cls!=="Mago")?"<b>Lista de (classe):</b> todas as magias da classe até o seu círculo, para consultar e trocar.":""}</div></div>
  </div>${S.params.criacao?`<div class="rodape"><button class="btn prin" data-a="ir" data-v="c5">Entendi: ver o que falta escolher</button></div>`:""}`;
};
T.c5=()=>{
  const r=S.r, pe=pendencias(r);
  const grupos={}; pe.forEach(x=>(grupos[x.tipo]=grupos[x.tipo]||[]).push(x));
  return topo("O que falta escolher", h(r.nome||""))+`<div class="col">
  ${pe.length?Object.entries(grupos).map(([t,l])=>`<h3>${h(t)}</h3><div class="mold col">${l.map(x=>`<span>${h(x.txt)}</span>`).join("")}</div>`).join(""):`<div class="vazio">Nada falta.</div>`}
  <span class="apoio peq">Na escolha guiada, todos os truques são obrigatórios; das magias, escolha pelo menos 3 e deixe o resto para depois.</span>
  </div><div class="rodape"><button class="btn prin" data-a="c5-ok">Escolher agora</button></div>`;
};

T.metamagia=()=>{
  const p=S.r||P(), L=nivelDe(p,"Feiticeiro"), n=nMetamagias(L), esc=p.resp["Feiticeiro.meta"]||[];
  return topo("Metamagias", `Escolha ${n} · ${esc.length}/${n}`)+`<div class="lista">${METAMAGIAS.map(m=>`<button class="row" data-a="meta-tog" data-v="${h(m.n)}"><span class="check ${esc.includes(m.n)?"on":""}">${esc.includes(m.n)?ic("check",14):""}</span><span class="meio"><span class="nome">${h(m.n)} <span class="ouro peq">${m.custo} ponto${m.custo>1?"s":""}</span></span><span class="apoio peq">${h(m.r)}</span></span></button>`).join("")}</div>
  <div class="rodape"><button class="btn prin" data-a="voltar">Confirmar Metamagias</button></div>`;
};
T.invocacoes=()=>{
  const p=S.r||P(), L=nivelDe(p,"Bruxo"), n=nInvocacoes(L), esc=p.resp["Bruxo.invoc"]||[];
  return topo("Invocações Místicas", `Bruxo ${L} · escolha ${n} · ${esc.length}/${n}`)+`<div class="lista">${INVOCACOES.map(([nome,nv,pre,ef])=>{
    const preOk=!pre||pre.startsWith("truque")||esc.includes(pre); const ok=L>=nv&&preOk;
    const motivo=L<nv?`precisa de Bruxo ${nv}`:(!preOk?`precisa de ${pre}`:"");
    return `<button class="row ${ok?"":"apag"}" data-a="inv-tog" data-v="${h(nome)}" ${ok||esc.includes(nome)?"":"disabled"}><span class="check ${esc.includes(nome)?"on":""}">${esc.includes(nome)?ic("check",14):""}</span><span class="meio"><span class="nome">${h(nome)}</span><span class="apoio peq">${h(ef)}${motivo?" · "+motivo:""}</span></span></button>`;}).join("")}</div>
  <div class="rodape"><button class="btn prin" data-a="voltar">Confirmar invocações</button></div>`;
};

// escolha guiada
T.escolha=()=>{
  const p=P(); const todos=blocos(p).filter(b=>!S.params.so||S.params.so.includes(b.k));
  const ix=Math.min(S.params.passo||0, todos.length-1), b=todos[ix];
  if (!b) return topo("Escolha guiada")+`<div class="vazio">Nada para escolher.</div>`;
  const esc=escolhidas(p,b.k); let ops=opcoesDoBloco(p,b);
  const f=S.params.f||""; if (f==="dano") ops=ops.filter(m=>m.dano); if (f==="cura") ops=ops.filter(m=>m.cura); if (f==="conc") ops=ops.filter(m=>!m.co); if (/^\d$/.test(f)) ops=ops.filter(m=>m.c===+f);
  const busca=(S.params.q||"").toLowerCase(); if (busca) ops=ops.filter(m=>m.n.toLowerCase().includes(busca));
  const cheio=esc.length>=b.alvo;
  const circs=[...new Set(opcoesDoBloco(p,b).map(m=>m.c))].sort();
  const msg = b.truque?"Truques não gastam espaço e se usam à vontade, mas o efeito é mais fraco. Leve pelo menos 1 de dano."
    : b.grimorio?`O Livro de Magias começa com 6 magias de 1º círculo e ganha 2 a cada nível de Mago, de um círculo para o qual você já tem espaço (até o ${ord(b.max)}).`
    : b.de?"Escolha, entre as magias do Livro de Magias, as que ficam preparadas hoje. Depois de cada descanso longo você pode trocar."
    : `Escolha até o ${ord(b.max)} círculo. ${CLASSES[b.dono]&&CLASSES[b.dono].troca==="longo"?"Depois de cada descanso longo você pode trocar quantas quiser.":CLASSES[b.dono]&&CLASSES[b.dono].troca==="longo1"?"Depois de cada descanso longo você pode trocar 1.":"Você troca 1 magia a cada nível que sobe."}`;
  const ultimo=ix===todos.length-1, pula=podePular(p);
  return topo("Escolha guiada", `Passo ${ix+1} de ${todos.length}`)+`<div class="passos">${todos.map((x,j)=>`<i class="${j===ix?"on":faltaNoBloco(p,x)?"":"feito"}"></i>`).join("")}</div>
  <div class="col"><span class="sc" style="font-size:19px">${h(b.rot)} <span class="${cheio?"ouro":"sangue"}">${esc.length}/${b.alvo}</span></span><span class="apoio peq">${h(msg)} <button class="mini-btn" data-a="ir" data-v="como" style="min-height:30px">Como funciona</button></span>
  <input data-a="esc-busca" value="${h(S.params.q||"")}" placeholder="Buscar pelo nome">
  <div class="chips"><button class="chip ${!f?"on":""}" data-a="esc-f" data-v="">Todas</button><button class="chip ${f==="dano"?"on":""}" data-a="esc-f" data-v="dano">Dano</button><button class="chip ${f==="cura"?"on":""}" data-a="esc-f" data-v="cura">Cura</button>${circs.length>1?circs.map(c=>`<button class="chip ${f===String(c)?"on":""}" data-a="esc-f" data-v="${c}">${c===0?"Truque":ord(c)}</button>`).join(""):""}</div></div>
  <div class="lista">${ops.map(m=>{const on=esc.includes(m.i); return `<div class="row"><button class="check ${on?"on":""}" data-a="esc-tog" data-i="${m.i}" aria-label="Escolher ${h(m.n)}" ${!on&&cheio?"disabled":""}>${on?ic("check",14):""}</button><button class="meio" data-a="carta" data-i="${m.i}" style="text-align:left"><span class="nome ${!on&&cheio?"apagado":""}">${h(m.n)}</span><span class="tg">${m.c>0?`<span>${ord(m.c)}</span>`:""}${m.dano?`<span>${m.dano[1]}</span>`:""}${m.cura?"<span>cura</span>":""}${m.co?"<span>concentração</span>":""}${m.ri?"<span>ritual</span>":""}${m.r?"":`<span>p. ${m.pg}</span>`}</span></button></div>`;}).join("")||`<div class="vazio">Nenhuma magia com esse filtro.</div>`}</div>
  <div class="rodape">${ultimo?`<button class="btn prin ${podePular(p)?"":"off"}" data-a="esc-fim">Pronto: ir para o painel</button>`:`<button class="btn prin ${b.truque&&!cheio?"off":""}" data-a="esc-prox">Próximo</button>`}
  ${!ultimo||faltaNoBloco(p,b)?`<button class="btn sec ${pula?"":"off"}" data-a="esc-fim">Escolher o resto depois e ir para o painel</button>`:""}</div>`;
};

// painel
T.painel=()=>{
  const p=P(); if (!p){ return T.perfis(); }
  const pe=pendencias(p), pa=pacto(p), lv=livres(p), pts=pontosMax(p);
  const prep=filtrar(p, preparadas(p));
  const abas=[["prep","Preparadas"]]; p.classes.forEach(c=>{ if (CLASSES[c.cls].tipo==="nenhum") return; abas.push([c.cls==="Mago"?"grim":"lista:"+c.cls, c.cls==="Mago"?"Livro de Magias":"Lista de "+c.cls]); });
  let corpo="";
  if (S.aba==="prep") corpo = prep.length?prep.map(o=>linhaMagia(p,o)).join(""):`<div class="vazio">Nenhuma magia preparada${Object.keys(S.filtros).length?" com esses filtros":""}.</div>`;
  else if (S.aba==="grim") corpo = filtrar(p, escolhidas(p,"Mago:g").map(i=>({i,selo:"Mago",tipoSelo:"classe",dono:"Mago",linha:escolhidas(p,"Mago:p").includes(i)?"preparada":(MAGIAS[i].ri?"no livro · ritual sem preparar":"no livro")}))).map(o=>linhaMagia(p,o)).join("")||`<div class="vazio">Livro de Magias vazio.</div>`;
  else { const cls=S.aba.split(":")[1], L=nivelDe(p,cls), mx=circuloMax(cls,L);
    corpo=`<div class="aviso">Consulta: todas as magias de ${cls} até o ${ord(mx)} círculo. Você só conjura as que estão em Preparadas. ${h(COMO_FUNCIONA[cls]?COMO_FUNCIONA[cls].troca:"")} <button class="mini-btn" data-a="ir" data-v="como">Como funciona</button></div>`
      + filtrar(p, MAGIAS.filter(m=>m.k.includes(cls)&&m.c<=mx).map(m=>({i:m.i,selo:cls,tipoSelo:"classe",dono:cls,linha:escolhidas(p,cls+":p").includes(m.i)||escolhidas(p,cls+":t").includes(m.i)?"preparada":""}))).map(o=>linhaMagia(p,o)).join(""); }
  const exp = !p.mesa && p.ver>(p.verExportada||0) && (Date.now()-(p.exportadoEm||p.criado)) > 7*DIAS;
  const nf=Object.keys(S.filtros).length;
  return `<div class="horizonte" role="img" aria-label="Grimório: pôr do sol sobre o delta"></div><div class="topo"><button class="bq sangue cls" data-a="voltar" aria-label="Trocar de perfil">${p.classes[0]?icCls(p.classes[0].cls,true):ic("perfil",22)}</button>
   <div class="tit"><h1>${h(p.nome||"Sem nome")}</h1><span class="apoio peq">${h(descClasses(p))}${p.especie?" · "+h(p.especieOpcao||p.especie):""}${p.antecedente?" · "+h(p.antecedente):""}</span><span class="ouro peq" style="font-weight:700">${cdsTexto(p)}</span></div>
   <button class="bq ouro" data-a="subir" aria-label="Subir de nível">${ic("subir",20)}</button></div>
  <div class="col">
  ${p.inata?`<div class="faixa"><span class="meio">Feitiçaria Inata ativa · CD +1 e Vantagem nas magias de Feiticeiro</span><button class="mini-btn" data-a="inata-fim">Encerrar</button></div>`:""}
  ${p.furia?`<div class="faixa"><span class="meio">Em Fúria</span><button class="mini-btn" data-a="furia-fim">Sair da Fúria</button></div>`:""}
  ${p.conc!=null&&MAGIAS[p.conc]?`<div class="faixa" style="border-color:var(--malva);color:var(--texto)"><span class="meio">Concentração: ${h(MAGIAS[p.conc].n)}</span><button class="mini-btn" data-a="conc-fim">Encerrar</button></div>`:""}
  ${S.aviso?`<div class="aviso verm">${h(S.aviso)}</div>`:""}
  ${!p.campanha?`<div class="aviso"><b>Escolha a mesa deste personagem.</b> <button class="mini-btn" data-a="ir" data-v="mesa">Escolher a mesa</button></div>`:""}
  ${p.mesa?`<div class="aviso" style="border-color:var(--malva)">Perfil da mesa, recebido em ${dtc(p.mesa.recebido)}. É uma cópia: o que você mudar aqui não chega ao jogador e é trocado quando ele mandar de novo.</div>`:""}
  ${pe.length?`<div class="aviso"><b>Antes da aventura, faltam ${pe.reduce((s,x)=>s+x.n,0)} escolhas.</b> ${h(pe.slice(0,3).map(x=>x.txt).join(" · "))}${pe.length>3?"…":""}<div style="margin-top:8px"><button class="mini-btn" data-a="continuar">Continuar escolhendo</button></div></div>`:""}
  ${exp?`<div class="aviso">Faz mais de uma semana que você não exporta este perfil. <button class="mini-btn" data-a="exportar">Exportar agora</button></div>`:""}
  <div class="mold slots">
   ${lv.filter(s=>s.total).map(s=>`<div class="slotl"><span class="rot">${ord(s.c)} círculo</span>${Array.from({length:s.total},(_,j)=>`<span class="q ${j>=s.livres?"gasto":""}"></span>`).join("")}<span class="cnt">${s.livres}/${s.total}</span></div>`).join("")}
   ${pa?`<div class="slotl"><span class="rot">Pacto ${ord(pa.circ)}</span>${Array.from({length:pa.qtd},(_,j)=>`<span class="q pacto ${j>=pa.qtd-(p.pactoGastos||0)?"gasto":""}"></span>`).join("")}<span class="cnt">${pa.qtd-(p.pactoGastos||0)}/${pa.qtd}</span><span class="nota">voltam no descanso curto</span></div>`:""}
   ${(p.criados||[]).length?`<div class="slotl"><span class="rot">Criados</span>${p.criados.map(c=>`<span class="q criado" title="${ord(c)}"></span>`).join("")}<span class="nota">${p.criados.map(ord).join(", ")} · somem no descanso longo</span></div>`:""}
   ${pts?`<button class="slotl" data-a="pontos" style="width:100%"><span class="rot">Pontos</span><span class="cnt" style="margin-left:0">${p.pontos}/${pts}</span><span class="apoio peq" style="margin-left:auto">tocar para converter ›</span></button>`:""}
   ${!lv.some(s=>s.total)&&!pa?`<span class="apoio peq">Sem espaços de magia.</span>`:""}
  </div>
  <div class="lin"><button class="btn" data-a="descanso" data-v="curto">${ic("fogueira",18)} Curto</button><button class="btn" data-a="descanso" data-v="longo">${ic("lua",18)} Longo</button></div>
  <div class="lin"><button class="btn sec" data-a="ir" data-v="habilidades">Habilidades</button><button class="btn sec" data-a="ir" data-v="extras">Extras</button><button class="btn sec" data-a="ir" data-v="personagem">Personagem</button></div>
  </div>
  <div class="abas">${abas.map(([k,t])=>`<button class="aba ${S.aba===k?"on":""}" data-a="aba" data-v="${k}">${h(t)}</button>`).join("")}<button class="aba" data-a="ir" data-v="como" style="margin-left:auto">?</button><button class="aba" data-a="ir" data-v="filtros">${ic("funil",16)}${nf?" "+nf:""}</button></div>
  <div class="lista">${corpo}</div>`;
};
function filtrar(p, lista){
  const f=S.filtros; if (!Object.keys(f).length) return lista;
  return lista.filter(o=>{ const m=MAGIAS[o.i];
    if (f.c!=null && m.c!==+f.c) return false; if (f.dano && !(m.dano&&m.dano[1]===f.dano)) return false;
    if (f.conc==="sim"&&!m.co) return false; if (f.conc==="nao"&&m.co) return false; if (f.ritual&&!m.ri) return false;
    if (f.tipo==="salva"&&!m.salva) return false; if (f.tipo==="ataque"&&!m.at) return false; if (f.tipo==="cura"&&!m.cura) return false;
    if (f.esc && m.e!==f.esc) return false; if (f.selo && o.tipoSelo!==f.selo) return false; return true; });
}
T.filtros=()=>{
  const f=S.filtros; const chip=(k,v,t)=>`<button class="chip ${String(f[k])===String(v)?"on":""}" data-a="filtro" data-k="${k}" data-v="${h(v)}">${h(t)}</button>`;
  const danos=[...new Set(MAGIAS.filter(m=>m.dano).map(m=>m.dano[1]))].sort(), escolas=[...new Set(MAGIAS.map(m=>m.e))].sort();
  return topo("Filtros", "valem para a lista do painel")+`<div class="col">
  <h3>Círculo</h3><div class="chips">${[0,1,2,3,4,5,6,7,8,9].map(c=>chip("c",c,c===0?"Truque":ord(c))).join("")}</div>
  <h3>Tipo de dano</h3><div class="chips">${danos.map(d=>chip("dano",d,d)).join("")}</div>
  <h3>Como acerta</h3><div class="chips">${chip("tipo","salva","Salvaguarda")}${chip("tipo","ataque","Jogada de ataque")}${chip("tipo","cura","Cura")}</div>
  <h3>Concentração</h3><div class="chips">${chip("conc","sim","Sim")}${chip("conc","nao","Não")}</div>
  <h3>Ritual</h3><div class="chips">${chip("ritual","1","Só rituais")}</div>
  <h3>Escola</h3><div class="chips">${escolas.map(e=>chip("esc",e,e)).join("")}</div>
  <h3>Origem da magia</h3><div class="chips">${chip("selo","classe","Classe")}${chip("selo","sub","Subclasse")}${chip("selo","especie","Espécie")}${chip("selo","antec","Antecedente")}${chip("selo","item","Item")}${chip("selo","mutacao","Mutação")}</div>
  </div><div class="rodape"><div class="lin"><button class="btn" data-a="filtro-limpar">Limpar</button><button class="btn prin" data-a="voltar">Ver magias</button></div></div>`;
};

// carta
T.carta=()=>{
  const p=P(), i=+S.params.i, m=MAGIAS[i], o=Object.assign({i}, S.params.o||{});
  const prepO = p && preparadas(p).find(x=>x.i===i && (!o.extra||x.extra===o.extra));
  const oo = prepO || (p && m.ri && escolhidas(p,"Mago:g").includes(i) ? Object.assign({i, selo:"Mago", tipoSelo:"classe", dono:"Mago", linha:"ritual do Livro de Magias", soRitual:true}, o) : o);
  const ficha=[["Círculo",m.c===0?"Truque":ord(m.c)],["Escola",m.e],["Tempo",m.t],["Alcance",m.a],["Componentes",m.p],["Duração",m.d],["Classes",m.k.join(", ")],["Fonte",`Livro do Jogador 2024, p. ${m.pg}`]];
  const ritualDoLivro = p && !prepO && m.ri && escolhidas(p,"Mago:g").includes(i);
  const podeConj = p && (prepO || ritualDoLivro) && S.params.de!=="escolha";
  const blocoPrep = p && S.params.de!=="escolha" && !(o.extra) && blocos(p).find(b=>b.prep && !b.de && m.c>0 && m.c<=b.max && m.k.includes(b.lista));
  const blocoMagoPrep = p && !o.extra && S.params.de!=="escolha" && escolhidas(p,"Mago:g").includes(i) ? blocos(p).find(b=>b.k==="Mago:p") : null;
  const bp=blocoMagoPrep||blocoPrep; const estaPrep = bp && escolhidas(p,bp.k).includes(i);
  return topo(m.n, `${m.c===0?"Truque":ord(m.c)+" círculo"} · ${m.e}`)+`<div class="col">
  ${oo.selo?`<div class="tg">${selo(oo)}${oo.linha?`<span>${h(oo.linha)}</span>`:""}</div>`:""}
  <div class="mold ficha">${ficha.map(([a,b])=>`<b>${a}</b><span>${h(b)}</span>`).join("")}${m.co?`<b></b><span class="ouro">Concentração</span>`:""}${m.ri?`<b></b><span class="ouro">Ritual (sem espaço, +10 minutos)</span>`:""}</div>
  ${m.r?resumoHtml(m.r):`<div class="apoio">Resumo ainda não escrito. Veja o texto no livro, p. ${m.pg}.</div>`}
  ${p?`<h3>O que rolar</h3><div class="mold col">${oQueRolar(p,oo,m.c,[]).map(l=>`<span>${h(l)}</span>`).join("")}</div>`:""}
  <span class="apoio mini">Ficha e números tirados do Livro do Jogador 2024 por programa${m.r?"; resumo nosso":""} (a conferir). Texto nosso, nunca o do livro.</span>
  </div><div class="rodape">${podeConj?`<button class="btn prin ${disponivel(p,oo)?"":"off"}" data-a="conjurar" data-i="${i}">${disponivel(p,oo)?"Conjurar":"Sem espaço para conjurar"}</button>`:""}
  ${bp?`<button class="btn" data-a="prep-tog" data-i="${i}" data-b="${bp.k}">${estaPrep?"Despreparar":"Preparar"} (${escolhidas(p,bp.k).length}/${bp.alvo})</button>`:""}</div>`;
};

// conjurar: qual espaço
function opcoesDeEspaco(p,o){
  const m=MAGIAS[o.i], out=[];
  if (m.c===0) return [{k:"truque", t:"Truque: não gasta nada"}];
  if (o.vontade) out.push({k:"vontade", t:"À vontade (Invocação): sem espaço"});
  if (gratisDisponivel(p,o)) out.push({k:"gratis", t:"Grátis (1× por descanso longo)"});
  if (o.extra){ const x=p.extras.find(e=>e.id===o.extra); if (x){ if (x.tipo==="item"){ const mm=x.magias.find(z=>z.i===o.i); out.push({k:"item", t:mm.custo==="vontade"?`${x.nome}: à vontade`:`${x.nome}: gasta ${mm.custo} carga(s) (tem ${x.cargas??0})`, off: mm.custo!=="vontade" && (x.cargas||0)<(+mm.custo||1)}); }
    else { if (x.modo==="vontade") out.push({k:"mut", t:`${x.nome}: à vontade`}); else if (x.modo==="longo"||x.modo==="curto") out.push({k:"mut", t:`${x.nome}: ${rotuloModo(x.modo)}`, off:!!x.usada}); } } }
  if (m.ri) out.push({k:"ritual", t:"Como ritual: sem espaço, leva 10 minutos a mais"});
  if (o.soRitual) return out;
  livres(p).forEach(s=>{ if (s.c>=m.c && s.total) out.push({k:"n"+s.c, c:s.c, t:`Espaço de ${ord(s.c)}${s.c>m.c?" (mais forte)":""} · ${s.livres} livre(s)`, off:!s.livres}); });
  const pa=pacto(p); if (pa && pa.circ>=m.c) out.push({k:"pacto", c:pa.circ, t:`Espaço de Pacto (${ord(pa.circ)}) · ${pa.qtd-(p.pactoGastos||0)} livre(s)`, off:pa.qtd-(p.pactoGastos||0)<=0});
  (p.criados||[]).forEach((c,j)=>{ if (c>=m.c) out.push({k:"criado"+j, c, t:`Espaço criado de ${ord(c)} (some no descanso longo)`}); });
  return out;
}
T.conjurar=()=>{
  const p=P(), o=S.params.o, m=MAGIAS[o.i], ops=opcoesDeEspaco(p,o), sel=S.params.esp;
  return topo("Conjurar", h(m.n))+`<div class="col"><span class="sc">Qual espaço?</span>
  ${ops.map(x=>`<button class="row ${x.off?"apag":""}" data-a="esp" data-v="${x.k}" ${x.off?"disabled":""}><span class="check ${sel===x.k?"on":""}">${sel===x.k?ic("check",14):""}</span><span class="meio"><span class="nome">${h(x.t)}</span></span></button>`).join("")}
  ${sel&&sel.startsWith("n")&&+sel.slice(1)>m.c&&m.sobe?`<span class="apoio peq">No ${ord(+sel.slice(1))}: ${h(oQueRolar(p,o,+sel.slice(1),[])[0])}</span>`:""}
  </div><div class="rodape"><button class="btn prin ${sel?"":"off"}" data-a="esp-ok">${temMeta(p)?"Próximo: Metamagia":"Conjurar"}</button></div>`;
};
function temMeta(p){ return nivelDe(p,"Feiticeiro")>=2 && (p.resp["Feiticeiro.meta"]||[]).length>0; }
T.meta=()=>{
  const p=P(), o=S.params.o, m=MAGIAS[o.i], esc=S.params.meta||[]; const conhecidas=p.resp["Feiticeiro.meta"]||[];
  const limite = (p.inata && nivelDe(p,"Feiticeiro")>=7) ? 2 : 1; const custo=esc.reduce((s,n)=>s+(METAMAGIAS.find(x=>x.n===n)||{}).custo,0);
  const principais=esc.filter(n=>!(METAMAGIAS.find(x=>x.n===n)||{}).soma).length;
  return topo("Metamagia", h(m.n))+`<div class="col"><span class="apoio peq">Pontos: ${p.pontos}. Limite: ${limite} por magia${limite===2?" (Feitiçaria Encarnada com a Inata ativa)":""}; Buscadora e Potencializada somam com outra.</span>
  ${METAMAGIAS.filter(x=>conhecidas.includes(x.n)).map(x=>{ const on=esc.includes(x.n); const bloq=!on && ((!x.soma && principais>=limite) || custo+x.custo>p.pontos);
   return `<button class="row ${bloq?"apag":""}" data-a="meta-esc" data-v="${h(x.n)}" ${bloq?"disabled":""}><span class="check ${on?"on":""}">${on?ic("check",14):""}</span><span class="meio"><span class="nome">${h(x.n)} <span class="ouro peq">${x.custo} pt</span></span><span class="apoio peq">${h(x.r)}</span></span></button>`;}).join("")}
  <span class="ouro">Gasta ${custo} ponto(s) · sobram ${p.pontos-custo}</span></div>
  <div class="rodape"><button class="btn prin" data-a="meta-ok">${esc.length?"Próximo: confirmar":"Sem Metamagia"}</button></div>`;
};
T.rolar=()=>{
  const p=P(), r=S.params; const m=MAGIAS[r.o.i];
  return topo("O que rolar", h(m.n)+(r.circ&&m.c?` · ${ord(r.circ)} círculo`:""))+`<div class="col"><div class="mold col">${oQueRolar(p,r.o,r.circ,r.meta).map((l,j)=>`<span class="${j===0?"rolar":""}">${h(l)}</span>`).join("")}</div>
  ${r.meta&&r.meta.length?`<span class="apoio">Metamagia: ${h(r.meta.join(", "))}</span>`:""}
  <span class="apoio peq">O Grimório não rola dados: role os seus.</span></div>
  <div class="rodape"><button class="btn prin" data-a="painel">Fechar</button></div>`;
};

// descanso
T.resumo=()=>{
  const p=P(), r=S.params, L=(n)=>nivelDe(p,n);
  const trocam=p.classes.filter(c=>["Clérigo","Druida","Mago","Guardião","Paladino"].includes(c.cls));
  let extra="";
  if (r.tipo==="curto"){
    if (L("Mago") && restantes(p,"recArcana")>0){ const lim=Math.ceil(L("Mago")/2), sel=r.rec||[]; const soma=sel.reduce((s,c)=>s+c,0);
      const gastos=livres(p).filter(s=>s.c<6&&s.total-s.livres>0);
      extra+=`<div class="mold col"><span class="sc">Recuperação Arcana</span><span class="apoio peq">Escolha espaços gastos que somem até ${lim} círculos (nenhum de 6º ou mais). 1× até o descanso longo. ${soma}/${lim}</span>
      <div class="chips">${gastos.map(s=>Array.from({length:s.total-s.livres},(_,j)=>{ const usados=sel.filter(c=>c===s.c).length; const on=j<usados; return `<button class="chip ${on?"on":""}" data-a="rec-tog" data-c="${s.c}" data-on="${on?1:0}" ${!on&&soma+s.c>lim?"disabled":""}>${ord(s.c)}</button>`;}).join("")).join("")||`<span class="apoio">Nenhum espaço gasto.</span>`}</div>
      ${sel.length?`<button class="btn" data-a="rec-ok">Recuperar e fechar</button>`:""}</div>`; }
    if (L("Feiticeiro")>=5 && restantes(p,"restauracao")>0) extra+=`<div class="mold col"><span class="sc">Restauração Feiticeira</span><span class="apoio peq">Recupera até ${Math.floor(L("Feiticeiro")/2)} Pontos de Feitiçaria, 1× até o descanso longo.</span><button class="btn" data-a="restaurar">Recuperar pontos</button></div>`;
    if (L("Mago")>=5) extra+=`<div class="mold col"><span class="sc">Memorizar Magia</span><span class="apoio peq">Troque 1 magia preparada por outra do grimório.</span><button class="btn" data-a="trocar-prep" data-v="Mago:p">Trocar 1 magia preparada</button></div>`;
  } else if (trocam.length){
    extra+=`<div class="mold col"><span class="sc">Alterar magias preparadas</span>${trocam.map(c=>`<button class="btn" data-a="trocar-prep" data-v="${c.cls}:p">${c.cls}: ${c.cls==="Mago"?"preparar do grimório":c.troca==="longo1"||["Guardião","Paladino"].includes(c.cls)?"trocar 1":"trocar quantas quiser"}</button>`).join("")}</div>`;
  }
  return topo(r.tipo==="curto"?"Descanso curto":"Descanso longo", "o que voltou")+`<div class="col"><div class="mold col">${r.voltou.map(l=>`<span>${h(l)}</span>`).join("")||"<span>Nada de magia volta neste descanso.</span>"}</div>${extra}</div>
  <div class="rodape"><button class="btn prin" data-a="painel">Manter como está</button></div>`;
};

// subir de nível
T.subir=()=>{
  const p=P(); const podeAdd=p.classes.length<2;
  return topo("Subir de nível", `nível ${nivelTotal(p)} → ${nivelTotal(p)+1}`)+`<div class="col"><span class="sc">Qual classe sobe?</span>
  ${p.classes.map((c,ix)=>`<button class="row" data-a="sobe" data-ix="${ix}"><span class="lv">${c.nivel+1}</span><span class="meio"><span class="nome">${h(c.cls)} ${c.nivel} → ${c.nivel+1}</span><span class="apoio peq">${h(ganhos(p,ix).slice(0,2).join(" · ")||"nada muda na magia")}</span></span></button>`).join("")}
  ${podeAdd?`<h3>Ou começar uma 2ª classe</h3><select data-a="sobe-nova"><option value="">Escolher a nova classe…</option>${Object.keys(CLASSES).filter(k=>!classeDe(p,k)).map(k=>`<option>${k}</option>`).join("")}</select>`:""}</div>`;
};
function ganhos(p,ix,nova){
  const c= nova ? {cls:nova, nivel:0} : p.classes[ix]; const def=CLASSES[c.cls], L=c.nivel, N=L+1, g=[];
  if (def.tipo==="nenhum") return g;
  const ant=Object.assign(clone(p)), dep=clone(p);
  if (nova) dep.classes.push({cls:nova,sub:"",nivel:1}); else dep.classes[ix].nivel=N;
  if (def.truq && (!L || def.truq[N-1]>def.truq[L-1])) g.push(`+${def.truq[N-1]-(L?def.truq[L-1]:0)} truque(s)`);
  if (def.prep && (!L || def.prep[N-1]>def.prep[L-1])) g.push(`+${def.prep[N-1]-(L?def.prep[L-1]:0)} preparada(s)`);
  if (c.cls==="Mago") g.push(`+${L?2:6} magias no Livro de Magias`);
  const a=espacosMax(ant), b=espacosMax(dep); const dif=b.map((v,j)=>v-(a[j]||0)).map((d,j)=>d>0?`+${d} espaço de ${ord(j+1)}`:null).filter(Boolean); g.push(...dif);
  if (c.cls==="Bruxo"){ const pa=CLASSES.Bruxo; if (!L || pa.pactoCirc[N-1]>pa.pactoCirc[L-1]) g.push(`Pacto sobe para ${ord(pa.pactoCirc[N-1])}`); if (!L||pa.pactoQtd[N-1]>pa.pactoQtd[L-1]) g.push(`${pa.pactoQtd[N-1]} espaços de Pacto`); if (!L||pa.invoc[N-1]>pa.invoc[L-1]) g.push(`+${pa.invoc[N-1]-(L?pa.invoc[L-1]:0)} invocação(ões)`); }
  if (c.cls==="Feiticeiro" && N>=2) g.push(`${N} Pontos de Feitiçaria`);
  if (c.cls==="Feiticeiro" && nMetamagias(N)>nMetamagias(L)) g.push(`+${nMetamagias(N)-nMetamagias(L)} Metamagias`);
  const mxA=L?circuloMax(c.cls,L):0, mxB=circuloMax(c.cls,N); if (mxB>mxA) g.push(`agora prepara até o ${ord(mxB)} círculo`);
  if (N===3 && SUBCLASSES[c.cls]) g.push("escolhe a subclasse");
  return g;
}
T.ganhou=()=>{
  const p=P(), r=S.params; const c=r.nova?{cls:r.nova,nivel:0}:p.classes[r.ix]; const g=ganhos(p,r.ix,r.nova);
  const troca={nivel:"Você pode trocar 1 magia (e 1 truque) da classe.",longo:"A troca das preparadas é no descanso longo.",longo1:"A troca é de 1 preparada no descanso longo.",grimorio:"O Mago troca 1 truque no descanso longo."}[CLASSES[c.cls].troca]||"";
  return topo(`${c.cls} ${c.nivel} → ${c.nivel+1}`, "o que muda na magia")+`<div class="col"><div class="mold col">${g.map(x=>`<span>${h(x)}</span>`).join("")||"<span>Nada muda na magia.</span>"}</div>${troca?`<span class="apoio peq">${troca}</span>`:""}
  ${pendencias(p).length?`<div class="aviso">Ainda falta escolher coisas do nível anterior: elas aparecem primeiro na escolha.</div>`:""}</div>
  <div class="rodape"><button class="btn prin" data-a="sobe-ok">Subir e escolher as novas</button></div>`;
};

// habilidades e pontos
T.habilidades=()=>{
  const p=P(), R=recursos(p);
  const linha=(r,botoes)=>`<div class="mold col"><span class="sc">${h(r.nome)} <span class="ouro">${restantes(p,r.k)}/${r.max}</span></span>${botoes||""}</div>`;
  let out="";
  for (const r of R){
    if (r.k==="inata") out+=linha(r,`<span class="apoio peq">1 minuto: CD +1 e Vantagem nos ataques das magias de Feiticeiro.</span>${p.inata?`<button class="btn" data-a="inata-fim">Encerrar</button>`:`<button class="btn ${restantes(p,"inata")>0||(nivelDe(p,"Feiticeiro")>=7&&p.pontos>=2)?"":"off"}" data-a="inata">${restantes(p,"inata")>0?"Ativar":"Ativar por 2 pontos (Feitiçaria Encarnada)"}</button>`}`);
    else if (r.k==="furia") out+=linha(r, p.furia?`<button class="btn" data-a="furia-fim">Sair da Fúria</button>`:`<button class="btn ${restantes(p,"furia")>0?"":"off"}" data-a="furia">Em Fúria</button>`);
    else if (r.k==="astucia") out+=linha(r,`<span class="apoio peq">Rito de 1 minuto: recupera metade dos espaços de Pacto (para cima).</span><button class="btn ${restantes(p,"astucia")>0&&p.pactoGastos>0?"":"off"}" data-a="astucia">Usar Astúcia Mágica</button>`);
    else if (["canalizar","canalizarP","forma"].includes(r.k)) out+=linha(r,`<span class="apoio peq">Volta 1 no descanso curto e todos no longo.</span><button class="btn ${restantes(p,r.k)>0?"":"off"}" data-a="usar" data-k="${r.k}">Usar 1</button>`);
    else if (r.k==="marca") out+=linha(r,`<span class="apoio peq">Usado pelo Conjurar da Marca do Predador ("Grátis").</span>`);
    else out+=linha(r);
  }
  if (pontosMax(p)) out=`<button class="btn" data-a="pontos">Pontos de Feitiçaria: ${p.pontos}/${pontosMax(p)}</button>`+out;
  return topo("Habilidades", h(descClasses(p)))+`<div class="col">${out||`<div class="vazio">Nenhuma habilidade com usos nesta versão.</div>`}<span class="apoio mini">Protótipo: só as habilidades com usos. A lista completa por classe vem na próxima versão.</span></div>`;
};
T.pontos=()=>{
  const p=P(), L=nivelDe(p,"Feiticeiro"), mx=pontosMax(p);
  const gastaveis=livres(p).filter(s=>s.livres>0);
  return topo("Pontos de Feitiçaria", `${p.pontos}/${mx}`)+`<div class="col">
  <div class="mold col"><span class="sc">Espaço → pontos</span><span class="apoio peq">Sem ação. Ganha pontos iguais ao círculo, nunca acima de ${mx}.</span><div class="chips">${gastaveis.map(s=>`<button class="chip" data-a="esp-pts" data-c="${s.c}" ${p.pontos>=mx?"disabled":""}>${ord(s.c)} → +${Math.min(s.c,mx-p.pontos)}</button>`).join("")||`<span class="apoio">Nenhum espaço livre.</span>`}</div></div>
  <div class="mold col"><span class="sc">Pontos → espaço</span><span class="apoio peq">Ação Bônus. O espaço criado some no descanso longo.</span><div class="chips">${Object.entries(CUSTO_CRIAR).map(([c,[custo,min]])=>`<button class="chip" data-a="pts-esp" data-c="${c}" ${L<min||p.pontos<custo?"disabled":""}>${ord(+c)} · ${custo} pts${L<min?` (nível ${min})`:""}</button>`).join("")}</div></div>
  </div><div class="rodape"><button class="btn prin" data-a="painel">Voltar ao painel</button></div>`;
};

// extras (item mágico / mutação)
T.extras=()=>{
  const p=P(), X=p.extras||[];
  return topo("Magias extras", "item mágico, mutação")+`<div class="col">${X.length?X.map(x=>`<div class="mold col"><div class="lin" style="align-items:center"><span class="sc" style="flex:1">${h(x.nome)} <span class="og ${x.tipo==="item"?"selo-item":"selo-mutacao"}">${x.tipo==="item"?"ITEM":"MUTAÇÃO"}</span></span></div>
   <span class="apoio peq">${x.tipo==="item"?`Cargas ${x.cargas??"—"}/${x.cargasMax??"—"} · voltam: ${h(x.volta||"não sei")}`:h(rotuloModo(x.modo))+(x.usada?" · usada":"")}${x.regra?" · "+h(x.regra):""}</span>
   <span class="peq">${(x.magias||[]).map(m=>h(MAGIAS[m.i].n)+(x.tipo==="item"?` (${m.custo==="vontade"?"à vontade":m.custo+" carga"})`:"")).join(", ")||"sem magia"}</span>
   <div class="lin">${x.tipo==="item"&&x.cargasMax?`<button class="mini-btn" data-a="recarregar" data-id="${x.id}">Recuperar cargas</button>`:""}<button class="mini-btn" data-a="editar-extra" data-id="${x.id}">Editar</button><button class="mini-btn" data-a="apagar-extra" data-id="${x.id}" style="color:#e08a8a">Apagar</button></div></div>`).join(""):`<div class="vazio">Nenhuma magia extra. Itens e mutações que o mestre der aparecem aqui.</div>`}
  <div class="lin"><button class="btn" data-a="novo-extra" data-v="item">${ic("mais",16)} Item mágico</button><button class="btn" data-a="novo-extra" data-v="mutacao">${ic("mais",16)} Mutação</button></div>
  <span class="apoio mini">Magias de talentos (fora o Iniciado em Magia do antecedente): próxima versão.</span></div>`;
};
T.extra=()=>{
  const x=S.params.x, it=x.tipo==="item";
  return topo(it?"Item mágico":"Mutação", S.params.novo?"novo":"editar")+`<div class="col">
  <div class="campo"><label>${it?"Nome do item":"De onde vem a magia"}</label><input data-a="x-nome" value="${h(x.nome)}" placeholder="${it?"Ex.: Anel do Corvo":"Ex.: Marca da Praga"}"></div>
  ${it?`<div class="lin"><div class="campo"><label>Cargas agora</label><input type="number" data-a="x-cargas" value="${h(x.cargas??"")}"></div><div class="campo"><label>Máximo</label><input type="number" data-a="x-max" value="${h(x.cargasMax??"")}"></div></div>
   <div class="campo"><label>Quando as cargas voltam</label><select data-a="x-volta">${["ao amanhecer","descanso curto","descanso longo","não voltam","não sei"].map(v=>`<option ${x.volta===v?"selected":""}>${v}</option>`).join("")}</select></div>`
  :`<div class="campo"><label>Como conjura</label><select data-a="x-modo">${["longo","curto","espaco","vontade"].map(v=>`<option value="${v}" ${x.modo===v?"selected":""}>${rotuloModo(v)}</option>`).join("")}</select></div>
   <div class="campo"><label>Regra da mesa (livre)</label><input data-a="x-regra" value="${h(x.regra||"")}" placeholder="Ex.: bloqueada à noite"></div>`}
  <div class="campo"><label>Atributo da magia</label><select data-a="x-atr">${["INT","SAB","CAR"].map(a=>`<option value="${a}" ${x.atr===a?"selected":""}>${NOMES_ATR[a]}</option>`).join("")}</select></div>
  <h3>Magias</h3>${(x.magias||[]).map((m,j)=>`<div class="row"><span class="meio"><span class="nome">${h(MAGIAS[m.i].n)}</span></span>${it?`<select data-a="x-custo" data-j="${j}" style="width:130px">${["1","2","3","vontade"].map(v=>`<option value="${v}" ${m.custo===v?"selected":""}>${v==="vontade"?"à vontade":v+" carga"}</option>`).join("")}</select>`:""}<button class="mini-btn" data-a="x-tirar" data-j="${j}">Tirar</button></div>`).join("")}
  <input data-a="x-busca" list="todas-magias" placeholder="Digite o nome da magia para adicionar"><datalist id="todas-magias">${MAGIAS.map(m=>`<option value="${h(m.n)}">`).join("")}</datalist>
  </div><div class="rodape"><button class="btn prin ${x.nome?"":"off"}" data-a="x-salvar">Salvar</button></div>`;
};

// personagem
T.personagem=()=>{
  const p=P(); const resp=perguntas(p).map(q=>`${q.txt.replace(/\?.*$/,"?")} <b>${h(q.sub?(classeDe(p,q.cls)||{}).sub||"ainda não sei":q.tela?(p.resp[q.k]||[]).join(", ")||"faltam":(p.resp[q.k]&&p.resp[q.k]!=="?"?p.resp[q.k]:"ainda não sei"))}</b>`);
  return topo("Personagem", h(p.nome))+`<div class="col">
  <div class="mold col"><div class="lin" style="align-items:center"><span style="flex:3">${h(p.nome)}<br><span class="apoio peq">${h(descClasses(p))}</span></span><button class="mini-btn" data-a="editar" data-v="c1" style="flex:1">Mudar</button></div></div>
  <div class="mold col"><div class="lin" style="align-items:center"><span style="flex:3">Mesa: <b>${h(nomeMesa(p.campanha))}</b>${p.campanha?`<br><span class="apoio peq">Travada. Só o mestre troca.</span>`:""}</span><button class="mini-btn" data-a="ir" data-v="mesa" style="flex:1">${p.campanha?"Trocar (mestre)":"Escolher"}</button></div></div>
  <div class="mold col"><div class="lin" style="align-items:center"><span style="flex:3">${h(p.especieOpcao||p.especie||"Espécie: —")} · ${h(p.antecedente||"Antecedente: —")}</span><button class="mini-btn" data-a="editar" data-v="c2" style="flex:1">Mudar</button></div></div>
  <div class="mold col"><div class="lin" style="align-items:center"><span style="flex:3">${Object.keys(NOMES_ATR).map(a=>`${a} ${p.atributos[a]}`).join(" · ")}<br><span class="ouro peq">${cdsTexto(p)}</span></span><button class="mini-btn" data-a="editar" data-v="c3" style="flex:1">Mudar</button></div></div>
  <div class="mold col"><span class="sc">Perguntas do personagem</span>${resp.map(r=>`<span class="peq">${r}</span>`).join("")||"<span class='apoio'>Nenhuma.</span>"}<button class="mini-btn" data-a="editar" data-v="c4">Rever respostas</button></div>
  ${p.mesa?`<div class="aviso" style="border-color:var(--malva)">Perfil da mesa, recebido em ${dtc(p.mesa.recebido)}.</div>`:`<button class="btn prin" data-a="enviar-mestre">Enviar para o mestre (WhatsApp)</button>${navigator.share?`<button class="btn sec" data-a="enviar-outro">Enviar para o mestre por outro app</button>`:""}`}
  <button class="btn" data-a="exportar">Exportar perfil (arquivo)</button><button class="btn sec" data-a="copiar-perfil">Copiar o perfil (para outro aparelho)</button>
  <span class="apoio peq">${p.exportadoEm?"Última vez que saiu do aparelho: "+dtc(p.exportadoEm):"Nunca saiu deste aparelho."}${p.mesa?"":" Mudou o personagem? Mande de novo para o mestre."}</span>
  <div class="sp"></div><button class="btn perigo" data-a="apagar-perfil">Apagar perfil</button></div>`;
};

// ---------- janela e toast ----------
function htmlModal(){
  const m=S.modal; if (!m) return "";
  const bts = m.botoes ? m.botoes.map((b,j)=>`<button class="btn ${b.cls||""}" data-a="m-bt" data-j="${j}">${h(b.t)}</button>`).join("") : `<button class="btn ${m.okCls||"prin"}" data-a="m-ok">${h(m.ok||"Sim")}</button>`;
  return `<div class="veu" data-a="m-fundo"><div class="janela" role="dialog" aria-modal="true">${m.enfase?`<div class="enfase">${h(m.enfase)}</div>`:`<h2>${h(m.tit)}</h2>`}${m.txt?`<div>${h(m.txt)}</div>`:""}${m.sub?`<div class="apoio peq">${h(m.sub)}</div>`:""}${bts}${m.cancel!==false?`<button class="btn sec" data-a="m-cancel">${h(m.cancel||"Voltar")}</button>`:""}</div></div>`;
}
function htmlToast(){
  const d=desfazerValido(); const msg=S.msg;
  if (d) return `<div class="toast"><span class="meio">${h(d.texto)}</span><button class="mini-btn" data-a="desfazer">Desfazer</button><span class="apoio mini" data-seg>${Math.ceil((d.ate-Date.now())/1000)} s</span></div>`;
  if (msg) return `<div class="toast"><span class="meio">${h(msg)}</span><button class="mini-btn" data-a="msg-ok">OK</button></div>`;
  return "";
}

// ---------- tema: cada mesa tem o seu visual; telas sem personagem ficam neutras ----------
function temaAtual(){
  if (["perfis","colar","dica"].includes(S.tela)) return "neutro";
  const p=(FLUXOS[S.tela]==="criar" && S.r) ? S.r : P();
  if (!p) return "neutro";
  const m=MESAS.find(m=>m.id===p.campanha);
  return (m&&m.tema)||"trevas";
}

// ---------- render ----------
function render(){
  const app=document.getElementById("app");
  if (S.falha){ app.innerHTML=`<div class="falha"><h2 class="sc">Algo deu errado</h2><p>O Grimório encontrou um erro que não esperava. Seus perfis continuam guardados. Para garantir, exporte agora.</p>
    <button class="btn prin" data-a="falha-exp">Exportar todos os perfis</button><button class="btn" data-a="falha-copiar">Copiar o erro</button><button class="btn sec" data-a="falha-ok">Tentar continuar</button><pre>${h(S.falha)}</pre></div>`; return; }
  document.documentElement.dataset.tema=temaAtual();
  const fn=T[S.tela]||T.perfis;
  app.innerHTML = (S.novaVersao?`<button class="nova-versao" data-a="atualizar-app">Nova versão do Grimório · toque para atualizar</button>`:"") + fn() + (S.tela==="perfis"?`<div class="versao">Grimório · versão ${VERSAO}</div>`:"") + htmlModal() + htmlToast();
  const chave=S.tela+"|"+(S.modal?1:0); if (chave!==S.ultimaChave){ S.renderEm=performance.now(); S.ultimaChave=chave; } S.travado=false;
  // "Ainda está ativa?" ao abrir numa noite nova
  const p=P();
  if (S.tela==="painel" && p && S.novaSessao && (p.inata||p.furia) && !S.perguntouAtiva[p.id] && !S.modal){
    S.perguntouAtiva[p.id]=true;
    const qual=[p.inata?"Feitiçaria Inata":null,p.furia?"Fúria":null].filter(Boolean).join(" e ");
    modal({tit:"Ainda está ativa?", txt:`${qual} ficou ligada desde a última vez que você abriu o Grimório.`, botoes:[{t:"Sim, continua", cls:"", fn:fecharModal},{t:"Não, encerrar", cls:"prin", fn:()=>{ S.modal=null; p.inata=false; p.furia=false; salvar(p); render(); }}], cancel:false});
  }
}

// ---------- ações ----------
const A={};
A["atualizar-app"]=()=>{ location.reload(); };
document.addEventListener("click",(e)=>{
  const el=e.target.closest("[data-a]"); if (!el || el.disabled) return;
  const a=el.dataset.a; if (el.tagName==="INPUT"||el.tagName==="SELECT") return;
  if (a==="m-fundo" && e.target!==el) return;
  if (performance.now()-S.renderEm<300) return;          // o 2º toque não cai na tela nova
  if (S.travado) return;                                   // toque duplo
  if (/^(m-ok|m-bt|esp-ok|meta-ok|sobe-ok|c5-ok|x-salvar|esp-pts|pts-esp|rec-ok|restaurar|astucia|usar|inata|furia)$/.test(a)) S.travado=true;
  (A[a]||(()=>{}))(el,e);
});
document.addEventListener("input",(e)=>{ const el=e.target.closest("[data-a]"); if (el && A[el.dataset.a+":in"]) A[el.dataset.a+":in"](el); });
document.addEventListener("change",(e)=>{ const el=e.target.closest("[data-a]"); if (el && A[el.dataset.a+":ch"]) A[el.dataset.a+":ch"](el); });

A.voltar=()=>voltar();
A.sair=()=>sairDoFluxo();
A["m-ok"]=()=>{ const m=S.modal; if (m&&m.acao) m.acao(); else fecharModal(); };
A["m-bt"]=(el)=>{ const b=S.modal.botoes[+el.dataset.j]; b.fn(); };
A["m-cancel"]=()=>fecharModal();
A["m-fundo"]=()=>{ if (S.modal && S.modal.cancel!==false) fecharModal(); };
A["msg-ok"]=()=>{ S.msg=null; S.msgAte=0; render(); };
A.desfazer=()=>desfazer();
A.instalar=async()=>{ if (!pedidoInstalar) return; pedidoInstalar.prompt(); try{ await pedidoInstalar.userChoice; }catch(e){} pedidoInstalar=null; render(); };
A["ver-dica"]=()=>ir("dica");
A["falha-ok"]=()=>{ S.falha=null; S.modal=null; irPerfis(); };
A["falha-exp"]=()=>{ const f=S.falha; S.falha=null; exportar(D.ordem); S.falha=f; render(); };
A["falha-copiar"]=()=>{ try{ navigator.clipboard.writeText(S.falha); }catch(e){} };
A.painel=()=>irPainel();
A.ir=(el)=>ir(el.dataset.v);
A.aba=(el)=>{ S.aba=el.dataset.v; render(); };

// perfis
A.abrir=(el)=>{ S.pid=el.dataset.id; S.aba="prep"; S.aviso=null; irPainel(); };
A.novo=()=>{
  const r=lerRascunho();
  if (r && r.r){ modal({tit:"Continuar o personagem que você estava criando?", txt:r.r.nome?`"${r.r.nome}" ficou pela metade.`:"Um personagem ficou pela metade.", botoes:[{t:"Continuar", cls:"prin", fn:()=>{ S.modal=null; S.r=r.r; S.sujo=true; S.pilha=[{tela:"perfis",params:{}}]; trocar(FLUXOS[r.tela]==="criar"?r.tela:"c1"); }},{t:"Começar do zero", cls:"", fn:()=>{ S.modal=null; apagarRascunho(); S.r=novoPerfil(); ir("c1"); }}], cancel:"Voltar"}); return; }
  S.r=novoPerfil(); S.sujo=false; ir("c1");
};
A.importar=()=>{
  // sem filtro de tipo: no celular, o .json que veio pelo WhatsApp às vezes aparece como "documento" e ficaria apagado
  let i=document.getElementById("arq-importar");
  if (!i){ i=document.createElement("input"); i.type="file"; i.id="arq-importar"; i.style.display="none"; document.body.appendChild(i);
    i.addEventListener("change",()=>{ const f=i.files&&i.files[0]; i.value=""; if (f) importarArquivo(f); }); }
  i.click();
};
A["exportar-todos"]=()=>exportar(D.ordem);
A.exportar=()=>exportar([S.pid]);
A["copiar-perfil"]=async()=>{ const p=P(); try{ await navigator.clipboard.writeText(linkDoPerfil(p,"perfil")); marcarExportado(p); S.msg="Link do perfil copiado. No outro aparelho: Grimório → Colar perfil copiado."; }catch(e){ S.msg="Não consegui copiar. Use Exportar perfil (arquivo)."; } render(); };
A["enviar-mestre"]=()=>{ const p=P(); window.open("https://wa.me/?text="+encodeURIComponent(mensagemMestre(p)),"_blank"); marcarExportado(p); S.msg="No WhatsApp, escolha o mestre e envie."; render(); };
A["enviar-outro"]=()=>{ const p=P(); navigator.share({title:"Grimório: "+(p.nome||""), text:mensagemMestre(p)}).then(()=>{ marcarExportado(p); render(); }).catch(()=>{}); };
A["mesa-esc"]=(el)=>{ const s=document.querySelector('[data-a="mesa-senha"]'), senha=s?s.value:""; S.params.esc=el.dataset.v; render(); const s2=document.querySelector('[data-a="mesa-senha"]'); if (s2) s2.value=senha; };
A["mesa-ok"]=()=>{ const p=P(); if (!p) return; const esc=S.params.esc||p.campanha;
  if (!esc){ S.msg="Escolha a mesa."; render(); return; }
  if (p.campanha){ const s=(document.querySelector('[data-a="mesa-senha"]')||{}).value||"";
    if (sha256("grimorio:"+s)!==SENHA_MESTRE){ S.msg="Senha do mestre errada."; render(); return; }
    if (esc===p.campanha){ S.msg="A mesa continua a mesma."; render(); return; } }
  p.campanha=esc; salvar(p); S.msg=`${p.nome||"Perfil"} agora é da mesa ${nomeMesa(esc)}.`; voltar(); };
A["colar-ok"]=()=>{ const t=(document.querySelector('[data-a="colar-txt"]')||{}).value||""; if (importarTexto(t)) { if (!S.modal) irPerfis(); else { S.pilha=[]; S.pid=null; S.tela="perfis"; S.params={}; render(); } } };

// criação
function mexeu(){ S.sujo=true; if (!S.params.edicao) guardarRascunho(); }
A["c-nome:in"]=(el)=>{ S.r.nome=el.value; mexeu(); };
A["c-cls"]=(el)=>{ const ix=+el.dataset.ix, v=el.dataset.v; if (S.r.classes.some((c,j)=>j!==ix&&c.cls===v)){ S.msg="Essa classe já está no personagem."; render(); return; } S.r.classes[ix].cls=v; S.r.classes[ix].sub=""; mexeu(); render(); };
A["c-niv"]=(el)=>{ const c=S.r.classes[+el.dataset.ix]; const n=c.nivel+(+el.dataset.d); const tot=nivelTotal(S.r)+(+el.dataset.d); if (n<1||tot>20) return; c.nivel=n; if (n<3) c.sub=""; mexeu(); render(); };
A["c-sub:ch"]=(el)=>{ S.r.classes[+el.dataset.ix].sub=el.value; mexeu(); };
A["c-add"]=()=>{ if (nivelTotal(S.r)>=20) return; const livre=Object.keys(CLASSES).find(k=>!S.r.classes.some(c=>c.cls===k)); S.r.classes.push({cls:livre,sub:"",nivel:1}); mexeu(); render(); };
A["c-tirar"]=(el)=>{ S.r.classes.splice(+el.dataset.ix,1); mexeu(); render(); };
A["c-mesa"]=(el)=>{ S.r.campanha=el.dataset.v; mexeu(); render(); };
A["c1-ok"]=()=>{ if (!S.params.edicao && !S.r.campanha){ S.msg="Escolha a sua mesa."; render(); return; } if (!S.r.nome.trim()){ S.msg="Dê um nome ao personagem."; render(); return; } if (S.params.edicao) return salvarEdicao(); ir("c2",{}); };
A["c-esp:ch"]=(el)=>{ S.r.especie=el.value; S.r.especieOpcao=""; mexeu(); render(); };
A["c-esp-txt:in"]=(el)=>{ S.r.especie=el.value||"__outra"; mexeu(); };
A["c-espop"]=(el)=>{ S.r.especieOpcao=el.dataset.v; mexeu(); render(); };
A["c-atresp"]=(el)=>{ S.r.atrEspecie=el.dataset.v; mexeu(); render(); };
A["c-ant:ch"]=(el)=>{ S.r.antecedente=el.value; const an=ANTECEDENTES[el.value]; if (an&&an.iniciado&&!S.r.atrIniciado) S.r.atrIniciado=an.iniciado==="Mago"?"INT":"SAB"; mexeu(); render(); };
A["c-ant-txt:in"]=(el)=>{ S.r.antecedente=el.value||"__outro"; mexeu(); };
A["c-atrini"]=(el)=>{ S.r.atrIniciado=el.dataset.v; mexeu(); render(); };
A["c2-ok"]=()=>{ const r=S.r; if (r.especie==="__outra") r.especie=""; if (r.antecedente==="__outro") r.antecedente="";
  const es=ESPECIES[r.especie]; if (es&&es.opcoes&&!r.especieOpcao){ S.msg="Escolha a linhagem ou o legado (ou outra espécie)."; render(); return; }
  if (S.params.edicao) return salvarEdicao(); ir("c3",{}); };
A["c-atr:in"]=(el)=>{ const v=Math.max(1,Math.min(30,parseInt(el.value)||0)); S.r.atributos[el.dataset.v]=el.value===""?"":v; mexeu(); const box=document.querySelector(".mold"); };
A["c-atr:ch"]=()=>render();
A["c-cd:in"]=(el)=>{ S.r.cdManual=el.value; if (!S.r.cdManualAtr) S.r.cdManualAtr=document.querySelector('[data-a="c-cdatr"]').value; mexeu(); };
A["c-cdatr:ch"]=(el)=>{ S.r.cdManualAtr=el.value; mexeu(); render(); };
A["c3-ok"]=()=>{ for (const a in S.r.atributos){ const v=+S.r.atributos[a]; if (!v||v<1||v>30){ S.msg=`${NOMES_ATR[a]} precisa ser um número de 1 a 30.`; render(); return; } } if (S.params.edicao) return salvarEdicao(); ir("c4",{}); };
A["c-resp"]=(el)=>{ const k=el.dataset.k, v=el.dataset.v;
  if (k.startsWith("sub.")){ const c=classeDe(S.r,k.slice(4)); c.sub=v==="?"?"":v; } else S.r.resp[k]=v;
  mexeu(); render(); };
A["ir-metamagia"]=()=>ir("metamagia",{edicao:S.params.edicao});
A["ir-invocacoes"]=()=>ir("invocacoes",{edicao:S.params.edicao});
A["meta-tog"]=(el)=>{ const p=S.r||P(); const n=el.dataset.v, l=p.resp["Feiticeiro.meta"]=p.resp["Feiticeiro.meta"]||[], mx=nMetamagias(nivelDe(p,"Feiticeiro"));
  const j=l.indexOf(n); if (j>=0) l.splice(j,1); else if (l.length<mx) l.push(n); else { S.msg=`Você escolhe ${mx}. Tire uma para trocar.`; } if (S.r) mexeu(); else salvar(p); render(); };
A["inv-tog"]=(el)=>{ const p=S.r||P(); const n=el.dataset.v, l=p.resp["Bruxo.invoc"]=p.resp["Bruxo.invoc"]||[], mx=nInvocacoes(nivelDe(p,"Bruxo"));
  const j=l.indexOf(n); if (j>=0){ l.splice(j,1); INVOCACOES.filter(x=>x[2]===n).forEach(x=>{const k=l.indexOf(x[0]); if (k>=0) l.splice(k,1);}); } else if (l.length<mx) l.push(n); else S.msg=`Você escolhe ${mx}. Tire uma para trocar.`; if (S.r) mexeu(); else salvar(p); render(); };
A["c4-ok"]=()=>{ if (S.params.edicao) return salvarEdicao(); ir("como",{criacao:true}); };
A["c5-ok"]=()=>{ const p=S.r; p.verExportada=0; p.pontos=pontosMax(p); salvar(p); S.pid=p.id; apagarRascunho(); S.sujo=false; S.aba="prep"; S.pilha=[{tela:"perfis",params:{}},{tela:"painel",params:{}}]; trocar("escolha",{passo:0}); };
function salvarEdicao(){ const p=S.r, depois=S.params.depois; S.r=null; S.sujo=false; salvar(p);
  if (depois==="escolha"){ S.pilha=[{tela:"perfis",params:{}},{tela:"painel",params:{}}]; const B=blocos(p); trocar("escolha",{passo:Math.max(0,B.findIndex(b=>faltaNoBloco(p,b)))}); return; }
  S.msg="Salvo."; irPainel(); ir("personagem"); }
A.editar=(el)=>{ S.r=clone(P()); S.sujo=false; ir(el.dataset.v,{edicao:true}); };

// escolha guiada
A.continuar=()=>{ const p=P(); const pe=pendencias(p); const q=pe.find(x=>x.pergunta);
  if (q && !pe.some(x=>x.bloco)){ A.editar({dataset:{v:"c4"}}); return; }
  const B=blocos(p); const ix=Math.max(0,B.findIndex(b=>faltaNoBloco(p,b))); ir("escolha",{passo:ix}); };
A["esc-tog"]=(el)=>{ const p=P(); const B=blocos(p).filter(b=>!S.params.so||S.params.so.includes(b.k)); const b=B[Math.min(S.params.passo||0,B.length-1)];
  const l=escolhidas(p,b.k), i=+el.dataset.i, j=l.indexOf(i);
  if (j>=0){ l.splice(j,1); if (b.grimorio){ const pr=escolhidas(p,"Mago:p"), k=pr.indexOf(i); if (k>=0) pr.splice(k,1); } } else if (l.length<b.alvo) l.push(i);
  salvar(p); render(); };
A["esc-f"]=(el)=>{ S.params.f=el.dataset.v; render(); };
A["esc-busca:in"]=(el)=>{ S.params.q=el.value; const pos=el.selectionStart; render(); const n=document.querySelector('[data-a="esc-busca"]'); if (n){ n.focus(); n.setSelectionRange(pos,pos); } };
A["esc-prox"]=()=>{ S.params=Object.assign({},S.params,{passo:(S.params.passo||0)+1, f:"", q:""}); window.scrollTo(0,0); render(); };
A["esc-fim"]=()=>{ irPainel(); };
A["prep-tog"]=(el)=>{ const p=P(), k=el.dataset.b, i=+el.dataset.i, b=blocos(p).find(x=>x.k===k), l=escolhidas(p,k), j=l.indexOf(i);
  if (j>=0) l.splice(j,1); else if (l.length<b.alvo) l.push(i); else { S.msg=`Limite de ${b.alvo} preparadas. Desprepare outra primeiro.`; render(); return; }
  salvar(p); render(); };
A["trocar-prep"]=(el)=>{ ir("escolha",{passo:0, so:[el.dataset.v]}); };

// filtros
A.filtro=(el)=>{ const k=el.dataset.k, v=el.dataset.v; if (String(S.filtros[k])===v) delete S.filtros[k]; else S.filtros[k]=v; render(); };
A["filtro-limpar"]=()=>{ S.filtros={}; render(); };

// carta e conjurar
A.carta=(el)=>{ let o={}; try{ o=JSON.parse(el.dataset.o||"{}"); }catch(e){} ir("carta",{i:+el.dataset.i, o, de:S.tela}); };
A.conjurar=(el)=>{ const p=P(), i=+el.dataset.i; const o=preparadas(p).find(x=>x.i===i&&(!S.params.o||!S.params.o.extra||x.extra===S.params.o.extra))||{i, dono:"Mago", selo:"Mago", tipoSelo:"classe", soRitual:true};
  const ops=opcoesDeEspaco(p,o); const um=ops.length===1?ops[0].k:null;
  ir("conjurar",{o, esp:um}); };
A.esp=(el)=>{ S.params.esp=el.dataset.v; S.sujo=true; render(); };
A["esp-ok"]=()=>{ if (!S.params.esp) return; if (temMeta(P())) ir("meta",{o:S.params.o, esp:S.params.esp, meta:[]}); else confirmarConjurar(S.params.o,S.params.esp,[]); };
A["meta-esc"]=(el)=>{ const l=S.params.meta, n=el.dataset.v, j=l.indexOf(n); if (j>=0) l.splice(j,1); else l.push(n); render(); };
A["meta-ok"]=()=>confirmarConjurar(S.params.o,S.params.esp,S.params.meta);
function circDoEspaco(p,o,esp){ const m=MAGIAS[o.i]; if (esp.startsWith("n")) return +esp.slice(1); if (esp==="pacto") return pacto(p).circ; if (esp.startsWith("criado")) return p.criados[+esp.slice(6)]; return m.c; }
function confirmarConjurar(o,esp,meta){
  const p=P(), m=MAGIAS[o.i], circ=circDoEspaco(p,o,esp), custo=meta.reduce((s,n)=>s+METAMAGIAS.find(x=>x.n===n).custo,0);
  const partes=[];
  if (esp.startsWith("n")){ const s=livres(p)[circ-1]; partes.push(`gasta 1 espaço de ${ord(circ)} (sobra ${s.livres-1})`); }
  else if (esp==="pacto") partes.push(`gasta 1 espaço de Pacto (sobra ${pacto(p).qtd-(p.pactoGastos||0)-1})`);
  else if (esp.startsWith("criado")) partes.push(`gasta o espaço criado de ${ord(circ)}`);
  else if (esp==="gratis") partes.push("usa o uso grátis (volta no descanso longo)");
  else if (esp==="item"){ const x=p.extras.find(e=>e.id===o.extra), mm=x.magias.find(z=>z.i===o.i); if (mm.custo!=="vontade") partes.push(`gasta ${mm.custo} carga(s) de ${x.nome}`); }
  else if (esp==="mut"){ const x=p.extras.find(e=>e.id===o.extra); if (x.modo!=="vontade") partes.push(`usa ${x.nome} (${rotuloModo(x.modo)})`); }
  if (custo) partes.push(`gasta ${custo} Ponto(s) de Feitiçaria (sobram ${p.pontos-custo})`);
  if (m.co) partes.push(p.conc!=null&&MAGIAS[p.conc]?`pede concentração: ${MAGIAS[p.conc].n} termina`:"pede concentração");
  if (!partes.length || (esp==="truque"&&!custo) || esp==="ritual" || esp==="vontade"){ aplicarConjurar(o,esp,meta,circ); return; }
  const t=partes.join("; "); tenhaCerteza(t.charAt(0).toUpperCase()+t.slice(1)+".", ()=>aplicarConjurar(o,esp,meta,circ), {ok:"Sim, conjurar"});
}
function aplicarConjurar(o,esp,meta,circ){
  const p=P(), m=MAGIAS[o.i]; const custo=meta.reduce((s,n)=>s+METAMAGIAS.find(x=>x.n===n).custo,0);
  const gasta = !(esp==="truque"||esp==="ritual"||esp==="vontade") || custo || m.co;
  const fazer=()=>{
    if (esp.startsWith("n")) p.gastos[circ-1]=(p.gastos[circ-1]||0)+1;
    else if (esp==="pacto") p.pactoGastos=(p.pactoGastos||0)+1;
    else if (esp.startsWith("criado")) p.criados.splice(+esp.slice(6),1);
    else if (esp==="gratis"){ if (ehMarca(o)) p.usos.marca=(p.usos.marca||0)+1; else (p.gratisUsados=p.gratisUsados||[]).push(o.i+"|"+(o.selo||"")); }
    else if (esp==="item"){ const x=p.extras.find(e=>e.id===o.extra), mm=x.magias.find(z=>z.i===o.i); if (mm.custo!=="vontade") x.cargas=Math.max(0,(x.cargas||0)-(+mm.custo||1)); }
    else if (esp==="mut"){ const x=p.extras.find(e=>e.id===o.extra); if (x.modo!=="vontade") x.usada=true; }
    p.pontos-=custo; if (m.co) p.conc=o.i;
  };
  if (gasta) comDesfazer(p, `Conjurou ${m.n}.`, fazer); else fazer();
  S.sujo=false; S.pilha=[{tela:"perfis",params:{}},{tela:"painel",params:{}}]; trocar("rolar",{o,circ,meta});
}
A["conc-fim"]=()=>{ const p=P(); p.conc=null; salvar(p); render(); };

// descanso
A.descanso=(el)=>{ const tipo=el.dataset.v;
  modal({tit:tipo==="curto"?"Fazer um descanso curto?":"Fazer um descanso longo?", txt:"Essa ação não pode ser desfeita.", ok:"Descansar", okCls:"prin", cancel:"Agora não", acao:()=>{ S.modal=null; aplicarDescanso(tipo); }}); };
function aplicarDescanso(tipo){
  const p=P(), voltou=[]; const pa=pacto(p);
  if (pa && p.pactoGastos){ voltou.push(`${p.pactoGastos} espaço(s) de Pacto`); p.pactoGastos=0; }
  if (p.inata){ p.inata=false; voltou.push("A Feitiçaria Inata acabou (o descanso encerra)."); }
  if (p.furia){ p.furia=false; voltou.push("A Fúria acabou (o descanso encerra)."); }
  if (p.conc!=null && tipo==="longo"){ p.conc=null; }
  for (const r of recursos(p)){ const u=(p.usos||{})[r.k]||0; if (!u) continue;
    if (tipo==="longo"){ p.usos[r.k]=0; voltou.push(`${r.nome}: todos os usos`); } else if (r.curto){ p.usos[r.k]=Math.max(0,u-r.curto); voltou.push(`${r.nome}: ${r.curto} uso`); } }
  for (const x of p.extras||[]){ if (x.tipo==="item" && x.cargasMax && ((tipo==="longo"&&x.volta==="descanso longo")||x.volta==="descanso curto")){ if (x.cargas<x.cargasMax){ x.cargas=x.cargasMax; voltou.push(`${x.nome}: cargas cheias`); } }
    if (x.tipo==="mutacao" && x.usada && (tipo==="longo"||x.modo==="curto")){ x.usada=false; voltou.push(`${x.nome}: pode usar de novo`); } }
  if (tipo==="longo"){
    const g=p.gastos.reduce((s,v)=>s+v,0); if (g){ voltou.push(`Todos os espaços de magia (${g})`); } p.gastos=[0,0,0,0,0,0,0,0,0];
    if (pontosMax(p) && p.pontos<pontosMax(p)){ voltou.push(`Pontos de Feitiçaria: ${pontosMax(p)}`); } p.pontos=pontosMax(p);
    if ((p.criados||[]).length){ voltou.push("Os espaços criados sumiram."); p.criados=[]; }
    if ((p.gratisUsados||[]).length){ voltou.push("Os usos grátis voltaram."); p.gratisUsados=[]; }
  }
  salvar(p); S.desfazer=null; trocar("resumo",{tipo, voltou});
}
A["rec-tog"]=(el)=>{ const c=+el.dataset.c, l=S.params.rec=S.params.rec||[]; if (el.dataset.on==="1") l.splice(l.indexOf(c),1); else l.push(c); render(); };
A["rec-ok"]=()=>{ const p=P(); for (const c of S.params.rec||[]) p.gastos[c-1]=Math.max(0,p.gastos[c-1]-1); p.usos.recArcana=1; salvar(p); S.params.voltou=S.params.voltou.concat([`Recuperação Arcana: ${(S.params.rec||[]).map(ord).join(", ")}`]); S.params.rec=[]; render(); };
A.restaurar=()=>{ const p=P(); const n=Math.min(Math.floor(nivelDe(p,"Feiticeiro")/2), pontosMax(p)-p.pontos); p.pontos+=n; p.usos.restauracao=1; salvar(p); S.params.voltou=S.params.voltou.concat([`Restauração Feiticeira: +${n} pontos`]); render(); };

// subir de nível
A.subir=()=>ir("subir");
A.sobe=(el)=>ir("ganhou",{ix:+el.dataset.ix});
A["sobe-nova:ch"]=(el)=>{ if (el.value) ir("ganhou",{nova:el.value}); };
A["sobe-ok"]=()=>{ const r=S.params;
  tenhaCerteza("O nível novo fica gravado na ficha.", ()=>{
    const p=P(); const maxAntes=pontosMax(p);
    if (r.nova) p.classes.push({cls:r.nova,sub:"",nivel:1}); else p.classes[r.ix].nivel++;
    p.pontos=Math.min(pontosMax(p), (p.pontos||0) + (pontosMax(p)-maxAntes));
    salvar(p); S.desfazer=null; S.sujo=false;
    const qs=perguntas(p).filter(q=>!respondida(p,q));
    S.pilha=[{tela:"perfis",params:{}},{tela:"painel",params:{}}];
    if (qs.length){ S.r=clone(p); trocar("c4",{edicao:true, depois:"escolha"}); S.msg="Responda as perguntas do nível novo."; render(); }
    else { const B=blocos(p); const ix=Math.max(0,B.findIndex(b=>faltaNoBloco(p,b))); trocar("escolha",{passo:ix}); }
  }, {sub:"Essa ação não pode ser desfeita."}); };

// habilidades
A.pontos=()=>ir("pontos");
A.inata=()=>{ const p=P(); const usar=restantes(p,"inata")>0;
  tenhaCerteza(usar?`Usa 1 de ${restantes(p,"inata")} usos.`:"Gasta 2 Pontos de Feitiçaria (Feitiçaria Encarnada).", ()=>{
    comDesfazer(p,"Feitiçaria Inata ativada.",()=>{ if (usar) p.usos.inata=(p.usos.inata||0)+1; else p.pontos-=2; p.inata=true; });
    modal({tit:"Feitiçaria Inata ativa", txt:"A Feitiçaria Inata dura 1 minuto (10 rodadas). Toque em Encerrar quando acabar.", ok:"Entendi", cancel:false, acao:fecharModal}); }); };
A["inata-fim"]=()=>{ const p=P(); p.inata=false; salvar(p); render(); };
A.furia=()=>{ const p=P(); tenhaCerteza(`Usa 1 de ${restantes(p,"furia")} Fúrias.`, ()=>{ comDesfazer(p,"Em Fúria.",()=>{ p.usos.furia=(p.usos.furia||0)+1; p.furia=true; }); render(); }); };
A["furia-fim"]=()=>{ const p=P(); p.furia=false; salvar(p); render(); };
A.astucia=()=>{ const p=P(); const n=Math.ceil(pacto(p).qtd/2); tenhaCerteza(`Recupera até ${n} espaço(s) de Pacto. 1× até o descanso longo.`, ()=>{ comDesfazer(p,"Astúcia Mágica usada.",()=>{ p.pactoGastos=Math.max(0,p.pactoGastos-n); p.usos.astucia=1; }); render(); }); };
A.usar=(el)=>{ const p=P(), k=el.dataset.k, r=recursos(p).find(x=>x.k===k); tenhaCerteza(`Usa 1 de ${restantes(p,k)} (${r.nome}).`, ()=>{ comDesfazer(p,`${r.nome}: 1 uso.`,()=>{ p.usos[k]=(p.usos[k]||0)+1; }); render(); }); };
A["esp-pts"]=(el)=>{ const p=P(), c=+el.dataset.c, ganho=Math.min(c,pontosMax(p)-p.pontos);
  tenhaCerteza(`Gasta 1 espaço de ${ord(c)} e ganha ${ganho} ponto(s).`, ()=>{ comDesfazer(p,`Espaço de ${ord(c)} virou ${ganho} ponto(s).`,()=>{ p.gastos[c-1]++; p.pontos+=ganho; }); render(); }); };
A["pts-esp"]=(el)=>{ const p=P(), c=+el.dataset.c, custo=CUSTO_CRIAR[c][0];
  tenhaCerteza(`Gasta ${custo} pontos e cria 1 espaço de ${ord(c)} (some no descanso longo).`, ()=>{ comDesfazer(p,`Criou espaço de ${ord(c)}.`,()=>{ p.pontos-=custo; (p.criados=p.criados||[]).push(c); p.criados.sort(); }); render(); }); };

// extras
A["novo-extra"]=(el)=>ir("extra",{novo:true, x:{id:uid(), tipo:el.dataset.v, nome:"", cargas:null, cargasMax:null, volta:"não sei", modo:"longo", regra:"", atr:"CAR", magias:[]}});
A["editar-extra"]=(el)=>ir("extra",{x:clone(P().extras.find(x=>x.id===el.dataset.id))});
A["apagar-extra"]=(el)=>{ const p=P(), x=p.extras.find(e=>e.id===el.dataset.id); tenhaCerteza(`Apagar "${x.nome}" e as magias dele?`, ()=>{ p.extras=p.extras.filter(e=>e!==x); salvar(p); render(); }, {ok:"Apagar", okCls:"perigo", sub:"Essa ação não pode ser desfeita."}); };
A.recarregar=(el)=>{ const p=P(), x=p.extras.find(e=>e.id===el.dataset.id); tenhaCerteza(`Recuperar as cargas de "${x.nome}" (${x.cargas??0} → ${x.cargasMax})?`, ()=>{ x.cargas=x.cargasMax; salvar(p); render(); }); };
A["x-nome:in"]=(el)=>{ S.params.x.nome=el.value; S.sujo=true; const b=document.querySelector('[data-a="x-salvar"]'); if (b) b.classList.toggle("off",!el.value); };
A["x-cargas:in"]=(el)=>{ S.params.x.cargas=el.value===""?null:+el.value; };
A["x-max:in"]=(el)=>{ S.params.x.cargasMax=el.value===""?null:+el.value; };
A["x-volta:ch"]=(el)=>{ S.params.x.volta=el.value; };
A["x-modo:ch"]=(el)=>{ S.params.x.modo=el.value; };
A["x-regra:in"]=(el)=>{ S.params.x.regra=el.value; };
A["x-atr:ch"]=(el)=>{ S.params.x.atr=el.value; };
A["x-custo:ch"]=(el)=>{ S.params.x.magias[+el.dataset.j].custo=el.value; };
A["x-tirar"]=(el)=>{ S.params.x.magias.splice(+el.dataset.j,1); render(); };
A["x-busca:ch"]=(el)=>{ const m=POR_NOME[el.value]; if (!m){ S.msg="Não achei essa magia. Escolha da lista."; render(); return; } S.params.x.magias.push({i:m.i, custo:"1"}); render(); };
A["x-salvar"]=()=>{ const p=P(), x=S.params.x; if (!x.nome){ S.travado=false; return; } p.extras=p.extras||[]; const j=p.extras.findIndex(e=>e.id===x.id); if (j>=0) p.extras[j]=x; else p.extras.push(x); salvar(p); S.sujo=false; voltar(); };

// apagar perfil
A["apagar-perfil"]=()=>{ const p=P(); const nunca=p.ver>(p.verExportada||0);
  const apagar=()=>{ S.modal=null; delete D.perfis[p.id]; D.ordem=D.ordem.filter(id=>id!==p.id); gravar(); S.desfazer=null; S.msg=`"${p.nome}" apagado.`; irPerfis(); };
  modal({enfase:"Tem certeza que quer DELETAR ESSE PERFIL PERMANENTEMENTE?", txt:`${p.nome} · ${descClasses(p)}`, sub:nunca?"Este perfil tem mudanças que nunca foram exportadas.":"",
    botoes:(nunca?[{t:"Exportar e apagar", cls:"prin", fn:()=>{ exportar([p.id]); apagar(); }}]:[]).concat([{t:"Apagar", cls:"perigo", fn:apagar}]), cancel:"Voltar"}); };

// ---------- início ----------
carregar();
// versão nova publicada com o app aberto: confere grimorio/versao.txt ao voltar para o app
function conferirVersao(){ if (!navigator.onLine || location.protocol==="file:") return;
  fetch("grimorio/versao.txt?"+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.text():"").then(t=>{ t=(t||"").trim();
    if (t && /^\d+$/.test(t) && +t>+VERSAO && !S.novaVersao){ S.novaVersao=true; render(); } }).catch(()=>{}); }
document.addEventListener("visibilitychange",()=>{ if (document.visibilityState==="visible") conferirVersao(); });
setTimeout(conferirVersao,4000);
if ("serviceWorker" in navigator && window.isSecureContext && location.protocol!=="file:"){ try{ navigator.serviceWorker.register("grimorio-sw.js",{scope:"./grimorio"}).catch(()=>{}); }catch(e){} }
{ const m=RE_LINK.exec(LINK_DE_ENTRADA); if (m) setTimeout(()=>receber(m[1],m[2]),0);
  // iPhone no Safari, primeira vez: mostra como instalar (uma vez só)
  else if (ehIOS() && !instalado() && !D.dicaVista){ D.dicaVista=true; gravar(); setTimeout(()=>ir("dica"),0); } }

render();
