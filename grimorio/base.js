// Grimório — dados de regra (tabelas conferidas no Livro do Jogador 2024, ver grimorio-tabelas-das-classes_v1.md)
// As magias (nome, ficha, página e números do "o que rolar") estão em MAGIAS, gerado do livro por programa.
"use strict";
const N20 = (a) => a; // só para ler melhor
const TAB_COMPLETO = [ // espaços por "nível de conjurador" 1–20
  [2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],
  [4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],
  [4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];

const CLASSES = {
  "Bardo":      {atr:"CAR", tipo:"completo", truq:N20([2,2,2,3,3,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4]), prep:[4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22], troca:"nivel"},
  "Bruxo":      {atr:"CAR", tipo:"pacto",    truq:[2,2,2,3,3,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4], prep:[2,3,4,5,6,7,8,9,10,10,11,11,12,12,13,13,14,14,15,15],
                 invoc:[1,3,3,3,5,5,6,6,7,7,7,8,8,8,9,9,9,10,10,10], pactoQtd:[1,2,2,2,2,2,2,2,2,2,3,3,3,3,3,3,4,4,4,4], pactoCirc:[1,1,2,2,3,3,4,4,5,5,5,5,5,5,5,5,5,5,5,5], troca:"nivel"},
  "Clérigo":    {atr:"SAB", tipo:"completo", truq:[3,3,3,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5], prep:[4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22], troca:"longo"},
  "Druida":     {atr:"SAB", tipo:"completo", truq:[2,2,2,3,3,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4], prep:[4,5,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22], troca:"longo"},
  "Feiticeiro": {atr:"CAR", tipo:"completo", truq:[4,4,4,5,5,5,5,5,5,6,6,6,6,6,6,6,6,6,6,6], prep:[2,4,6,7,9,10,11,12,14,15,16,16,17,17,18,18,19,20,21,22], troca:"nivel"},
  "Guardião":   {atr:"SAB", tipo:"meio",     truq:null, prep:[2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15], troca:"longo1"},
  "Mago":       {atr:"INT", tipo:"completo", truq:[3,3,3,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5], prep:[4,5,6,7,9,10,11,12,14,15,16,16,17,18,19,21,22,23,24,25], troca:"grimorio"},
  "Paladino":   {atr:"CAR", tipo:"meio",     truq:null, prep:[2,3,4,5,6,6,7,7,9,9,10,10,11,11,12,12,14,14,15,15], troca:"longo1"},
  "Bárbaro":    {atr:null,  tipo:"nenhum",   truq:null, prep:null},
};
const NOMES_ATR = {FOR:"Força", DES:"Destreza", CON:"Constituição", INT:"Inteligência", SAB:"Sabedoria", CAR:"Carisma"};
const SUBCLASSES = {
  "Bardo":["Colégio da Bravura","Colégio da Dança","Colégio do Conhecimento","Colégio do Glamour"],
  "Bruxo":["Patrono Arquifada","Patrono Celestial","Patrono O Grande Antigo","Patrono Ínfero"],
  "Clérigo":["Domínio da Guerra","Domínio da Luz","Domínio da Trapaça","Domínio da Vida"],
  "Druida":["Círculo da Lua","Círculo da Terra","Círculo das Estrelas","Círculo do Mar"],
  "Feiticeiro":["Feitiçaria Aberrante","Feitiçaria Dracônica","Feitiçaria Mecânica","Feitiçaria Selvagem"],
  "Guardião":["Andarilho Feérico","Caçador","Senhor das Feras","Vigilante das Sombras"],
  "Mago":["Abjurador","Adivinhador","Evocador","Ilusionista"],
  "Paladino":["Juramento da Devoção","Juramento da Glória","Juramento da Vingança","Juramento dos Anciões"],
  "Bárbaro":["Trilha da Árvore do Mundo","Trilha do Berserker","Trilha do Coração Selvagem","Trilha do Fanático"],
};
// Magias sempre preparadas: { subclasse: { nível da classe: [nomes] } } (grimorio-perguntas-por-classe_v1, seção 3)
const SEMPRE = {
  "Colégio do Glamour":{3:["Enfeitiçar Pessoa","Reflexos"],6:["Comando"]},
  "Patrono Arquifada":{3:["Acalmar Emoções","Fogo das Fadas","Força Espectral","Passo Nebuloso","Sono"],5:["Crescimento de Plantas","Piscar"],7:["Dominar Fera","Invisibilidade Maior"],9:["Dominar Pessoa","Similaridade"]},
  "Patrono Celestial":{3:["Auxílio","Chama Sagrada","Curar Ferimentos","Luz","Raio Guia","Restauração Menor"],5:["Luz do Dia","Revivificar"],7:["Defensor da Fé","Muralha de Fogo"],9:["Convocar Celestial","Restauração Maior"]},
  "Patrono O Grande Antigo":{3:["Detectar Pensamentos","Força Espectral","Gargalhada Nefasta de Tasha","Sussurros Dissonantes"],5:["Clarividência","Fome de Hadar"],7:["Confusão","Invocar Aberração"],9:["Modificar Memória","Telecinese"]},
  "Patrono Ínfero":{3:["Comando","Mãos Flamejantes","Raio Ardente","Sugestão"],5:["Bola de Fogo","Nuvem Fétida"],7:["Escudo Ardente","Muralha de Fogo"],9:["Missão","Praga de Insetos"]},
  "Domínio da Guerra":{3:["Arma Espiritual","Arma Mágica","Escudo da Fé","Raio Guia"],5:["Guardiões Espirituais","Manto do Cruzado"],7:["Escudo Ardente","Movimentação Livre"],9:["Golpe de Arço","Paralisar Monstro"]},
  "Domínio da Luz":{3:["Fogo das Fadas","Mãos Flamejantes","Raio Ardente","Ver o Invisível"],5:["Bola de Fogo","Luz do Dia"],7:["Muralha de Fogo","Olho Arcano"],9:["Coluna de Chamas","Vidência"]},
  "Domínio da Trapaça":{3:["Disfarçar-se","Enfeitiçar Pessoa","Invisibilidade","Passo Sem Rastro"],5:["Indetectável","Padrão Hipnótico"],7:["Confusão","Porta Dimensional"],9:["Dominar Pessoa","Modificar Memória"]},
  "Domínio da Vida":{3:["Auxílio","Bênção","Curar Ferimentos","Restauração Menor"],5:["Palavra Curativa em Massa","Revivificar"],7:["Aura de Vida","Proteção Contra a Morte"],9:["Curar Ferimentos em Massa","Restauração Maior"]},
  "Círculo da Lua":{3:["Curar Ferimentos","Fagulha Estelar","Raio Lunar"],5:["Invocar Animais"],7:["Fonte do Luar"],9:["Curar Ferimentos em Massa"]},
  "Círculo do Mar":{3:["Despedaçar","Lufada de Vento","Névoa Obscurecente","Onda Trovejante","Raio de Gelo"],5:["Relâmpago","Respirar na Água"],7:["Controlar Água","Tempestade Glacial"],9:["Invocar Elemental","Paralisar Monstro"]},
  "Círculo das Estrelas":{3:["Orientação","Raio Guia"]},
  "Feitiçaria Aberrante":{3:["Acalmar Emoções","Braços de Hadar","Detectar Pensamentos","Sussurros Dissonantes","Talho Mental"],5:["Fome de Hadar","Remeter"],7:["Invocar Aberração","Tentáculos Negros de Evard"],9:["Ligação Telepática de Rary","Telecinese"]},
  "Feitiçaria Dracônica":{3:["Alterar-se","Comando","Orbe Cromático","Sopro de Dragão"],5:["Medo","Voo"],7:["Enfeitiçar Monstro","Olho Arcano"],9:["Invocar Dragão","Lendas e Histórias"]},
  "Feitiçaria Mecânica":{3:["Alarme","Auxílio","Proteção Contra o Bem e o Mal","Restauração Menor"],5:["Dissipar Magia","Proteção Contra Energia"],7:["Invocar Constructo","Movimentação Livre"],9:["Muralha de Energia","Restauração Maior"]},
  "Andarilho Feérico":{3:["Enfeitiçar Pessoa"],5:["Passo Nebuloso"],9:["Convocar Feérico"],13:["Porta Dimensional"],17:["Despistar"]},
  "Vigilante das Sombras":{3:["Disfarçar-se"],5:["Corda Extradimensional"],9:["Medo"],13:["Invisibilidade Maior"],17:["Similaridade"]},
  "Juramento da Devoção":{3:["Escudo da Fé","Proteção Contra o Bem e o Mal"],5:["Auxílio","Zona da Verdade"],9:["Dissipar Magia","Sinal de Esperança"],13:["Defensor da Fé","Movimentação Livre"],17:["Coluna de Chamas","Comunhão"]},
  "Juramento da Glória":{3:["Heroísmo","Raio Guia"],5:["Aprimorar Atributo","Arma Mágica"],9:["Celeridade","Proteção Contra Energia"],13:["Compulsão","Movimentação Livre"],17:["Lendas e Histórias","Presença Régia de Yolande"]},
  "Juramento dos Anciões":{3:["Falar com Animais","Golpe Constritor"],5:["Passo Nebuloso","Raio Lunar"],9:["Crescimento de Plantas","Proteção Contra Energia"],13:["Pele-Rocha","Tempestade Glacial"],17:["Comunhão com a Natureza","Passo Arbóreo"]},
  "Juramento da Vingança":{3:["Marca do Predador","Perdição"],5:["Paralisar Pessoa","Passo Nebuloso"],9:["Celeridade","Proteção Contra Energia"],13:["Banimento","Porta Dimensional"],17:["Paralisar Monstro","Vidência"]},
};
const SEMPRE_CLASSE = { // da própria classe
  "Druida":{1:["Falar com Animais"]}, "Guardião":{1:["Marca do Predador"]}, "Paladino":{2:["Destruição Divina"],5:["Convocar Montaria"]},
};
const METAMAGIAS = [
  {n:"Magia Acelerada", custo:2, r:"Uma magia de 1 Ação vira Ação Bônus. Não vale se já conjurou magia de 1º+ no turno."},
  {n:"Magia Agravada", custo:2, r:"Um alvo fica com Desvantagem na primeira salvaguarda contra a magia."},
  {n:"Magia Buscadora", custo:1, r:"Errou a jogada de ataque da magia? Role de novo. Soma com outra Metamagia.", soma:true},
  {n:"Magia Cautelosa", custo:1, r:"Algumas criaturas que você escolher passam automático na salvaguarda."},
  {n:"Magia Distante", custo:1, r:"Dobra o alcance; uma magia de toque passa a alcançar 9 m."},
  {n:"Magia Duplicada", custo:1, r:"Uma magia que poderia ter um alvo a mais no círculo acima ganha esse alvo."},
  {n:"Magia Persistente", custo:1, r:"Vantagem para manter a concentração desta magia."},
  {n:"Magia Potencializada", custo:1, r:"Rerrole alguns dados de dano (até o seu mod. de Carisma). Soma com outra Metamagia.", soma:true},
  {n:"Magia Sutil", custo:1, r:"Sem componentes verbal, somático nem material sem custo: ninguém percebe que você conjurou."},
  {n:"Magia Transmutada", custo:1, r:"Troca o tipo de dano por outro da lista (Ácido, Elétrico, Gélido, Ígneo, Trovejante, Venenoso)."},
];
const CUSTO_CRIAR = {1:[2,2],2:[3,3],3:[5,5],4:[6,7],5:[7,9]}; // círculo: [pontos, nível mínimo de Feiticeiro]
const INVOCACOES = [
  ["Armadura de Sombras",1,"","Armadura Arcana em si, sem espaço, à vontade.","Armadura Arcana"],
  ["Mente Mística",1,"","Vantagem para manter a concentração."],
  ["Pacto da Corrente",1,"","Convocar Familiar sem espaço, à vontade.","Convocar Familiar"],
  ["Pacto da Lâmina",1,"","Arma de pacto (não é magia)."],
  ["Pacto do Tomo",1,"","Livro das Sombras: 3 truques e 2 rituais de 1º círculo de qualquer lista."],
  ["Explosão Agonizante",2,"truque de dano","+Carisma no dano de um truque de Bruxo."],
  ["Explosão Repulsiva",2,"truque de dano com ataque","Empurra o alvo até 3 m."],
  ["Lança Mística",2,"truque de dano","Alcance maior no truque."],
  ["Lições dos Grandes Antigos",2,"","Um talento de Origem."],
  ["Máscara das Muitas Faces",2,"","Disfarçar-se sem espaço, à vontade.","Disfarçar-se"],
  ["Salto Sobrenatural",2,"","Salto em si, sem espaço, à vontade.","Salto"],
  ["Vigor Ínfero",2,"","Vitalidade Vazia em si, sem espaço, à vontade.","Vitalidade Vazia"],
  ["Visão Diabólica",2,"","Enxerga na escuridão mágica (não é magia)."],
  ["Visões Nebulosas",2,"","Imagem Silenciosa sem espaço, à vontade.","Imagem Silenciosa"],
  ["Investimento do Mestre da Corrente",5,"Pacto da Corrente","O familiar usa a sua CD."],
  ["Lâmina Sedenta",5,"Pacto da Lâmina","Ataque extra com a arma de pacto."],
  ["Mestre das Infindáveis Formas",5,"","Alterar-se sem espaço, à vontade.","Alterar-se"],
  ["Olhar de Duas Mentes",5,"","Conjura pelos sentidos da criatura ligada."],
  ["Passo Ascendente",5,"","Levitação em si, sem espaço, à vontade.","Levitação"],
  ["Presente das Profundezas",5,"","Respirar na Água 1× grátis por descanso longo.","Respirar na Água"],
  ["Punição Mística",5,"Pacto da Lâmina","Gasta 1 espaço de Pacto: 1d8 + 1d8 por círculo de dano Energético."],
  ["Uno com as Sombras",5,"","Invisibilidade em si, sem espaço, à vontade, só em meia-luz ou escuridão.","Invisibilidade"],
  ["Lamento das Sepulturas",7,"","Falar com Mortos sem espaço, à vontade.","Falar com Mortos"],
  ["Presente dos Protetores",9,"Pacto do Tomo","(não é magia)"],
  ["Sorvedouro de Vida",9,"Pacto da Lâmina","(não é magia)"],
  ["Visões de Reinos Distantes",9,"","Olho Arcano sem espaço, à vontade.","Olho Arcano"],
  ["Lâmina Devoradora",12,"Lâmina Sedenta","(não é magia)"],
  ["Visão da Bruxa",15,"","(não é magia)"],
];
const ESPECIES = {
  "Aasimar":{opcoes:{"Portador da Luz":{1:["Luz"]}}, atrFixo:"CAR"},
  "Elfo":{opcoes:{"Alto Elfo":{1:["Prestidigitação Arcana"],3:["Detectar Magia"],5:["Passo Nebuloso"]},"Drow":{1:["Luzes Dançantes"],3:["Fogo das Fadas"],5:["Escuridão"]},"Elfo Silvestre":{1:["Arte Druídica"],3:["Passos Largos"],5:["Passo Sem Rastro"]}}},
  "Gnomo":{opcoes:{"Gnomo das Rochas":{1:["Prestidigitação Arcana","Reparar"]},"Gnomo do Bosque":{1:["Ilusão Menor","Falar com Animais"]}}},
  "Tiferino":{opcoes:{"Abissal":{1:["Rajada de Veneno","Taumaturgia"],3:["Raio Nauseante"],5:["Paralisar Pessoa"]},"Ctônico":{1:["Toque Necrótico","Taumaturgia"],3:["Vitalidade Vazia"],5:["Raio do Enfraquecimento"]},"Infernal":{1:["Raio de Fogo","Taumaturgia"],3:["Repreensão Diabólica"],5:["Escuridão"]}}},
  "Humano":{}, "Anão":{}, "Draconato":{}, "Golias":{}, "Orc":{}, "Pequenino":{},
};
const ANTECEDENTES = {
  "Acólito":{atr:["INT","SAB","CAR"], iniciado:"Clérigo"}, "Andarilho":{atr:["DES","SAB","CAR"]}, "Artesão":{atr:["FOR","DES","INT"]},
  "Artista":{atr:["FOR","DES","CAR"]}, "Charlatão":{atr:["DES","CON","CAR"]}, "Criminoso":{atr:["DES","CON","INT"]},
  "Eremita":{atr:["CON","SAB","CAR"]}, "Escriba":{atr:["DES","INT","SAB"]}, "Fazendeiro":{atr:["FOR","CON","SAB"]},
  "Guarda":{atr:["FOR","INT","SAB"]}, "Guia":{atr:["DES","CON","SAB"], iniciado:"Druida"}, "Marinheiro":{atr:["FOR","DES","SAB"]},
  "Mercador":{atr:["CON","INT","CAR"]}, "Nobre":{atr:["FOR","INT","CAR"]}, "Sábio":{atr:["CON","INT","SAB"], iniciado:"Mago"},
  "Soldado":{atr:["FOR","DES","CON"]},
};
