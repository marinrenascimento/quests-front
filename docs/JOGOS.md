# Jogos: como o código está organizado

Guia para quem vai mexer na tela Jogos ou acrescentar um jogo. O que cada tela **deve fazer** está em `REGRAS_DE_NEGOCIO.md`, seções 13 e 14 (RN-270 em diante). Este arquivo explica **como o código faz**.

O conteúdo dos 3 jogos e a partida em que cada jogador parou ficam no back:

| Rota do back | Uso no app |
|--------------|------------|
| `GET /games/math/exercises?difficulty=` | Exercícios do Elfo Matemático do nível (`text`, `answer`). O app monta as opções de resposta. |
| `GET /games/spelling/words?difficulty=` | Palavras do Goblin Ortográfico do nível (`correct`, `shown`, `wrong`, `meaning`). |
| `GET /games/word-search/questions?difficulty=` | Perguntas do Mago da Ciência do nível (`subject`, `question`, `answer`). |
| `GET /games/progress` | A partida em que o jogador está em cada jogo (RN-370), lida pelo `useGameProgress`. |
| `POST /game-matches` `{ gameId, difficulty }` | Cada partida completa: dá 1 ponto e leva o jogador à próxima partida daquele jogo. Chamada pelo `useGameMatches`. |

O conteúdo fica num arquivo só, `src/seeders/data/games.json` do back, que o seed põe no banco. O teste `tests/unit/gameContent.test.js` do back confere o arquivo inteiro (respostas das contas, palavras e perguntas repetidas, tamanho das respostas). Para acrescentar itens, veja "Como acrescentar" em cada jogo.

## Telas

```
Home  ──"Jogos"──>  /jogos  ──Elfo Matemático─────>  /jogos/elfo    ──"Jogar"──>  /jogos/elfo/jogar?dificuldade=medio
                    lista   ──Goblin Ortográfico──>  /jogos/goblin  ──"Jogar"──>  /jogos/goblin/jogar?dificuldade=medio
                            ──Mago da Ciência─────>  /jogos/mago    ──"Jogar"──>  /jogos/mago/jogar?dificuldade=medio
                                                     preparação                   partida (tela cheia, sem TopBar)
```

| Rota | Arquivo | Template |
|------|---------|----------|
| `/jogos` | `app/(tabs)/jogos/index.tsx` | `GamesTemplate` |
| `/jogos/elfo` | `app/(tabs)/jogos/elfo/index.tsx` | `GameSetupTemplate` |
| `/jogos/elfo/jogar` | `app/(tabs)/jogos/elfo/jogar.tsx` | `MathGameTemplate` |
| `/jogos/goblin` | `app/(tabs)/jogos/goblin/index.tsx` | `GameSetupTemplate` |
| `/jogos/goblin/jogar` | `app/(tabs)/jogos/goblin/jogar.tsx` | `SpellingGameTemplate` |
| `/jogos/mago` | `app/(tabs)/jogos/mago/index.tsx` | `GameSetupTemplate` |
| `/jogos/mago/jogar` | `app/(tabs)/jogos/mago/jogar.tsx` | `WordSearchTemplate` |

A partida recebe o nível pela rota: `dificuldade` é `facil`, `medio` ou `dificil`. Aberta sem nível válido (ex.: link direto), a partida usa `DEFAULT_GAME_DIFFICULTY`.

A pilha fica em `app/(tabs)/jogos/_layout.tsx`, e a aba é registrada em `app/(tabs)/_layout.tsx`, com `popToTopOnBlur`.

## O que os jogos compartilham

| Arquivo | O que faz |
|---------|-----------|
| `constants/games.ts` | Lista dos jogos, textos, níveis (`GameDifficulty`), valores de cada jogo, das partidas (`GAME_MATCH_CONFIG`) e imagens. |
| `components/templates/GameSetupTemplate.tsx` | A preparação de um jogo: como jogar, a escolha do nível e "Jogar". Recebe os textos e os níveis por props. |
| `components/organisms/GameShowcase.tsx` | A vitrine da tela Jogos: o quadrado grande, que arrasta para o lado (`FlatList` horizontal com `pagingEnabled`), o retângulo verde do jogo em exibição e os ícones. Os 3 retângulos ficam um sobre o outro e só o do jogo em exibição aparece, para a altura não mudar ao trocar de jogo. |
| `components/molecules/GameShowcaseCard.tsx` | O quadrado grande: cenário e personagem, perto da base. O toque abre o jogo. |
| `components/molecules/GameInfoPanel.tsx` | O retângulo verde abaixo do quadrado grande: título e descrição do jogo. |
| `components/molecules/GameIconButton.tsx` | Um ícone: o toque leva o quadrado grande até o jogo. |
| `components/atoms/GameSceneImage.tsx` | Um quadrado com o cenário e o personagem por cima. Usa o `expo-image`, porque os cenários são PNGs grandes. |
| `hooks/useGameMatches.ts` | Partidas: calcula a partida atual a partir da partida salva e dos acertos, e soma os pontos às moedas do usuário. |
| `hooks/useGameProgress.ts` | Busca no back a partida em que o jogador parou naquele jogo. |
| `utils/gameQueue.ts` | `freshQueue`: a lista do nível em ordem aleatória, com os itens já usados na partida atual no fim. |
| `components/molecules/GameStatusBar.tsx` | A barra do topo do jogo: "Sair", vidas (opcional), número da partida (opcional) e contagem. |
| `components/molecules/GameAnswerButton.tsx` | Um botão de resposta. `textVariant` escolhe a fonte: `pixel` para números e `word` para palavras. |
| `components/atoms/LivesIndicator.tsx` | Os corações. |
| `components/atoms/GameWordText.tsx` | Uma palavra com acentos, na fonte Lilita One. |

## Partidas e pontos

Vale para os 3 jogos (RN-313). No Elfo e no Goblin, a partida tem 6 acertos; no Mago da Ciência, cada caça-palavras é uma partida, com 5 respostas.

- O reducer de cada jogo só conta os acertos em `score`. Quem transforma isso em partida é o `useGameMatches(score, itemsPerMatch, { gameId, difficulty, startMatch })`: `match` é a partida atual; `matchProgress` são os acertos nela; e `pointsEarned`, os pontos ganhos desde o último recomeço.
- **Partida salva (RN-370):** a tela da partida busca no back a partida em que o jogador parou (`useGameProgress`) e só aparece quando ela chega. O jogo começa nela (`startMatch`), do início. Só o número fica salvo: o andamento dentro da partida (monstros, palavras, respostas) se perde ao sair. A partida é uma por jogo, a mesma nos 3 níveis.
- Ao completar uma partida, o hook chama `POST /game-matches`, que dá o ponto e sobe a partida salva no back, na mesma transação. Uma ref guarda as partidas já registradas, para não registrar duas vezes.
- "Jogar" no fim de jogo zera `score`, mas não a partida: o hook guarda as partidas completas antes do recomeço (`earlierMatches`), e o jogador recomeça do início da partida em que estava. Os pontos já ganhos ficam.
- **Sem repetir na partida (RN-371):** cada reducer guarda os itens que já apareceram na partida atual (`matchTexts` no Elfo, `matchWords` no Goblin) e os zera ao completar a partida. Quando a fila do nível acaba, a lista nova vem do `freshQueue`, com esses itens no fim. No Mago, as 5 perguntas de um caça-palavras já são sempre diferentes (`takeQuestions`).
- Para mudar a quantidade de acertos ou de pontos por partida, use `GAME_MATCH_CONFIG` em `constants/games.ts`. No Mago da Ciência, a partida é o caça-palavras: a quantidade vem de `WORD_SEARCH_CONFIG.questionsPerPuzzle`.
- O Mago da Ciência não guarda um `score` à parte: ele passa `completed × 5 + respostas achadas` ao `useGameMatches`, mas, na fase `'completed'`, sem as respostas achadas, porque `completed` já conta as 5 daquele caça-palavras. Ao achar a 5ª resposta, a partida sobe e a contagem volta para 0/5 enquanto o aviso ainda está na tela, como no 6º acerto dos outros jogos.
- **O `score` passado ao `useGameMatches` só pode subir de 1 em 1 e só pode cair no recomeço.** Se ele pular uma partida inteira, o hook registra 2 partidas (2 POSTs); se cair, o hook entende que foi um recomeço e soma as partidas de antes de novo. Foi o que acontecia no Mago quando as 5 respostas e o caça-palavras completo contavam juntos: o total ia de 4 para 10 e, no próximo caça-palavras, caía para 5.

## Elfo Matemático

### Onde está cada coisa

| Arquivo | O que faz |
|---------|-----------|
| `utils/mathEquation.ts` | Embaralha os exercícios do nível (vindos do back) e monta as 3 respostas de cada um. Sem React. |
| `hooks/useMathGame.ts` | Regras da partida: vidas, contagem, resposta certa ou errada, próximo monstro e a fila de equações. O `mathGameReducer` não tem nada de tela. |
| `hooks/useMonsterWalk.ts` | Animação do monstro: caminhar, parar, retomar, aparecer, pular quando é atingido e sumir. |
| `hooks/useArrowShot.ts` | Voo da flecha, do arco do elfo até o monstro, a cada resposta. |
| `hooks/useHop.ts` | O pulo (`hopAnimation`), usado pelo monstro atingido, e o `useHop`, que faz o elfo pular a cada vida perdida. |
| `hooks/useAppActive.ts` | Avisa quando o app vai para segundo plano, para pausar. |
| `components/organisms/MathGameStage.tsx` | Desenha o cenário, o elfo, o monstro, a equação e a flecha. |
| `components/organisms/MathGameHud.tsx` | Desenha a barra do topo e as respostas. |

### Como uma partida anda

Cada monstro passa por estas fases (`MathGamePhase`):

```
              resposta certa (+1 monstro)
 walking  ──────────────────────────────>  defeated  ──flecha, pulo, sumiu──┐
    │                                                                       v
    ├── resposta errada, ainda com vidas: -1 vida, continua em walking   walking (monstro novo)
    │                                                                    ou over (sem vidas)
    ├── resposta errada, última vida (-1 vida) ──┐                          ^
    └── alcançou o elfo (-1 vida) ───────────────┴──>  leaving  ──sumiu─────┘
```

- **`walking`:** o monstro anda e as respostas valem. Resposta errada tira 1 vida e entra em `wrongOptions`, e o monstro continua andando; só a última vida muda a fase, para `leaving`.
- **`defeated`:** a resposta foi certa. O monstro para, espera a flecha chegar (`arrowMs`), pula (`hopMs`) e some (`fadeMs`).
- **`leaving`:** o monstro só some. Em `defeated` e `leaving`, as respostas e a chegada ao elfo são ignoradas. É isso que evita perder vida depois de acertar, quando os dois acontecem juntos.
- **`over`:** sem vidas. A tela mostra o modal de fim de jogo.

### Flecha e pulos

O reducer não sabe nada de animação: ele só conta. `shotId` sobe a cada resposta aceita (certa ou errada) e `hurtId` sobe a cada vida perdida. A tela reage à mudança: `useArrowShot(shotId)` atira a flecha e `useHop(hurtId)` faz o elfo pular. O pulo do monstro não precisa de contador, porque faz parte da fase `defeated`.

- **A regra vale no toque, não na animação:** a vida sai e a contagem sobe na hora do toque. A flecha só mostra o que já aconteceu.
- **A flecha acompanha o monstro:** o voo é `flight × distância`, e a distância sai do mesmo `progress` da caminhada. Na resposta errada, o monstro continua andando e a ponta ainda chega nele.
- **Contadores só sobem:** os hooks não reagem ao primeiro valor, e o `restart` mantém `shotId` e `hurtId`. Se voltassem a 0, a tela veria uma mudança e atiraria uma flecha ou faria o elfo pular ao recomeçar.

Quem conversa com quem:

1. O `useMathGame` guarda o estado e entrega `monsterId` e `phase` para a tela.
2. O `useMonsterWalk` reage a eles: `monsterId` novo recomeça a caminhada, e `phase === 'leaving'` faz o monstro sumir.
3. Quando a animação termina, ele chama de volta `monsterReached` ou `monsterGone`, e o `useMathGame` decide o que vem depois.

A **animação é quem decide** que o monstro chegou: não existe um segundo cronômetro que possa discordar dela. Ela usa o `Animated` do React Native com `useNativeDriver`, na thread nativa, então não trava se o JS estiver ocupado.

### Pausa

`paused` vem da tela (modal de sair aberto ou app em segundo plano). Pausar para a animação e guarda o tempo que falta em `remainingMs`; continuar anima o resto do caminho nesse tempo. Assim, a velocidade não muda depois de uma pausa.

### Como ajustar

| Quero mudar | Onde |
|-------------|------|
| Vidas, tempo do monstro, voo da flecha e duração dos pulos | `MATH_GAME_CONFIG` em `constants/games.ts` |
| Exercícios de um nível | `mathExercises` em `src/seeders/data/games.json` do back (veja "Como acrescentar exercícios"), e o `hint` do nível em `MATH_DIFFICULTY_OPTIONS` |
| Distância das respostas erradas | `MAX_WRONG_DISTANCE` em `utils/mathEquation.ts` |
| Tamanho e posição dos personagens, da equação e da flecha, e a altura dos pulos | Constantes no topo de `MathGameStage.tsx` |
| Altura do chão | `groundRatio` em `ELF_GAME_SCENE`, de 0 (topo do arquivo) a 1 (base) |

### Como acrescentar exercícios

Basta acrescentar uma linha em `mathExercises`, no `src/seeders/data/games.json` do back, com o próximo `position` do nível:

```json
{ "id": "exercicio-facil-81", "difficulty": "facil", "position": 81, "text": "2 + 7 = ?", "answer": 9 }
```

- Siga o tipo de conta do nível (RN-278): no Fácil, uma conta de `+`, `-` ou `×`; no Médio, de 2 a 4 números com `+`, `-`, `×` e `÷`, sem variáveis, raízes nem potências; no Difícil, `ax + b = c` (a resposta é o x), potências de 2² a 20² e de 2³ a 10³ (`5² = ?`, `2³ = ?`) e as raízes exatas delas (`√49 = ?`, `³√27 = ?`). Hoje todas as potências e raízes desses intervalos já estão na lista; para crescer o Difícil, acrescente equações.
- A resposta é inteira e não negativa, e as divisões são exatas. Use `×` e `÷`, e o hífen no lugar do sinal de menos.
- O texto não pode repetir outro do mesmo nível. O teste do back confere a resposta de cada conta.
- Para pôr os itens novos num banco que já tem o seed: `npx sequelize-cli db:seed --seed 20260101000006-games.js` (só insere o que falta).

### Cuidados

- **Fonte pixel:** a Press Start 2P tem `×`, `÷`, `²`, `³` e `√`, mas não tem o sinal de menos `−` (U+2212) nem a raiz cúbica `∛` (U+221B). Por isso a subtração usa o hífen e a raiz cúbica é escrita `³√`.
- **Equações longas:** a largura da caixa sai da quantidade de caracteres, porque a fonte pixel é monoespaçada. Acima de `EQUATION_MAX_WIDTH`, a fonte diminui, para a caixa não sair da tela quando o monstro chega perto do elfo.
- **Imagens:** `elfoJogo.png` e `monstro.png` têm margem transparente. O recorte visível está em `constants/games.ts` (`content`); se o arquivo mudar, é preciso medir de novo. A `flechaJogo.png` não tem margem e aponta para a direita. A flecha que voa sai de cima da flecha desenhada no arco (`ARROW_START`, `ARROW_LENGTH` e `ARROW_HEIGHT`, medidas no `elfoJogo.png`).
- **Direção:** o elfo olha para a direita e o monstro para a esquerda, nos próprios arquivos. Nada é espelhado no código.
- **Chão:** o fundo é cortado como `cover`. A posição do chão é calculada em `groundBottom` (`MathGameStage.tsx`), para os personagens pisarem na grama em qualquer proporção de tela.

## Goblin Ortográfico

### Onde está cada coisa

| Arquivo | O que faz |
|---------|-----------|
| `utils/spellingRounds.ts` | Embaralha as palavras do nível (vindas do back) e as opções de cada uma. Sem React. |
| `hooks/useSpellingGame.ts` | Regras da partida: vidas, contagem e próxima palavra. O `spellingGameReducer` não tem nada de tela. |
| `components/organisms/SpellingGameBoard.tsx` | Desenha a barra do topo, as opções e a palavra do meio. |
| `components/templates/SpellingGameTemplate.tsx` | Desenha o cenário, o goblin e o significado da palavra ao lado da mesinha, com o painel por cima. |
| `components/molecules/WordMeaningNote.tsx` | A nota pequena com o significado da palavra. |

### Como uma partida anda

```
              opção certa (+1 palavra)                  0,7 s
 choosing  ───────────────────────────>  correct  ─────────────>  choosing (próxima palavra)
    │
    ├── opção errada, ainda com vidas: -1 vida, a opção vai para wrongOptions e a palavra continua
    └── opção errada, última vida: -1 vida e vai para over
```

O nível só decide qual lista entra: a tela busca as palavras do nível no back e passa a lista para o `useSpellingGame`, que não sabe nada sobre níveis.

A partida guarda a lista embaralhada em `queue` e tira uma palavra por vez. Quando ela acaba, a próxima lista já vem pronta na ação `next` (`freshRounds`). Assim, o reducer não tem nada aleatório e pode ser testado sozinho.

Não há tempo correndo. Por isso, ao contrário do Elfo Matemático, este jogo não precisa de pausa nem de `useAppActive`: o único timer é o da pausa de 0,7 s depois de acertar.

### Como acrescentar palavras

Basta acrescentar uma linha em `spellingWords`, no `src/seeders/data/games.json` do back, com o próximo `position` do nível (depois, o mesmo comando de seed dos exercícios do Elfo):

```json
{
  "id": "palavra-exibicao",
  "difficulty": "medio",
  "position": 1,
  "correct": "exibição",
  "shown": "essibissao",
  "wrong": ["exibizão", "ezibissão"],
  "meaning": "Ato de mostrar algo ao público; apresentação."
}
```

- `correct` é a escrita correta; `shown` aparece no meio da tela; `wrong` são as 2 opções erradas; `meaning` é o significado, que aparece ao lado do goblin.
- O significado é curto (até umas 10 palavras cabem bem na nota) e nunca contém a própria palavra, senão entrega a resposta.
- As 4 formas precisam ser diferentes entre si, e a palavra fica em um nível só.
- Nenhuma forma errada pode ser uma palavra que existe (ex.: "sessão" como erro de "seção"), porque o jogador estaria certo. A exceção é quando o significado deixa claro qual das duas se procura (ex.: "comprimento" como erro de "cumprimento", com o significado "saudação").
- Escreva em minúsculas e confira se a palavra cabe no botão (até 14 letras cabem sem diminuir muito).

### Como ajustar

| Quero mudar | Onde |
|-------------|------|
| Vidas e pausa depois de acertar | `SPELLING_GAME_CONFIG` em `constants/games.ts` |
| Texto do que cai em cada nível | `SPELLING_DIFFICULTY_OPTIONS` em `constants/games.ts` |
| Tamanho e posição do goblin e da nota do significado | Constantes no topo de `SpellingGameTemplate.tsx` |
| Fonte da nota do significado | `TEXT_SIZE` em `WordMeaningNote.tsx` |
| Tamanho da palavra errada, do "Qual é a Escrita Certa?" e das opções | `WORD_SIZE` e `PROMPT_SIZE` em `SpellingGameBoard.tsx` e `WORD_TEXT_SIZE` em `GameAnswerButton.tsx` |

### Cuidados

- **Fonte das palavras:** use sempre o `GameWordText`, nunca o `PixelText`. A fonte pixel escreve em caixa alta e quase não mostra os acentos, e aqui o acento faz parte da resposta.
- **Opções empilhadas:** a linha em volta de cada botão (`optionRow`) dá a largura ao `flex: 1` do `GameAnswerButton`. Sem ela, o botão perderia a altura numa coluna.
- **Leitor de tela:** ele lê a palavra errada e as opções como estão escritas, então a pronúncia pode não mostrar a diferença entre elas.

## Mago da Ciência

O jogo é um caça-palavras com perguntas de ciências da natureza (biologia e química). No código, ele continua com os nomes do formato: `WORD_SEARCH_*`, `useWordSearchGame` e `WordSearchBoard`. A rota é `/jogos/mago`, e o id na lista é `mago-da-ciencia`.

### Onde está cada coisa

| Arquivo | O que faz |
|---------|-----------|
| `utils/wordSearch.ts` | Monta a grade (`buildPuzzle`), tira as perguntas da fila (`takeQuestions`) e calcula a linha reta de uma seleção (`lineCells`). Sem React. |
| `hooks/useWordSearchGame.ts` | Regras da partida: conferir a seleção, contagem e próximo caça-palavras. O `wordSearchReducer` não tem nada de tela. |
| `components/organisms/WordSearchGrid.tsx` | A grade e os gestos: arrastar e tocar. |
| `components/organisms/WordSearchBoard.tsx` | Desenha a barra do topo, as perguntas e a grade. |
| `components/molecules/WordSearchQuestionRow.tsx` | Uma pergunta, com a resposta depois de achada. |
| `components/atoms/WordSearchCell.tsx` | Uma casa da grade. |
| `components/templates/WordSearchTemplate.tsx` | Desenha o cenário, com o painel e o aviso por cima. O mago só aparece na vitrine. |

### Como uma partida anda

```
              achou a 5ª resposta (+1 partida)                     2,5 s
 searching  ───────────────────────────────────>  completed  ─────────────>  searching (outro caça-palavras)
    │
    ├── achou da 1ª à 4ª resposta: as casas entram em foundCells
    └── seleção errada: as casas entram em missCells e saem depois de 0,4 s
```

A seleção é conferida pelas **letras**, nos dois sentidos, e não pela posição em que a resposta foi escondida. Assim, se as letras do preenchimento formarem a mesma palavra por acaso em outro lugar, ela também vale, porque o jogador não teria como saber qual é a "certa".

### O gesto

A grade usa o sistema de responder do React Native (`onResponderGrant`, `onResponderMove` e `onResponderRelease`), sem bibliotecas:

- **Coordenadas:** `pointerEvents="box-only"` faz os toques caírem sempre na grade, então `locationX` é relativo a ela. No arraste, a casa sai do começo do toque somado à distância em `pageX`, que funciona igual em todas as plataformas.
- **Arraste ou toque:** se o dedo soltar em outra casa, foi um arraste; na mesma casa, foi um toque, que fica guardado em `anchor` à espera do segundo.
- **Linha reta:** `lineCells` escolhe a reta mais próxima. Se o dedo andou o dobro numa direção, a linha fica nessa direção; senão, fica na diagonal.

### Como ajustar

| Quero mudar | Onde |
|-------------|------|
| Tamanho da grade e direções de um nível | `WORD_SEARCH_LEVELS` em `constants/games.ts`, e o texto em `WORD_SEARCH_DIFFICULTY_OPTIONS` |
| Quantidade de perguntas (e de respostas por partida) e pausas | `WORD_SEARCH_CONFIG` em `constants/games.ts` |

### Como acrescentar perguntas

Basta acrescentar uma linha em `wordSearchQuestions`, no `src/seeders/data/games.json` do back, com o próximo `position` do nível (depois, o mesmo comando de seed dos exercícios do Elfo):

```json
{ "id": "pergunta-facil-coracao", "difficulty": "facil", "position": 1, "subjectId": "biologia", "question": "Qual órgão bombeia o sangue pelo corpo?", "answer": "coração" }
```

- A resposta precisa ser **uma palavra só**, sem espaço nem hífen.
- Ela precisa caber na grade do nível: até 8 letras no Fácil, 10 no Médio e 12 no Difícil. Se não couber, `buildPuzzle` dá erro.
- Escreva a resposta com os acentos: a versão sem acentos da grade é gerada por `answerLetters`.
- Uma resposta não pode repetir nem estar dentro de outra do mesmo nível, e a pergunta não pode conter a resposta.
- As 5 respostas de um caça-palavras precisam caber juntas na grade. Com as listas atuais, até as 5 maiores de cada nível cabem; se entrarem respostas bem longas, confira (o `buildPuzzle` tenta 50 grades antes de dar erro).

### Cuidados

- **Última letra do arraste:** ao soltar, a casa final sai do próprio evento, e os dados do gesto ficam numa ref. Num arraste rápido, o dedo solta antes de a tela desenhar o último movimento, e o estado `press` ainda teria a casa anterior. Por isso ele serve só para mostrar a seleção.
- **A grade não pode pular:** cada pergunta tem sempre a altura de 2 linhas (`WordSearchQuestionRow`). Sem isso, a grade desceria a cada resposta achada, com o jogador procurando nela.
- **Seleção de texto na web:** as casas usam `selectable={false}`. Sem isso, o navegador seleciona as letras, e o arraste seguinte vira "arrastar texto".
- **Leitor de tela:** o jogo não pode ser jogado com ele, porque a grade é um elemento só, sem casas individuais. As perguntas e as respostas são lidas, mas selecionar letras exige ver a grade.

## Como acrescentar um jogo

A tela Jogos mostra os 3 jogos da lista `GAMES`. Para acrescentar outro:

1. Registre as regras em `REGRAS_DE_NEGOCIO.md`, na seção 14, com o próximo ID livre.
2. Em `constants/games.ts`, acrescente o jogo em `GAMES`, com um `id` novo, e crie os textos dele.
3. Crie as rotas em `app/(tabs)/jogos/<jogo>/`. Se o jogo tiver níveis, a preparação é um `GameSetupTemplate` com os textos e os níveis dele, criados com `difficultyOptions`.
4. Em `app/(tabs)/jogos/index.tsx`, abra a rota nova em `handleGamePress`.
5. Na partida, siga o padrão de saída da RN-285: `GameStatusBar`, `useLeaveConfirm` e o `ConfirmModal`. Se houver tempo correndo, pause também com `useAppActive`.
6. Deixe as regras num reducer sem nada de tela, como `mathGameReducer`, `spellingGameReducer` e `wordSearchReducer`.

O `MathGameStage`, o `MathGameHud`, o `SpellingGameBoard`, o `WordSearchBoard` e os hooks de cada partida são específicos daquele jogo.

## Como testar à mão

Com `npx expo start`, abra o app e confira.

**Tela Jogos**

- [ ] Home > Jogos abre a vitrine, com o Elfo no quadrado grande e o ícone dele em destaque.
- [ ] O quadrado grande mostra só o cenário e o personagem, perto da base e sem encostar na borda.
- [ ] Abaixo dele, o retângulo verde mostra o título e a descrição do jogo em exibição.
- [ ] Arrastar para o lado mostra outro jogo, e o retângulo verde e o destaque do ícone acompanham. Os ícones não mudam de lugar.
- [ ] Tocar num ícone leva o quadrado grande até o jogo, sem abrir.
- [ ] Tocar no quadrado grande abre a preparação do jogo em exibição.

**Elfo Matemático**

- [ ] Na preparação, cada nível muda o texto do que cai.
- [ ] No Fácil aparecem contas de mais, menos e vezes, como `3 × 4 = ?`.
- [ ] No Médio aparecem contas com até 4 números, como `3 + 4 × 2 - 1 = ?`, inteiras em cima do monstro.
- [ ] No Difícil aparecem também potências e raízes, como `5² = ?`, `2³ = ?`, `√49 = ?` e `³√27 = ?`.
- [ ] Toda resposta, certa ou errada, faz uma flecha voar do arco do elfo até o monstro.
- [ ] Resposta errada fica vermelha, tira 1 vida, o elfo pula e o monstro continua andando; tocar nela de novo não tira outra vida.
- [ ] Errar na última vida faz o monstro sumir e mostra "Fim de Jogo!".
- [ ] Resposta certa para o monstro; a flecha o atinge, ele pula e some; soma 1 em "x/6 MONSTROS" e traz outra equação.
- [ ] O 6º monstro troca o número da partida, volta a contagem para 0/6 e soma 1 ponto às moedas do TopBar, que aparecem ao sair do jogo.
- [ ] Sem responder, o monstro alcança o elfo em cerca de 12 s, tira 1 vida e o elfo pula.
- [ ] "Jogar" depois do fim de jogo não atira flecha nem faz o elfo pular.
- [ ] Sem vidas, aparece "Fim de Jogo!"; "Jogar" recomeça no mesmo nível e "Sair" volta para a preparação.
- [ ] "Sair" sem progresso sai direto; com progresso, pergunta, e o monstro para enquanto o aviso está aberto.
- [ ] Mandar o app para segundo plano e voltar: o monstro continua de onde estava.

**Goblin Ortográfico**

- [ ] Na preparação, cada nível muda o texto do que cai, e a partida só traz palavras daquele nível.
- [ ] As palavras aparecem com os acentos visíveis, como em "exibição".
- [ ] A caixa da palavra errada tem as laterais alinhadas às das opções, com o texto grande, e continua no meio da tela.
- [ ] Ao lado da mesinha do goblin aparece o significado da palavra, em fonte pequena, sem a palavra escrita, e ele troca junto com a palavra.
- [ ] Opção errada fica vermelha, tira 1 vida e a palavra continua; tocar nela de novo não tira outra vida.
- [ ] Opção certa fica verde, soma 1 em "x/6 PALAVRAS" e vem outra palavra.
- [ ] A 6ª palavra troca o número da partida, volta a contagem para 0/6 e soma 1 ponto às moedas do TopBar.
- [ ] Sem vidas, aparece "Fim de Jogo!"; "Jogar" recomeça no mesmo nível e "Sair" volta para a preparação.
- [ ] "Sair" sem progresso sai direto; com progresso, pergunta.

**Mago da Ciência**

- [ ] Na preparação, cada nível muda o texto, e a grade tem 8, 10 ou 12 casas por lado.
- [ ] O mago não aparece na partida, só o cenário.
- [ ] Arrastar da primeira à última letra acha a resposta, também de trás para a frente e rápido, sem perder a última letra.
- [ ] Tocar na primeira e na última letra também acha; tocar duas vezes na mesma casa desmarca.
- [ ] Seleção errada fica vermelha por um instante e não conta.
- [ ] Ao achar uma resposta, ela aparece abaixo da pergunta e a grade não sai do lugar.
- [ ] Cada caça-palavras tem 5 perguntas, e a barra do topo mostra "PARTIDA 1" e "0/5 RESPOSTAS".
- [ ] Cada resposta achada soma 1 em "x/5 RESPOSTAS".
- [ ] Ao achar as 5, aparece o aviso, o número da partida sobe, a contagem volta para 0/5, 1 ponto vai para as moedas e vem outro caça-palavras sozinho.
- [ ] Arrastar na grade não rola nem volta a tela (no iOS, conferir perto da borda esquerda).
- [ ] "Sair" sem progresso sai direto; com progresso, pergunta.

**Nos jogos em geral**

- [ ] Usuário novo começa na partida 1 nos 3 jogos.
- [ ] Completar uma partida, sair e entrar de novo: o jogo abre na partida seguinte, do início (Elfo com todos os monstros, Goblin e Mago com a contagem em 0).
- [ ] Sair no meio, fechar o app ou perder ("Jogar" depois do "Fim de Jogo!"): continua na mesma partida, do início.
- [ ] A partida de um jogo não muda a dos outros, e entrar pelo outro aparelho mostra a mesma.
- [ ] Dentro de uma partida, nenhuma conta, palavra ou pergunta aparece duas vezes, e recomeçar traz outra ordem.

- [ ] No Android, o botão de voltar segue as mesmas regras do "Sair".
- [ ] No iOS, com progresso, o gesto de voltar por deslize fica desligado.
