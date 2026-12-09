# Progressão: pontuação, joia e item desbloqueado

Tabela montada a partir das regras do código. Se uma delas mudar, atualize esta tabela.

- **Nível:** `levelForCoins` (`constants/ranking.ts` no front, `src/utils/level.js` no back). Um nível a cada 1.000 moedas (`COINS_PER_LEVEL`), de 0 a 20 (`MAX_LEVEL`). Acima de 20.000 moedas o nível fica em 20 (RN-093, RN-097).
- **Joia (faixa):** `rankLevelForCoins` no front e `tierForCoins` no back. São 3 níveis por faixa, na ordem Bronze, Prata, Ouro, Ametista, Rubi, Esmeralda e Diamante (RN-093).
- **Item:** `REQUIRED_LEVEL` em `constants/profile.ts` e o seeder `20260101000001-avatars-backgrounds.js` do back.
  - Os avatares vão do nível 0 ao 13 (Versão 1 do 0 ao 6, Versão 2 do 7 ao 13, RN-094).
  - Os fundos vão do 14 ao 20 (RN-100).
- **Pontuação:** são as moedas acumuladas (RN-092). Cada item é liberado ao atingir `nível × 1.000`. É esse valor que aparece nos quadrados bloqueados do Perfil (RN-344).

| Pontuação | Joia atingida | Item desbloqueado |
|---:|---|---|
| 0 pts | Bronze | Avatar Cavaleiro (Versão 1), o avatar padrão |
| 1.000 pts | Bronze | Avatar Goblin (Versão 1) |
| 2.000 pts | Bronze | Avatar Rei (Versão 1) |
| 3.000 pts | Prata | Avatar Mago (Versão 1) |
| 4.000 pts | Prata | Avatar Fada (Versão 1) |
| 5.000 pts | Prata | Avatar Esqueleto de Manto Negro (Versão 1) |
| 6.000 pts | Ouro | Avatar Elfo (Versão 1) |
| 7.000 pts | Ouro | Avatar Cavaleiro Dourado (Versão 2) |
| 8.000 pts | Ouro | Avatar Goblin de Terno (Versão 2) |
| 9.000 pts | Ametista | Avatar Rei de Roupa Nova (Versão 2) |
| 10.000 pts | Ametista | Avatar Mago de Estrelas (Versão 2) |
| 11.000 pts | Ametista | Avatar Fada das Flores (Versão 2) |
| 12.000 pts | Rubi | Avatar Esqueleto (Versão 2) |
| 13.000 pts | Rubi | Avatar Elfo de Manto Branco (Versão 2) |
| 14.000 pts | Rubi | Fundo do Cavaleiro |
| 15.000 pts | Esmeralda | Fundo do Goblin |
| 16.000 pts | Esmeralda | Fundo do Mago |
| 17.000 pts | Esmeralda | Fundo da Fada |
| 18.000 pts | Diamante | Fundo do Esqueleto |
| 19.000 pts | Diamante | Fundo do Elfo |
| 20.000 pts | Diamante | Fundo do Rei |

"Sem Fundo" está sempre liberado e não entra na tabela (RN-335). Cada nível libera exatamente um item, então a joia muda nos níveis 3 (Prata), 6 (Ouro), 9 (Ametista), 12 (Rubi), 15 (Esmeralda) e 18 (Diamante).
