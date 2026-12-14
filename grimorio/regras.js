// Grimório — regras (sem tela). Usa base.js e MAGIAS (dados.js).
"use strict";
const POR_NOME = {}; MAGIAS.forEach(m => POR_NOME[m.n] = m);
const idx = (nome) => (POR_NOME[nome] ? POR_NOME[nome].i : -1);
const DIAS = 86400000;

function nivelTotal(p){ return p.classes.reduce((s,c)=>s+(c.nivel||0),0); }
function prof(p){ return 2 + Math.floor((Math.max(1,nivelTotal(p))-1)/4); }
function modAtr(v){ return Math.floor(((+v||10)-10)/2); }
function sinal(n){ return (n>=0?"+":"")+n; }
function cdDe(p, atr){
  if (p.cdManual && atr === p.cdManualAtr) return {cd:+p.cdManual, at:+p.cdManual-8};
  const m = modAtr(p.atributos[atr]); return {cd:8+m+prof(p), at:m+prof(p)};
}
function classeDe(p, nome){ return p.classes.find(c=>c.cls===nome); }
function nivelDe(p, nome){ const c=classeDe(p,nome); return c?c.nivel:0; }
function nivelConjurador(p){
  let n=0; for (const c of p.classes){ const t=CLASSES[c.cls].tipo; if (t==="completo") n+=c.nivel; else if (t==="meio") n+=Math.ceil(c.nivel/2); }
  return n;
}
function espacosMax(p){ const n=nivelConjurador(p); return n>0 ? TAB_COMPLETO[Math.min(20,n)-1].slice() : []; }
function circuloMax(cls, L){
  const t=CLASSES[cls].tipo;
  if (t==="completo") return TAB_COMPLETO[L-1].length;
  if (t==="meio") return TAB_COMPLETO[Math.ceil(L/2)-1].length;
  if (t==="pacto") return CLASSES.Bruxo.pactoCirc[L-1];
  return 0;
}
function pacto(p){ const L=nivelDe(p,"Bruxo"); if(!L) return null; return {qtd:CLASSES.Bruxo.pactoQtd[L-1], circ:CLASSES.Bruxo.pactoCirc[L-1]}; }
function pontosMax(p){ const L=nivelDe(p,"Feiticeiro"); return L>=2 ? L : 0; }
function nMetamagias(L){ return L>=17?6 : L>=10?4 : L>=2?2 : 0; }
function nInvocacoes(L){ return L>=1 ? CLASSES.Bruxo.invoc[L-1] : 0; }
function temInvoc(p, n){ return (p.resp["Bruxo.invoc"]||[]).includes(n); }

// ---------- perguntas ----------
function perguntas(p){
  const out=[];
  for (const c of p.classes){
    const L=c.nivel, k=c.cls;
    const add=(q)=>out.push(Object.assign({cls:k},q));
    if (k==="Clérigo"){ add({k:"Clérigo.ordem", nivel:1, txt:"Ordem Divina: você é Protetor ou Taumaturgo?", ops:{"Protetor":"nada muda na magia","Taumaturgo":"+1 truque de Clérigo"}});
      if (L>=7) add({k:"Clérigo.golpes", nivel:7, txt:"Golpes Abençoados: Conjuração Poderosa ou Golpe Divino?", ops:{"Conjuração Poderosa":"+Sabedoria no dano dos truques de Clérigo","Golpe Divino":"nada muda na magia"}}); }
    if (k==="Druida"){ add({k:"Druida.ordem", nivel:1, txt:"Ordem Primal: Protetor ou Xamã?", ops:{"Protetor":"nada muda na magia","Xamã":"+1 truque de Druida"}});
      if (L>=7) add({k:"Druida.furia", nivel:7, txt:"Fúria Elemental: Ataque Primal ou Conjuração Poderosa?", ops:{"Ataque Primal":"nada muda na magia","Conjuração Poderosa":"+Sabedoria no dano dos truques de Druida"}}); }
    if (k==="Paladino" && L>=2) add({k:"Paladino.n2", nivel:2, txt:"No nível 2, você pegou Estilo de Luta ou Combatente Abençoado?", ops:{"Estilo de Luta":"nada muda na magia","Combatente Abençoado":"+2 truques de Clérigo nas pendências (usam Carisma)"}});
    if (k==="Guardião" && L>=2) add({k:"Guardião.n2", nivel:2, txt:"No nível 2, você pegou Estilo de Luta ou Combatente Druídico?", ops:{"Estilo de Luta":"nada muda na magia","Combatente Druídico":"+2 truques de Druida nas pendências (usam Sabedoria)"}});
    if (k==="Feiticeiro" && L>=2) add({k:"Feiticeiro.meta", nivel:2, txt:`Quais são as suas ${nMetamagias(L)} Metamagias?`, tela:"metamagia"});
    if (k==="Bruxo") add({k:"Bruxo.invoc", nivel:1, txt:`Quais são as suas ${nInvocacoes(L)} Invocações Místicas?`, tela:"invocacoes"});
    if (L>=3 && SUBCLASSES[k]) add({k:"sub."+k, nivel:3, txt:`Qual subclasse de ${k}?`, ops:Object.fromEntries(SUBCLASSES[k].map(s=>[s, SEMPRE[s]?"magias sempre preparadas":""])), sub:true});
  }
  return out;
}
function respondida(p,q){
  if (q.sub) return !!(classeDe(p,q.cls)||{}).sub;
  if (q.tela==="metamagia") return (p.resp[q.k]||[]).length >= nMetamagias(nivelDe(p,"Feiticeiro"));
  if (q.tela==="invocacoes") return (p.resp[q.k]||[]).length >= nInvocacoes(nivelDe(p,"Bruxo"));
  return !!p.resp[q.k] && p.resp[q.k]!=="?";
}

// ---------- blocos de escolha (o que o jogador escolhe) ----------
function blocos(p){
  const B=[];
  for (const c of p.classes){
    const def=CLASSES[c.cls], L=c.nivel; if (def.tipo==="nenhum") continue;
    const mx=circuloMax(c.cls,L);
    if (def.truq){ let a=def.truq[L-1];
      if (c.cls==="Clérigo" && p.resp["Clérigo.ordem"]==="Taumaturgo") a++;
      if (c.cls==="Druida" && p.resp["Druida.ordem"]==="Xamã") a++;
      B.push({k:c.cls+":t", rot:"Truques de "+c.cls, lista:c.cls, truque:true, alvo:a, dono:c.cls, selo:c.cls}); }
    if (c.cls==="Mago"){
      B.push({k:"Mago:g", rot:"Livro de Magias do Mago", lista:"Mago", alvo:6+2*(L-1), max:mx, dono:"Mago", selo:"Mago", grimorio:true});
      B.push({k:"Mago:p", rot:"Magias preparadas do Mago", de:"Mago:g", alvo:def.prep[L-1], max:mx, dono:"Mago", selo:"Mago", prep:true});
    } else B.push({k:c.cls+":p", rot:"Magias preparadas de "+c.cls, lista:c.cls, alvo:def.prep[L-1], max:mx, dono:c.cls, selo:c.cls, prep:true});
    if (c.cls==="Paladino" && p.resp["Paladino.n2"]==="Combatente Abençoado") B.push({k:"Paladino:ab", rot:"Truques de Clérigo · Combatente Abençoado", lista:"Clérigo", truque:true, alvo:2, dono:"Paladino", selo:"Paladino", linha:"Combatente Abençoado"});
    if (c.cls==="Guardião" && p.resp["Guardião.n2"]==="Combatente Druídico") B.push({k:"Guardião:cd", rot:"Truques de Druida · Combatente Druídico", lista:"Druida", truque:true, alvo:2, dono:"Guardião", selo:"Guardião", linha:"Combatente Druídico"});
    if (c.cls==="Bruxo" && temInvoc(p,"Pacto do Tomo")){
      B.push({k:"Bruxo:tt", rot:"Livro das Sombras · 3 truques de qualquer lista", lista:null, truque:true, alvo:3, dono:"Bruxo", selo:"Bruxo", linha:"Pacto do Tomo"});
      B.push({k:"Bruxo:tr", rot:"Livro das Sombras · 2 rituais de 1º círculo", lista:null, alvo:2, max:1, min:1, ritual:true, dono:"Bruxo", selo:"Bruxo", linha:"Pacto do Tomo · ritual"});
    }
  }
  const an=ANTECEDENTES[p.antecedente];
  if (an && an.iniciado){
    B.push({k:"orig:it", rot:`Iniciado em Magia (${an.iniciado}) · 2 truques`, lista:an.iniciado, truque:true, alvo:2, selo:p.antecedente, tipoSelo:"antec", atr:p.atrIniciado||"SAB", linha:"Iniciado em Magia"});
    B.push({k:"orig:im", rot:`Iniciado em Magia (${an.iniciado}) · 1 magia de 1º`, lista:an.iniciado, alvo:1, max:1, min:1, selo:p.antecedente, tipoSelo:"antec", atr:p.atrIniciado||"SAB", linha:"Iniciado em Magia · 1× grátis por descanso longo", gratis:true});
  }
  return B;
}
function escolhidas(p,k){ return p.esc[k]||(p.esc[k]=[]); }
function jaTem(p,b){ // magias que o personagem já tem por outro caminho (não repetir)
  const s=new Set(); for (const x of blocos(p)) if (x.k!==b.k && !x.grimorio && x.k!==b.de && b.k!==(x.de||"")) escolhidas(p,x.k).forEach(i=>s.add(i));
  sempre(p).forEach(o=>s.add(o.i)); return s;
}
function opcoesDoBloco(p,b){
  if (b.de) return escolhidas(p,b.de).map(i=>MAGIAS[i]).filter(m=>m.c<=b.max);
  const ja=jaTem(p,b);
  return MAGIAS.filter(m=>{
    if (ja.has(m.i) && !escolhidas(p,b.k).includes(m.i)) return false;
    if (b.lista && !m.k.includes(b.lista)) return false;
    if (b.truque) return m.c===0;
    if (m.c<(b.min||1) || m.c>b.max) return false;
    if (b.ritual && !m.ri) return false;
    return true;
  });
}
function faltaNoBloco(p,b){ return Math.max(0, b.alvo - escolhidas(p,b.k).length); }
function pendencias(p){
  const itens=[];
  for (const b of blocos(p)){ const f=faltaNoBloco(p,b); if (f) itens.push({tipo:b.truque?"Truque":(b.grimorio?"Livro de Magias":"Magia preparada"), txt:`${f} · ${b.rot}`, n:f, bloco:b.k}); }
  for (const q of perguntas(p)) if (!respondida(p,q)) itens.push({tipo:q.tela?"Opção de classe":"Decidir", txt:q.txt, n:1, pergunta:q.k});
  return itens;
}
function podePular(p){
  const B=blocos(p); let magias=0, alvoMag=0;
  for (const b of B){ if (b.truque){ if (faltaNoBloco(p,b)) return false; } else if (!b.de){ magias+=Math.min(escolhidas(p,b.k).length,b.alvo); alvoMag+=b.alvo; } else { magias+=0; } }
  const prepEsc=B.filter(b=>b.de).reduce((s,b)=>s+escolhidas(p,b.k).length,0);
  return (magias+prepEsc) >= Math.min(3, alvoMag);
}

// ---------- magias sempre preparadas e de origem ----------
function sempre(p){
  const out=[]; const N=nivelTotal(p);
  const push=(nome, selo, tipoSelo, linha, extra)=>{ const m=POR_NOME[nome]; if (m) out.push(Object.assign({i:m.i, selo, tipoSelo, linha, sempre:true}, extra||{})); };
  for (const c of p.classes){
    const sc=SEMPRE_CLASSE[c.cls]; if (sc) for (const n in sc) if (c.nivel>=+n) sc[n].forEach(nm=>push(nm,c.cls,"classe","sempre preparada",{dono:c.cls, gratis: nm==="Destruição Divina"||nm==="Marca do Predador"||nm==="Convocar Montaria"}));
    const ss=c.sub && SEMPRE[c.sub]; if (ss) for (const n in ss) if (c.nivel>=+n) ss[n].forEach(nm=>push(nm,c.sub.replace(/^(Domínio|Patrono|Círculo|Feitiçaria|Juramento|Colégio)( da| do| das| dos| O)? /,""),"sub","sempre preparada",{dono:c.cls}));
  }
  const es=ESPECIES[p.especie], op=es && es.opcoes && es.opcoes[p.especieOpcao];
  if (op) for (const n in op) if (N>=+n) op[n].forEach(nm=>push(nm,(p.especieOpcao||p.especie),"especie", POR_NOME[nm]&&POR_NOME[nm].c>0?"1× grátis por descanso longo":"truque da espécie",{atr:p.atrEspecie||(es.atrFixo)||"CAR", gratis:POR_NOME[nm]&&POR_NOME[nm].c>0}));
  if (p.classes.some(c=>c.cls==="Bruxo")) for (const inv of INVOCACOES) if (inv[4] && temInvoc(p,inv[0])) push(inv[4],"Bruxo","classe","Invocação · "+(inv[0]==="Presente das Profundezas"?"1× grátis por descanso longo":"à vontade, sem espaço"),{dono:"Bruxo", vontade: inv[0]!=="Presente das Profundezas", gratis: inv[0]==="Presente das Profundezas"});
  return out;
}
// Tudo o que aparece em "Preparadas": [{i, selo, tipoSelo, linha, dono, atr, gratis, vontade, extra}]
function preparadas(p){
  const vistos=new Set(), out=[];
  const add=(o)=>{ const key=o.i+"|"+(o.extra||"")+"|"+(o.dono||o.selo); if (vistos.has(key)) return; vistos.add(key); out.push(o); };
  for (const b of blocos(p)){ if (b.grimorio) continue;
    for (const i of escolhidas(p,b.k)) add({i, selo:b.selo, tipoSelo:b.tipoSelo||"classe", linha:b.linha||"", dono:b.dono, atr:b.atr, gratis:b.gratis, bloco:b.k}); }
  sempre(p).forEach(add);
  for (const x of p.extras||[]) for (const m of x.magias||[]) add({i:m.i, selo:x.nome, tipoSelo:x.tipo==="item"?"item":"mutacao", linha:x.tipo==="item"?`${m.custo==="vontade"?"à vontade":m.custo+" carga(s)"} · ${x.cargas??"—"}/${x.cargasMax??"—"}`:(x.regra||rotuloModo(x.modo)), extra:x.id, atr:x.atr});
  out.sort((a,b)=>MAGIAS[a.i].c-MAGIAS[b.i].c || MAGIAS[a.i].n.localeCompare(MAGIAS[b.i].n));
  return out;
}
function rotuloModo(m){ return {longo:"1× por descanso longo sem espaço", curto:"1× por descanso curto sem espaço", espaco:"gastando espaços", vontade:"à vontade"}[m]||""; }
function atrDaMagia(p,o){ if (o.atr) return o.atr; const d=o.dono&&CLASSES[o.dono]; return (d&&d.atr) || (p.classes[0]&&CLASSES[p.classes[0].cls].atr) || "INT"; }

// ---------- espaços ----------
function livres(p){
  const mx=espacosMax(p), out=[];
  for (let c=0;c<9;c++){ const t=mx[c]||0; const g=Math.min(t,(p.gastos[c]||0)); out.push({c:c+1,total:t,livres:t-g}); }
  return out;
}
function temEspacoPara(p, circ){
  if (circ===0) return true;
  if (livres(p).some(s=>s.c>=circ && s.livres>0)) return true;
  const pa=pacto(p); if (pa && pa.circ>=circ && (pa.qtd-(p.pactoGastos||0))>0) return true;
  if ((p.criados||[]).some(c=>c>=circ)) return true;
  return false;
}
function ehMarca(o){ return MAGIAS[o.i].n==="Marca do Predador" && o.dono==="Guardião" && o.sempre; }
function gratisDisponivel(p,o){ if (!o.gratis) return false; if (ehMarca(o)) return restantes(p,"marca")>0; return !(p.gratisUsados||[]).includes(o.i+"|"+(o.selo||"")); }
function disponivel(p,o){
  const m=MAGIAS[o.i];
  if (m.c===0 || o.vontade || m.ri) return true;
  if (gratisDisponivel(p,o)) return true;
  if (o.extra){ const x=(p.extras||[]).find(e=>e.id===o.extra); if (x) { if (x.tipo==="item"){ const mm=x.magias.find(z=>z.i===o.i); if (mm.custo==="vontade") return true; if ((x.cargas||0)>=(+mm.custo||1)) return true; } else { if (x.modo==="vontade") return true; if ((x.modo==="longo"||x.modo==="curto") && !x.usada) return true; } } }
  return temEspacoPara(p,m.c);
}

// ---------- recursos (usos que voltam no descanso) ----------
function recursos(p){
  const R=[];
  const L=(n)=>nivelDe(p,n);
  if (L("Feiticeiro")>=1) R.push({k:"inata", nome:"Feitiçaria Inata", max:2, volta:"longo"});
  if (L("Feiticeiro")>=5) R.push({k:"restauracao", nome:"Restauração Feiticeira", max:1, volta:"longo"});
  if (L("Bruxo")>=2) R.push({k:"astucia", nome:"Astúcia Mágica", max:1, volta:"longo"});
  if (L("Mago")>=1) R.push({k:"recArcana", nome:"Recuperação Arcana", max:1, volta:"longo"});
  if (L("Clérigo")>=2) R.push({k:"canalizar", nome:"Canalizar Divindade", max:L("Clérigo")>=18?4:L("Clérigo")>=6?3:2, volta:"longo", curto:1});
  if (L("Paladino")>=3) R.push({k:"canalizarP", nome:"Canalizar Divindade (Paladino)", max:L("Paladino")>=11?3:2, volta:"longo", curto:1});
  if (L("Druida")>=2) R.push({k:"forma", nome:"Forma Selvagem", max:L("Druida")>=17?4:L("Druida")>=6?3:2, volta:"longo", curto:1});
  if (L("Guardião")>=1){ const g=L("Guardião"); R.push({k:"marca", nome:"Marca do Predador sem espaço", max:g>=17?6:g>=13?5:g>=9?4:g>=5?3:2, volta:"longo"}); }
  if (L("Bárbaro")>=1){ const b=L("Bárbaro"); R.push({k:"furia", nome:"Fúria", max:b>=17?6:b>=12?5:b>=6?4:b>=3?3:2, volta:"longo", curto:1}); }
  return R;
}
function restantes(p,k){ const r=recursos(p).find(x=>x.k===k); return r ? r.max-((p.usos||{})[k]||0) : 0; }

// ---------- o que rolar ----------
function somaDados(a, b, vezes){
  if (!b || !vezes) return a;
  const ma=/^(\d+)d(\d+)$/.exec(a), mb=/^(\d+)d(\d+)$/.exec(b);
  if (ma && mb && ma[2]===mb[2]) return (+ma[1] + vezes*(+mb[1]))+"d"+ma[2];
  return a+" + "+(vezes>1?vezes+"×":"")+b;
}
function oQueRolar(p, o, circ, meta){
  const m=MAGIAS[o.i], N=nivelTotal(p), atr=atrDaMagia(p,o), cd=cdDe(p,atr), modv=modAtr(p.atributos[atr]);
  const L=[]; const usado=circ||m.c;
  const agon = o.dono==="Bruxo" && temInvoc(p,"Explosão Agonizante") ? ` + ${modv} (Explosão Agonizante)` : "";
  if (m.n==="Raio Místico"){ const r=N>=17?4:N>=11?3:N>=5?2:1; L.push(`${r} raio${r>1?"s":""}, cada um com jogada de ataque: 1d10${m.c===0?agon:""} de dano Energético`); }
  else if (m.rolar){ L.push(m.rolar); }
  else if (m.dano){
    let d=m.dano[0];
    if (m.c===0 && m.escala){ d = N>=17?m.escala[2] : N>=11?m.escala[1] : N>=5?m.escala[0] : d; }
    else d=somaDados(d, m.sobe, usado-m.c);
    let extra="";
    if (m.c===0) extra+=agon;
    if (m.c===0 && ((o.dono==="Clérigo" && p.resp["Clérigo.golpes"]==="Conjuração Poderosa") || (o.dono==="Druida" && p.resp["Druida.furia"]==="Conjuração Poderosa"))) extra+=` + ${modv} (Conjuração Poderosa)`;
    L.push(`${d}${m.mod?" + "+modv:""}${extra} de dano ${m.dano[1]}`);
  }
  if (m.cura){ let d=somaDados(m.cura, m.sobe, usado-m.c); let extra="";
    const vida=p.classes.find(c=>c.sub==="Domínio da Vida"&&c.nivel>=3); if (vida && m.c>0) extra=` + ${2+usado} (Discípulo da Vida)`;
    L.push(`Cura ${d}${m.mod?" + "+modv:""}${extra} Pontos de Vida`); }
  if (m.salva) L.push(`Salvaguarda de ${m.salva} contra CD ${cd.cd}${m.dano&&m.c>0?" (sucesso: em geral metade, veja a carta)":""}`);
  if (m.at) L.push(`Jogada de ataque: d20 ${sinal(cd.at)}`);
  if (!L.length) L.push("Sem dados: veja o efeito na carta.");
  if (m.area) L.push(`Área: ${m.area}`);
  if (!L.length) L.push("Sem dados: veja o efeito na carta.");
  for (const mm of meta||[]){ if (mm==="Magia Buscadora" && m.at) L.push("Errou o ataque? Role de novo (Magia Buscadora)."); if (mm==="Magia Potencializada" && (m.dano||m.rolar)) L.push(`Rerrole até ${Math.max(1,modAtr(p.atributos.CAR))} dados de dano (Magia Potencializada).`); }
  const sel=p.classes.find(c=>c.sub==="Feitiçaria Selvagem"&&c.nivel>=3);
  if (sel && o.dono==="Feiticeiro" && m.c>0) L.push(p.marésUsadas ? "Surto automático: role na tabela de Surto do livro (p. 114)." : "Surto de Magia Selvagem: role 1d20; se der 20, role na tabela do livro (p. 114).");
  if (!L.length) L.push("Sem dados: veja o efeito na carta.");
  return L;
}

// ---------- como funcionam as magias de cada classe (texto nosso, conferido no Livro do Jogador 2024) ----------
const COMO_FUNCIONA = {
  "Bardo":{atr:"Carisma", truq:"Começa com 2 truques e ganha mais 1 nos níveis 4 e 10. A cada nível de Bardo, pode trocar 1 truque por outro da lista de Bardo.",
    prep:"Você tem uma lista fixa de magias preparadas, que cresce pela tabela da classe (4 no nível 1). Só entram magias de um círculo para o qual você já tem espaço.",
    troca:"A lista só muda quando você sobe de nível: a cada nível de Bardo, troque 1 magia por outra da lista de Bardo.", extra:""},
  "Bruxo":{atr:"Carisma", truq:"Começa com 2 truques e ganha mais 1 nos níveis 4 e 10. A cada nível de Bruxo, pode trocar 1 truque.",
    prep:"Lista fixa de magias preparadas, que cresce pela tabela (2 no nível 1), até o círculo dos seus espaços de Pacto.",
    troca:"A cada nível de Bruxo, troque 1 magia da lista por outra de Bruxo.",
    extra:"Espaços de Pacto: são poucos (1 a 4), todos do mesmo círculo, e voltam no descanso CURTO. Toda magia que você conjura com eles sai no círculo do Pacto: no nível 5, um Raio de Bruxa sai como 3º círculo. As Invocações Místicas dão poderes extras, algumas magias à vontade."},
  "Clérigo":{atr:"Sabedoria", truq:"Começa com 3 truques e ganha mais 1 nos níveis 4 e 10. A cada nível de Clérigo, pode trocar 1 truque.",
    prep:"Você prepara magias da lista INTEIRA de Clérigo, até o círculo para o qual tem espaço. A quantidade segue a tabela (4 no nível 1).",
    troca:"Depois de cada descanso longo, monte a lista de novo: troque quantas quiser.",
    extra:"As magias do seu Domínio ficam sempre preparadas e não contam no limite."},
  "Druida":{atr:"Sabedoria", truq:"Começa com 2 truques e ganha mais 1 nos níveis 4 e 10. A cada nível de Druida, pode trocar 1 truque.",
    prep:"Você prepara magias da lista INTEIRA de Druida, até o círculo para o qual tem espaço. A quantidade segue a tabela (4 no nível 1).",
    troca:"Depois de cada descanso longo, troque quantas quiser.",
    extra:"Falar com Animais fica sempre preparada. As magias do seu Círculo também, sem contar no limite."},
  "Feiticeiro":{atr:"Carisma", truq:"Começa com 4 truques e ganha mais 1 nos níveis 4 e 10. A cada nível de Feiticeiro, pode trocar 1 truque.",
    prep:"Lista fixa de magias preparadas, que cresce pela tabela (2 no nível 1), até o círculo para o qual tem espaço.",
    troca:"A cada nível de Feiticeiro, troque 1 magia da lista por outra de Feiticeiro.",
    extra:"A partir do nível 2, Pontos de Feitiçaria: viram espaços (e espaços viram pontos) e pagam as Metamagias. As magias da sua Feitiçaria ficam sempre preparadas, sem contar no limite."},
  "Guardião":{atr:"Sabedoria", truq:"O Guardião não tem truques (a não ser que pegue Combatente Druídico no nível 2: 2 truques de Druida).",
    prep:"Prepara uma lista de magias de Guardião que cresce pela tabela (2 no nível 1), até o círculo para o qual tem espaço.",
    troca:"Depois de cada descanso longo, pode trocar 1 magia da lista.",
    extra:"Marca do Predador fica sempre preparada e pode ser conjurada algumas vezes sem gastar espaço."},
  "Paladino":{atr:"Carisma", truq:"O Paladino não tem truques (a não ser que pegue Combatente Abençoado no nível 2: 2 truques de Clérigo).",
    prep:"Prepara uma lista de magias de Paladino que cresce pela tabela (2 no nível 1), até o círculo para o qual tem espaço.",
    troca:"Depois de cada descanso longo, pode trocar 1 magia da lista.",
    extra:"Destruição Divina fica sempre preparada a partir do nível 2 (1× sem espaço por descanso longo). As magias do seu Juramento também."},
  "Mago":{atr:"Inteligência", truq:"Começa com 3 truques e ganha mais 1 nos níveis 4 e 10. Depois de cada descanso longo, pode trocar 1 truque.",
    prep:"Primeiro vem o LIVRO DE MAGIAS: começa com 6 magias de 1º círculo e ganha 2 a cada nível de Mago. Pergaminhos e livros achados na aventura também podem ser copiados para ele. Das magias do livro, você prepara algumas por dia, pela tabela (4 no nível 1).",
    troca:"Depois de cada descanso longo, troque quantas preparadas quiser, sempre entre as do livro. No nível 5, também troca 1 depois de um descanso curto.",
    extra:"Adepto de Ritual: magias com a marca Ritual que estão no livro podem ser conjuradas como ritual mesmo sem estar preparadas. Recuperação Arcana: no descanso curto, recupera alguns espaços gastos."},
};
