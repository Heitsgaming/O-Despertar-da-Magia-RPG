// Grimório — as mesas do Heitor (protótipo 4, 14/12/2026).
// Mesa nova: acrescente uma linha {id:"...", nome:"...", tema:"trevas" ou "delta", cor:"#rrggbb"}. Nunca mude o id de uma mesa que já existe (os perfis guardam o id).
"use strict";
const MESAS = [
  {id:"eletrorpg",    nome:"EletroRPG",    tema:"delta",  cor:"#e3a857"},   // o delta: pôr do sol de batalha
  {id:"dark-fantasy", nome:"Dark Fantasy", tema:"trevas", cor:"#A33B3B"},
];
// Senha de mestre (para trocar a mesa de um perfil), embaralhada: SHA-256 de "grimorio:" + senha.
const SENHA_MESTRE = "ab4e231e95884707548b5a39d8174402fb612c5a5fe3ed77dc8b5f5d5d04f687";
