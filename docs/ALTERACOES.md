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
