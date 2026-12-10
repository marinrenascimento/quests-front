# Registro de alterações

Mudanças feitas em lote, com o que mudou, onde e como funciona. As regras de negócio de cada item também estão em `docs/REGRAS_DE_NEGOCIO.md` (ID indicado em cada seção).

## Dezembro de 2026

### 1. Mostrar/ocultar senha no login e no cadastro (RN-014)

**O que mudou:** o campo "Senha" do login e os campos "Senha" e "Repita a Senha" do cadastro ganharam um ícone de olho no canto direito, dentro do campo. Tocar no olho alterna entre mostrar e ocultar o texto; o ícone troca entre olho riscado (oculto, estado inicial) e olho aberto (visível). No cadastro, cada campo tem o próprio estado.

**Arquivos:**
- `components/molecules/FormField.tsx`: nova prop opcional `passwordToggle`. Com ela, o `FormField` guarda o estado `visible` (começa em `false`), passa `secureTextEntry={!visible}` para o `InputField` e desenha um `Pressable` com o ícone `eye-off-outline`/`eye-outline` (`MaterialCommunityIcons`) em posição absoluta, centralizado na altura do campo. O campo recebe um `paddingRight` extra (48 no `filled`, 38 no `outlined`) para o texto não passar por baixo do ícone. A cor do ícone é a do placeholder (`Palette.placeholder`), então o estilo do campo não muda.
- `components/organisms/LoginForm.tsx` e `components/organisms/RegisterForm.tsx`: os campos de senha trocaram `secureTextEntry` por `passwordToggle`.

**Como funciona:** como o estado fica dentro de cada `FormField`, dois campos de senha na mesma tela são independentes. Os outros usos do `FormField` (perfil, modais, formulários de deck/prova) não passam a prop e continuam iguais.

### 2. Mais perguntas nos jogos (RN-278, RN-289, RN-371)

**O que mudou:** cada nível dos 3 jogos ganhou bastante conteúdo novo, seguindo o tipo e a dificuldade do nível.

| Jogo | Nível | Antes | Agora |
|------|-------|------:|------:|
| Elfo Matemático (exercícios) | Fácil | 40 | 80 |
| Elfo Matemático (exercícios) | Médio | 40 | 80 |
| Elfo Matemático (exercícios) | Difícil | 40 | 80 |
| Goblin Ortográfico (palavras) | Fácil | 26 | 50 |
| Goblin Ortográfico (palavras) | Médio | 26 | 50 |
| Goblin Ortográfico (palavras) | Difícil | 26 | 50 |
| Mago da Ciência (perguntas) | Fácil | 25 | 50 |
| Mago da Ciência (perguntas) | Médio | 27 | 50 |
| Mago da Ciência (perguntas) | Difícil | 30 | 50 |

**Arquivos:**
- Back, `src/seeders/data/games.json`: só inserções no fim de cada lista (`mathExercises`, `spellingWords`, `wordSearchQuestions`), com o próximo `position` de cada nível. Nenhum item antigo mudou.
- Front, `docs/REGRAS_DE_NEGOCIO.md` (RN-278, RN-289, RN-371) e `docs/JOGOS.md`: quantidades e limites atualizados.

**Como foi feito e conferido:**
- **Elfo Matemático:** Fácil e Médio seguem exatamente os limites da RN-278 (Fácil: somas de 1 a 10 mais 1 a 10, subtrações até 20 sem negativo e vezes de 2 a 5; Médio: 2 a 4 números, divisões exatas, resultado não negativo). No Difícil, as potências e raízes de 2² a 15² e de 2³ a 6³ já estavam quase todas usadas. Para manter os 3 grupos em quantidades parecidas, a faixa passou para 2² a 20² e 2³ a 10³ (e as raízes exatas delas). Hoje o Difícil tem 24 equações, 28 potências e 28 raízes. Todas as contas são resolvidas de novo pelo teste `tests/unit/gameContent.test.js` do back.
- **Goblin Ortográfico:** 72 palavras novas, escritas à mão. Fácil: palavras do dia a dia; Médio: s/ss/ç/z/x/ch/g/j/h que confundem; Difícil: palavras longas ou pouco comuns. As 4 formas são diferentes, as erradas não são palavras que existem, nenhuma passa de 14 letras e o significado não contém a palavra.
- **Mago da Ciência:** 68 perguntas novas de biologia e química, com respostas de uma palavra, sem repetir entre os níveis, dentro do tamanho da grade (8/10/12 letras) e sem uma resposta dentro de outra do mesmo nível. O tamanho máximo das respostas de cada nível não mudou, então as 5 respostas de uma partida continuam cabendo juntas na grade.
- **Banco:** os itens novos foram inseridos com `npx sequelize-cli db:seed --seed 20260101000006-games.js`, que só insere o que falta (pelo `id`). Quem já tem o banco deve rodar o mesmo comando.

### 3. Modal de resultado ao entregar a prova (RN-152, RN-160)

**O que mudou:** depois de "Entregar prova" → "Sim", e só se a entrega for salva no back, abre o modal "Prova Entregue!". Ele mostra o nome da prova na moldura de cantos e os quadros Total de Questões, Acertos (verde), Erros (vermelho) e Em Branco (cinza, só quando há alguma em branco). "Voltar" fecha e sai da prova, para a mesma tela de antes.

**Arquivos:**
- Back, `src/services/attemptService.js`: a resposta de `POST /attempts/:id/submit` ganhou `wrongCount` (respondidas − acertos) e `blankCount` (total − respondidas), além do que já tinha (`total`, `answered`, `correctCount`, `coinsEarned`, `coins`). Os números saem das respostas que acabaram de ser salvas, os mesmos que o Relatório lê.
- Back, `tests/integration/exams.test.js`: novo teste "o resultado da entrega (modal) bate com o Relatório". É a prova de teste: 5 questões, 2 certas, 2 erradas e 1 em branco, mais uma realização abandonada antes. A entrega devolve 5/4/2/2/1, e o Relatório semanal e o mensal mostram 2 acertadas, 4 respondidas e 50% de acerto.
- Front, `hooks/useExamAttempt.ts`: `submit` devolve o resultado (`ExamResult`) ou `null`, e houve a correção descrita abaixo.
- Front, `components/molecules/ExamResultStat.tsx` (novo): quadro com faixa colorida no topo, número em fonte pixel e rótulo.
- Front, `components/organisms/ExamResultModal.tsx` (novo): o modal, com as mesmas medidas, sombra e botão do `ConfirmModal`.
- Front, `app/(tabs)/provas/[provaId]/estudar.tsx`: guarda o resultado da entrega, abre o modal e só sai da prova ao fechá-lo. Com o modal aberto, o voltar do Android é tratado por ele.
- Front, `constants/exams.ts` (`EXAM_RESULT_CONTENT`) e `constants/theme.ts` (`examResultCorrect`, `examResultWrong`, `examResultBlank`).

**Conferência com o Relatório:** os dados salvos no banco de desenvolvimento foram auditados. Nas 33 entregas, `correctCount` bate com as respostas corretas e com as moedas. Não há resposta repetida, resposta de questão fora da prova, gabarito divergente nem resposta em realização abandonada. A questão em branco não gera linha em `attempt_answers`, então não conta como erro nem como acerto no Relatório (RN-190), o mesmo critério do modal.

**Divergência encontrada e corrigida (prova não salva):** no `useExamAttempt`, quando o efeito que cria a realização rodava duas vezes (StrictMode em desenvolvimento, ou a tela fechando e abrindo rápido), a resposta da criação "velha" sobrescrevia a realização atual e marcava tudo como encerrado (`closedRef`). Com isso, "Entregar prova" falhava sem aviso (a prova não era salva) ou caía numa realização já abandonada. Também no StrictMode, o abandono ao desmontar encerrava a realização do estudo por disciplina, que já existe ao abrir a tela. Agora:
- uma criação que chega depois de a tela fechar só abandona a si mesma;
- o abandono ao sair espera um instante e é cancelado se a tela montar de novo logo em seguida;
- entregar uma realização já encerrada mostra o aviso "Essa Prova Já Foi Encerrada." em vez de falhar em silêncio.

### 4. Questões repetidas no banco (RN-251, RN-267)

**Causa:** o seed das provas (`src/seeders/data/mocks.json` do back) montava quase todas as provas com as mesmas 21 questões copiadas. Eram 18 provas de usuário e 6 de vestibular, com até 21 cópias de cada questão (mesmo enunciado, conteúdo e dificuldade). O sorteio do Estudar por Disciplina (`startSubjectAttempt`) embaralhava os ids de todas as questões da disciplina e, como cada cópia tinha um id diferente, várias cópias da mesma questão caíam na mesma prova. Não havia quase-duplicatas além dessas: a comparação por similaridade de texto não achou outros pares.

**Números:**

| | Quantidade |
|---|---:|
| Questões no banco (ativas) antes | 432 |
| Enunciados distintos antes | 34 |
| Grupos de questões repetidas | 21 |
| Duplicatas encontradas (cópias além da 1ª de cada grupo) | 398 |
| Duplicatas removidas | 398 (275 com soft delete, porque já tinham sido usadas em realizações; 123 apagadas de vez) |
| Questões novas e inéditas criadas | 398 (mesma disciplina, conteúdo e dificuldade de cada cópia) |
| Questões ativas depois | 432, todas com enunciados distintos |

Questões novas por conteúdo (e dificuldade): Equações do 1º grau (fácil) 19, Concordância verbal (médio) 20, Revolução Francesa (difícil) 20, Climas do Brasil (fácil) 20, Cinemática (médio) 19, Estequiometria (difícil) 20, Citologia (fácil) 19, Porcentagem (médio) 19, Figuras de linguagem (difícil) 19, Era Vargas (fácil) 19, Urbanização (médio) 18, Eletrodinâmica (difícil) 18, Tabela Periódica (fácil) 18, Genética (médio) 19, Funções do 2º grau (difícil) 18, Classes de palavras (fácil) 19, Guerra Fria (médio) 18, Cartografia (difícil) 19, Leis de Newton (fácil) 19, Soluções (médio) 19, Ecologia (difícil) 19.

**Arquivos (back):**
- `src/seeders/data/mocks.json`: cada cópia virou uma questão nova, no mesmo lugar da prova, com id `<id antigo>-v2` e o campo `replaces` com o id da cópia. Cada questão tem 5 alternativas e 1 correta. Antes de gravar, um script conferiu que nenhum enunciado repete (nem com o banco) e que nenhum par passa de 0,85 de similaridade.
- `src/seeders/20260101000008-replace-duplicate-questions.js` (novo): leva a troca para um banco que já tinha o seed antigo. Ele exclui cada cópia com a regra do app (`deleteQuestion`): soft delete e posição negativa se a cópia já foi usada; exclusão definitiva se não. Depois insere a nova na mesma posição. É idempotente e não faz nada num banco novo. Já foi rodado no `database.sqlite` de desenvolvimento.
- `src/services/attemptService.js`: o sorteio deixa só uma questão por enunciado e ordena pela última vez em que o usuário viu cada enunciado (nunca vistas primeiro). A seleção final é embaralhada. A realização de uma prova salva também ignora enunciados repetidos.
- `src/services/examService.js`: criar a prova, adicionar ou editar questão com enunciado igual ao de outra da mesma prova responde `409 REPEATED_QUESTION` ("Essa Questão Já Está na Prova."), que o app mostra no aviso de erro.
- `src/utils/normalizeSearch.js`: `statementKey`, a chave de comparação do enunciado (sem maiúsculas, acentos e espaços extras).
- `tests/helpers/db.js`: `questionData` gera um enunciado diferente a cada chamada. `tests/integration/exams.test.js`: testes novos para a prova sem repetição e para o sorteio que não repete e prefere as não vistas.

**Para atualizar outro banco:** `npx sequelize-cli db:seed --seed 20260101000008-replace-duplicate-questions.js` (na pasta do back).

### 5. Pontuação necessária nos avatares e fundos bloqueados (RN-344)

**O que mudou:** em "Escolher Avatar" e "Escolher Fundo" do Perfil, **só** os quadrados bloqueados (em cinza) mostram, em fonte pequena na parte de baixo, a pontuação total que libera o item, como "1.000 pts" ou "14.000 pts". É o valor exigido, não quanto falta. Os quadrados liberados e o "Sem Fundo" não mostram nada. O texto é branco com contorno verde escuro (`Palette.forest`), legível sobre a imagem cinza. Ele fica embaixo e não cobre a marca de escolhido, que fica no canto de cima. O leitor de tela lê "Nome, 1.000 pts".

**Como funciona:** a pontuação é `nível exigido × 1.000` (`COINS_PER_LEVEL`). O nível exigido é o mesmo que já decide se o item está bloqueado (`REQUIRED_LEVEL`), então o texto e o bloqueio nunca divergem. Ao subir de nível, o item volta a ter cor e o texto some.

**Arquivos (front):**
- `constants/profile.ts`:
  - `profileImageRequiredCoins(id)` (nova) devolve a pontuação que libera o avatar ou fundo.
  - O texto `PROFILE_CONTENT.lockedPointsLabel` (`"<pontos> pts"`) é novo.
- `components/atoms/ImageOptionTile.tsx`:
  - Nova prop opcional `lockedCaption`, desenhada só com `locked`.
  - O texto fica em posição absoluta, centralizado, a 2 px da borda de baixo, em Inter negrito de 7,5 px do mockup (escalado).
  - O contorno são 8 cópias do texto em verde escuro, deslocadas em círculo, a mesma técnica do `OutlinedText`, que um atom não pode importar.
  - Nada muda nos quadrados sem `lockedCaption` ou desbloqueados.
- `components/organisms/ImagePickerCard.tsx`: nova prop opcional `lockedCaption(id)`, repassada para cada quadrado.
- `components/templates/ProfileTemplate.tsx`: monta o texto com `formatThousands(profileImageRequiredCoins(id))` e o passa aos dois cartões.
- `docs/REGRAS_DE_NEGOCIO.md`: RN-344.

### 6. Tabela de progressão

A tabela de pontuação, joia e item desbloqueado (todos os avatares da Versão 1 e da Versão 2 e todos os fundos) está em `docs/PROGRESSAO.md`. Ela foi montada a partir de `levelForCoins` e `rankLevelForCoins` (`constants/ranking.ts`, iguais a `src/utils/level.js` do back), de `REQUIRED_LEVEL` (`constants/profile.ts`) e do seeder `20260101000001-avatars-backgrounds.js` do back. O `README.md` passou a citar `docs/PROGRESSAO.md` e este arquivo.

## Dezembro de 2026 (2º lote)

### 1. Acertos ao tocar na barra de "Desempenho por Matéria" (RN-194)

**O que mudou:** no Relatório (semanal e mensal), cada barra do cartão "Desempenho por Matéria" pode ser tocada em qualquer ponto, na parte verde ou na branca.
- Ao tocar, aparece um balão acima da barra com "acertadas/respondidas acertadas", por exemplo "12/23 acertadas". Sem questões feitas, aparece "0/0 acertadas".
- O balão some depois de 5 segundos. Tocar de novo na mesma barra recomeça o tempo. Tocar em outra barra troca o balão.
- O balão é verde escuro com texto branco, aponta para o fim da parte verde e fica por cima das outras barras, sem mexer no layout.

**Conferência dos números:** o back só mandava a taxa (`percent`). Agora manda também `correct` e `total` de cada matéria. A parte verde passou a ser exatamente `correct ÷ total`, então o tamanho dela bate com o balão. Um teste novo confere duas matérias, com acertos, erros e uma questão em branco: Física 1/3 (33%), Matemática 2/3 (67%). Ele também confere que a soma das matérias é igual a "Questões Acertadas" e às respondidas.

**Arquivos:**
- Back:
  - `src/services/reportService.js`: `subjects[]` com `correct` e `total`.
  - `tests/integration/exams.test.js`: teste novo e o teste antigo ajustado ao formato novo.
  - `README.md`: tabela de rotas.
- Front:
  - `components/atoms/TooltipBubble.tsx` (novo): o balão com a ponta para baixo.
  - `hooks/useAutoHide.ts` (novo): um item visível por vez, que some sozinho e recomeça o tempo a cada toque.
  - `components/molecules/SubjectRow.tsx`: a barra virou um `Pressable` com área de toque um pouco maior em cima e embaixo. O balão fica em posição absoluta, preso dentro da largura da barra.
  - `components/organisms/SubjectPerformanceCard.tsx`: controla qual balão está aberto.
  - `components/templates/ReportsTemplate.tsx`: trocar entre semanal e mensal fecha o balão.
  - `constants/reports.ts`: `SubjectScore` com `correct` e `total`, o texto do balão e `SUBJECT_TOOLTIP_DURATION_MS`.

### 2. Repetição por dificuldade na mesma sessão (RN-171, RN-172)

**O que mudou:** a tabela (sem dificuldade, Fácil e Médio: 1 vez; Difícil: 3; Impossível: 4) passou a valer **na sessão em andamento**, na revisão de um deck e no Estudar por Disciplina. Antes, a fila vinha pronta e a marcação só mudava a próxima revisão. O Estudar por Disciplina não tinha repetição nenhuma.

**Como funciona:**
- **Fila inicial:** os cards com Difícil ou Impossível já salvos entram com as aparições da tabela. Na revisão de um deck, a fila inicial continua vindo do back (`GET /decks/:deckId/review`). No Estudar por Disciplina, o app monta a fila com os cards sorteados, com o mesmo algoritmo (`buildReviewQueue`).
- **Ao marcar uma dificuldade:** `applyDifficulty` conta as vezes que o card já apareceu, com a atual, e deixa adiante só as que faltam para o total da tabela.
  - Se faltam mais, as repetições são espalhadas entre os outros cards que vêm depois. A k-ésima entra depois de k·N/R dos N outros cards, então nunca logo em seguida. Sem outros cards suficientes, vão para o fim.
  - Se faltam menos (ex.: marcou Fácil na 2ª vez), as últimas repetições saem.
  - O total nunca passa da tabela: marcar Difícil de novo numa repetição não acrescenta nada.
  - A fila muda na hora em que a dificuldade é marcada. Desmarcar antes de avançar volta a fila como estava. Ao avançar, a fila com a marcação vira a base dos próximos cards.
- A dificuldade continua sendo salva no card, como antes (RN-170). A tela não tem contador de progresso. O hook expõe `total`, o tamanho atual da fila, que acompanha as repetições.

**Arquivos (front):**
- `utils/reviewQueue.ts` (novo): `appearancesFor`, `buildReviewQueue` (o mesmo algoritmo de `src/services/reviewQueue.js` do back) e `applyDifficulty`.
- `hooks/useStudySession.ts`: guarda a fila da sessão e aplica a marcação do card atual.
- `app/(tabs)/decks/disciplina/estudar.tsx`: monta a fila inicial com as repetições.
- `app/(tabs)/decks/[deckId]/estudar.tsx`: só o comentário.
- `src/services/reviewQueue.js` (back): só o comentário. A API não mudou.

**Testes feitos:** o app não tem testes automatizados no front (não há Jest nem biblioteca de testes). Por isso, as sessões foram simuladas por um script fora do projeto, que roda as funções reais (`utils/reviewQueue.ts` do front e `src/services/reviewQueue.js` do back) e o próprio `useStudySession`, com um `useState`/`useMemo` mínimo no lugar do React.
- **Revisão de deck** (fila inicial do back): Fácil 1, Difícil 3 (marcando Difícil também nas repetições), Impossível 4 e o último card marcado Difícil 3. As repetições nunca ficaram seguidas.
- **Cards já salvos:**
  - Impossível que virou Fácil na 2ª vez: 2.
  - Difícil que virou Impossível: 4.
  - Impossível que virou Difícil na 2ª ou na 3ª vez: 3.
  - Difícil que virou Impossível numa repetição: 4.
- **Estudar por Disciplina:** os mesmos casos, com marcar e desmarcar sem mudar nada.
- **Pelo hook:** deck com 11 cards mostrados (A 1, B 3, C 3, D 3, E 1) e disciplina com 10 (x 3, y 2, z 4, w 1). O índice e o `total` da fila terminaram iguais.
- **Aleatórios:**
  - 2.000 decks com a fila inicial do front igual à do back.
  - 3.000 sessões em que cada card terminou com o total exato da última marcação, nunca acima de 4, sem fila infinita.

### 3. Cartão "Privacidade e Segurança" removido do Perfil (RN-345)

**O que mudou:** o cartão saiu da tela por completo: o título, "Autenticação em Duas Etapas", o texto e os botões "Excluir Conta" e "Exportar Dados". "Sair da Conta" vem logo depois de "Escolher Fundo", com o mesmo espaço entre os cartões do resto da tela, e funciona como antes. As RN-337 a RN-339 ficaram como removidas. **O back não mudou:** `DELETE /me`, `POST /me/data-export`, `PATCH /me/two-factor` e os dados continuam.

**Código removido do front:**
- `components/organisms/ProfileSecurityCard.tsx`: apagado.
- `components/templates/ProfileTemplate.tsx`: o cartão e as props `onExportData` e `onDeleteAccount`.
- `app/perfil.tsx`: os modais de exportar e de excluir a conta e o `useErrorNotice`, que só eles usavam.
- `hooks/useProfileForm.ts`: a senha e o erro da exclusão e `deleteAccount`.
- `hooks/useUser.tsx`: `twoFactorEnabled`, `setTwoFactorEnabled`, `deleteAccount` e `requestDataExport`.
- `utils/authApi.ts`: `twoFactorEnabled` no tipo do usuário. O back continua mandando, e o app ignora.
- `constants/profile.ts`: os textos do cartão, `exportToast`, `EXPORT_DATA_CONFIRM_CONTENT` e `DELETE_ACCOUNT_CONFIRM_CONTENT`.
- `components/organisms/ConfirmModal.tsx`: o campo de senha (`passwordField`), que só a exclusão da conta usava, e o `KeyboardAvoidingView`, que existia só para esse campo. Os outros modais não mudam.

**Em aberto (RN-346):** a ajuda (Help > Privacidade) ainda manda acessar "Perfil > Privacidade e Segurança". Ela não foi alterada, porque é outra tela.

## Dezembro de 2026 (3º lote)

### 1. Regra do usuário do cadastro (RN-011)

**O que mudou:**
- O usuário do cadastro tem de 5 a 15 caracteres, só com letras sem acento, números e "_", e não pode começar com "_".
- "Joao" e "joao" continuam sendo o mesmo usuário.
- O usuário continua sem poder ser trocado, como já era: o Perfil só o mostra, e `PATCH /me` ignora o campo.
- No cadastro, o campo não deixa digitar mais de 15 caracteres. Os erros aparecem abaixo do campo:
  - "O Usuário Precisa Ter de 5 a 15 Caracteres."
  - "Use Só Letras, Números e _ (Sem Começar com _)."
- O back confere a mesma regra no `POST /auth/register`.
- O login não confere o formato, então as contas antigas fora da regra continuam entrando. No banco de desenvolvimento, são "durg" e "luiz" (4 letras) e "pavan.pauline" (com ponto).

**Arquivos:**
- Front:
  - `utils/validation.ts`: `hasValidUsernameLength`, `hasValidUsernameChars` e os limites.
  - `components/organisms/RegisterForm.tsx`: a validação e o `maxLength`.
- Back:
  - `src/validators/authValidators.js`: `usernameField`.
  - `tests/integration/auth.test.js`: usuários recusados e aceitos, a conta antiga que continua entrando e o usuário que não muda.
  - `tests/helpers/db.js`: `createUser` completa os nomes curtos dos testes ("bob" vira "bob00").
  - `README.md`: decisões do grupo.

### 2. Texto da ajuda sobre criar um deck (RN-030)

Já estava atualizado antes deste lote. A pergunta frequente e Help > Estudos dizem que o deck é criado em Meus Decks > "Criar Novo Deck" e que a disciplina e o conteúdo são escolhidos em cada card. Não falam em "escolher a matéria" nem em "Cards > + Novo Deck". Nada foi alterado.

### 3. Help > Privacidade sem exportar dados nem duas etapas (RN-346)

Saíram de `constants/helpContent.ts` (`PRIVACY_TOPIC`) as seções "Exportar ou excluir seus dados" e "Autenticação em duas etapas". As duas mandavam o usuário para o cartão "Privacidade e Segurança", que saiu do Perfil (RN-345). A tela fica com "Como protegemos seus dados". As RN-012, RN-210, RN-341 e RN-346 foram atualizadas.

### 4. Limites dos decks e dos cards (RN-036)

**O que mudou:**
- A descrição do deck tem até 120 caracteres.
- A frente e o verso do card têm até 70 caracteres cada, no Novo Flashcard e no Editar Flashcard.
- Os campos não deixam digitar além do limite (`maxLength`), e o back responde `400` acima dele, sem contar os espaços das pontas.
- O nome do deck não ganhou limite.
- Dois decks com o mesmo nome continuam permitidos: são decks diferentes.

**Seed e banco:** 114 dos 116 cards do seed tinham o verso acima de 70 caracteres (até 148). Eles foram encurtados, mantendo a resposta. Sem isso, editar esses cards seria recusado pelo back.
- `src/seeders/data/mocks.json`: os versos novos.
- `src/seeders/data/cardBacks.json` (novo): o verso antigo e o novo de cada card.
- `src/seeders/20260101000009-shorten-card-backs.js` (novo): troca o verso só do card que ainda está com o texto antigo. Um verso editado pelo usuário fica como está, e num banco novo o seeder não faz nada.
- O seeder já foi rodado no `database.sqlite` de desenvolvimento: 0 cards acima de 70 e 0 descrições acima de 120.

**Arquivos:**
- Front:
  - `constants/decks.ts`: `DECK_DESCRIPTION_MAX_LENGTH` e `CARD_SIDE_MAX_LENGTH`.
  - `components/organisms/DeckForm.tsx` e `FlashcardForm.tsx`: a prop `maxLength` nos campos.
  - `components/templates/DeckFormTemplate.tsx` e `FlashcardFormTemplate.tsx`: passam os limites.
- Back:
  - `src/validators/deckValidators.js`: os limites.
  - `tests/integration/decks.test.js`: os limites na criação, na inclusão e na edição, e dois decks com o mesmo nome.
  - `tests/unit/seedLimits.test.js` (novo): o seed respeita os limites.
  - `README.md`: decisões do grupo. Também saíram das escolhas provisórias as linhas da RN-011 e da RN-172, já decididas.

## Dezembro de 2026 (4º lote)

### 1. Editar e excluir o deck e a prova (RN-037, RN-380 a RN-386)

Resposta à RN-037: antes, não dava para editar o nome ou a descrição de um deck, nem excluir o deck inteiro (só card por card). Agora o deck e a prova têm as duas opções.

**Na tela:**
- Cards do Deck e Questões da Prova ganharam a caneta e a lixeira no canto direito da linha do título. São os mesmos botões dos cards e das questões: círculo verde escuro com ícone branco, do mesmo tamanho e com o mesmo espaço entre eles. O título longo diminui e, se ainda não couber, termina em reticências.
- Os botões só aparecem para o dono. Os decks e as provas de Minhas Provas são sempre do usuário; nas provas de vestibular, os botões não aparecem.
- **Editar Deck** (`app/(tabs)/decks/[deckId]/editar.tsx`, nova): nome e descrição já preenchidos, com as validações do cadastro.
- **Editar Prova** (`app/(tabs)/provas/[provaId]/editar.tsx`, nova): o nome já preenchido. O nome é o único campo da prova em Criar Nova Prova: a prova não tem descrição, e a disciplina e o conteúdo são de cada questão.
- Nas duas telas, "Cancelar" aparece sempre e "Salvar" só com alteração. Sair com alteração não salva pede confirmação. Ao salvar, a tela volta e já mostra o nome novo, que também aparece em Meus Decks, Minhas Provas e na Home.
- **Excluir:** a lixeira abre o modal de confirmação do app, com o nome em destaque, a frase do que acontece e os botões "Excluir" e "Cancelar". Depois de excluir, o app volta para Meus Decks ou Minhas Provas, já sem o item.

**No back (API):**
- Rotas novas, só para o dono:
  - `PATCH /decks/:deckId` (nome e descrição) e `DELETE /decks/:deckId`;
  - `PATCH /exams/:examId` (nome) e `DELETE /exams/:examId`.
- Respostas para quem não pode alterar:
  - deck ou prova de outro usuário: `403 NOT_OWNER`;
  - prova de vestibular: `403 EXAM_LOCKED`;
  - o que não existe: `404`.
- **Exceção:** nas outras rotas, o recurso de outro usuário continua respondendo `404`. O pedido foi "403 para quem não é dono", então a exceção foi registrada no `CLAUDE.md` e no `README.md` do back.
- **Excluir o deck** apaga os cards, as marcações de dificuldade deles e o acesso recente, em cascata. A sessão de revisão fica, sem o deck, para as horas de estudo.
- **Excluir a prova:**
  - A questão nunca realizada sai de vez.
  - A já realizada fica no banco com `deletedAt`, como já acontecia ao excluir uma questão. Nesse caso, a prova também fica.
  - A prova some das listas, dos recentes, dos sorteios e de qualquer leitura (`404`). O histórico e os Relatórios (acertos, erros e desempenho por matéria) não mudam.
  - Nenhuma questão de outra prova ou de vestibular é tocada: cada questão é de uma prova só.
- **Banco:** a migration nova `20260101000014-add-deleted-at-to-exams.js` cria `exams.deletedAt`, e o model `Exam` passou a ser `paranoid`. A linha da prova realizada não pode ser apagada, porque `questions.examId` é `CASCADE` e apagaria as respostas dos Relatórios. **Rode `npm run db:migrate`** (já rodada no `database.sqlite` de desenvolvimento).

**Arquivos:**
- Front:
  - `components/molecules/ReportHeader.tsx`: botões circulares (`circleActions`) à direita do título.
  - `components/organisms/ListPageHeader.tsx`: repassa os botões (`HeaderCircleAction`).
  - `components/templates/DeckCardsTemplate.tsx` e `ExamQuestionsTemplate.tsx`: a prop `titleActions`.
  - `components/templates/DetailsEditTemplate.tsx` (novo): esqueleto do Editar Deck e do Editar Prova.
  - `hooks/useDetailsEditForm.ts` (novo): campos, validação e alteração não salva.
  - `hooks/useDecks.tsx`: `updateDeck` e `deleteDeck`.
  - `hooks/useExams.tsx`: `updateExam` e `deleteExam`.
  - `constants/decks.ts` e `constants/exams.ts`: os botões, os textos das telas e dos modais.
  - `app/(tabs)/decks/[deckId]/index.tsx` e `app/(tabs)/provas/[provaId]/index.tsx`: os botões e o modal de exclusão.
  - `app/(tabs)/decks/[deckId]/editar.tsx` e `app/(tabs)/provas/[provaId]/editar.tsx` (novos).
  - `app/(tabs)/decks/_layout.tsx` e `app/(tabs)/provas/_layout.tsx`: comentário das rotas.
- Back:
  - `src/routes/deckRoutes.js` e `examRoutes.js`: as 4 rotas.
  - `src/controllers/deckController.js` e `examController.js`: `update` e `remove`.
  - `src/services/deckService.js`: `updateDeck` e `deleteDeck`.
  - `src/services/examService.js`: `updateExam` e `deleteExam`.
  - `src/services/attemptService.js`: entregar uma prova excluída durante a realização não a devolve aos recentes.
  - `src/validators/deckValidators.js` (`deckPatchBody`) e `examValidators.js` (`examPatchBody`): os mesmos campos do cadastro.
  - `src/models/exam.js` e `src/migrations/20260101000014-add-deleted-at-to-exams.js`: o soft delete da prova.
  - `tests/integration/decks.test.js` e `exams.test.js`: os testes novos.
  - `postman/Quests API/`: 4 requisições novas, nas pastas de decks e de provas.
- Documentação:
  - `REGRAS_DE_NEGOCIO.md`: RN-034, RN-037 (respondida), RN-040, RN-137 e RN-146, e a seção 18 nova (RN-380 a RN-386).
  - `README.md` do back: tabelas de rotas e de erros, a seção "Editar e excluir o deck e a prova", "Banco de dados" e "Decisões do grupo".
  - `CLAUDE.md` do back: a exceção do `403`.
  - `docs/RASCUNHO_BACKEND.md`: RN-037 e `Exam.deletedAt`.

### 2. "Lembrar de Mim" (RN-002, RN-005, RN-007)

**O problema:** com a sessão guardada, abrir o app em `/` levava à Home, mas `/login` e `/register` mostravam o login, como se a pessoa não estivesse logada. Isso acontecia ao recarregar a página do login no navegador ou ao abrir o app por um link para ele, e dava a impressão de que o "Lembrar de Mim" não funcionava. Além disso, a caixa "Lembrar de Mim" do cadastro não fazia nada.

**O que mudou:**
- `app/(auth)/_layout.tsx` passou a conferir a sessão, como o layout das abas já fazia. Enquanto a sessão guardada é aberta, não mostra nada, para o login não piscar. Com sessão, leva à Home com replace, sem deixar o login na pilha.
- Depois de um login certo, quem leva à Home é esse mesmo layout. O `router.replace('/(tabs)')` do login saiu para não navegar duas vezes (`useLogin` aceita o `onSuccess` como opcional).
- O cadastro volta para o login com a caixa como o usuário deixou: `/login?remember=0` ou `1`, por `router.dismissTo`, que não empilha outro login. A caixa do login começa com esse valor (`LoginForm`, prop `defaultRemember`). O back não mudou: quem guarda o token continua sendo o login.

**Conferido no navegador** (Edge headless, fechando e abrindo de novo com o mesmo perfil):
- login com a caixa marcada: reabrir em `/`, `/login`, `/register` e `/rank` mantém a sessão;
- login com a caixa desmarcada: o token não é guardado, e o app reabre no login;
- cadastro com a caixa desmarcada: o login abre com ela desmarcada, e entrar não guarda o token. A conta de teste foi apagada depois.

**Arquivos:**
- `app/(auth)/_layout.tsx`, `app/(auth)/login.tsx`, `app/(auth)/register.tsx`
- `components/organisms/LoginForm.tsx`
- `hooks/useLogin.ts`, `hooks/useRegister.ts`
- `docs/REGRAS_DE_NEGOCIO.md` (RN-002, RN-005, RN-007) e `CLAUDE.md` do front (fluxo do login)
