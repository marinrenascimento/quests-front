# Quests — Front (app mobile)

## Visão geral

**Quests** é um projeto dividido em duas partes, cada uma no seu próprio repositório:

| Parte | Repositório | Papel |
|-------|-------------|-------|
| **front** (este) | `quests-front` | App mobile feito com Expo / React Native. Cuida das telas, da navegação e da interação com o usuário. |
| **back** | `quests-back` | API em Node.js + Express que o app vai chamar para buscar e salvar dados. |

O front é a interface do jogo/app: telas, avatares, cenários, níveis etc. (veja as imagens em `assets/images/`). Ele não guarda regras de negócio nem dados permanentes, que ficam a cargo do back.

> **Estado atual:** todas as telas chamam o back (ver "Chamando o back a partir do app"): cadastro, login, decks, cards, revisão, provas, vestibulares, catálogo, Rank, relatórios, jogos e Perfil. O app não tem mais dados fictícios; os únicos dados prontos são os do seed do back (contas de teste com a senha `12345678`, o histórico delas, os vestibulares e o conteúdo dos jogos). Sem o back rodando, o app não passa do login. O que cada tela faz está em `docs/REGRAS_DE_NEGOCIO.md`, os jogos, em `docs/JOGOS.md`, a tabela de pontuação, joia e item desbloqueado, em `docs/PROGRESSAO.md`, e o registro das últimas alterações, em `docs/ALTERACOES.md`. Ainda sobram arquivos de exemplo do `create-expo-app`, como `app/(tabs)/explore.tsx`, `app/modal.tsx`, os componentes `themed-*` e o `parallax-scroll-view`.

## Stack e versões

Versões declaradas no `package.json`:

| Tecnologia | Versão |
|------------|--------|
| Expo SDK | `~54.0.36` (SDK 54) |
| Expo Router | `~6.0.24` |
| React | `19.1.0` |
| React Native | `0.81.5` |
| React Native Web | `~0.21.0` |
| React Native Reanimated | `~4.1.1` |
| React Native Gesture Handler | `~2.28.0` |
| React Navigation (native / bottom-tabs) | `^7.1.8` / `^7.4.0` |
| expo-image | `~3.0.11` |
| expo-dev-client | `~6.0.21` (para o build de desenvolvimento do EAS) |
| @expo/vector-icons | `^15.0.3` |
| TypeScript | `~5.9.2` (modo `strict` ativado) |
| ESLint | `^9.25.0` com `eslint-config-expo ~10.0.0` |

Configurações relevantes do `app.json`:

- `newArchEnabled: true` (Nova Arquitetura do React Native)
- `experiments.typedRoutes: true`: rotas tipadas no Expo Router
- `experiments.reactCompiler: true`: React Compiler ligado
- `userInterfaceStyle: "automatic"`: tema claro/escuro segue o sistema
- `orientation: "portrait"`

> No `app.json`, o nome do app é `"Knight of Questions"`, o `slug` é `"quests"` (o do projeto no EAS) e o pacote Android é `com.seugrupo.quests`. O `scheme` ainda é `"front"`, herdado do template. Não troque o `slug`, o pacote nem o `extra.eas.projectId`: eles ligam o app ao projeto do EAS, e um APK com outro pacote seria instalado como outro app.

## Como rodar (Windows / PowerShell)

### Pré-requisitos

- [Node.js](https://nodejs.org/) LTS instalado
- App **Expo Go** instalado no celular (Android ou iOS), em uma versão compatível com o SDK 54

### Passo a passo

```powershell
# 1. Entrar na pasta do front
cd caminho\para\quests\front

# 2. Instalar as dependências (só na primeira vez ou quando o package.json mudar)
npm install

# 3. Iniciar o servidor de desenvolvimento no Expo Go
npx expo start --go
```

> Use `--go`: com o `expo-dev-client` instalado, `npx expo start` sozinho abre o app num *development build* (o do perfil `development` do EAS), e não no Expo Go. No terminal do Expo, a tecla `s` também alterna entre os dois.

4. Um **QR code** vai aparecer no terminal.
   - **Android:** abra o Expo Go e use "Scan QR code".
   - **iOS:** aponte a câmera do iPhone para o QR code e toque no link.

### Rede: celular e PC na mesma Wi-Fi

- O celular e o computador **precisam estar na mesma rede Wi-Fi**.
- Se não conectar (rede da faculdade, firewall, Wi-Fi com isolamento de clientes etc.), use o modo túnel:

  ```powershell
  npx expo start --go --tunnel
  ```

  O túnel é mais lento, mas funciona mesmo em redes diferentes.

- Se o Windows perguntar sobre o Firewall na primeira execução, **permita o acesso em redes privadas**.

### Chamando o back a partir do app

O app roda **no celular**, então para ele `localhost` é o próprio celular, não o seu PC. **O Expo Go não acessa `localhost` do computador.**

Para chamar o back, use o **IP do computador na rede local**:

```powershell
ipconfig
# Procure "Endereço IPv4" do adaptador Wi-Fi, ex.: 192.168.0.15
```

```ts
// Errado: não funciona no celular
fetch('http://localhost:3000/...')

// Certo: IP do PC + porta do back
fetch('http://192.168.0.15:3000/...')
```

> O IP muda conforme a rede, então não deixe IP fixo espalhado pelo código.

A URL da API fica centralizada em `constants/api.ts` (`API_URL`), e as chamadas passam por `apiRequest`, de `utils/api.ts`. A URL é escolhida assim:

1. `EXPO_PUBLIC_API_URL`, se estiver definida num arquivo `.env` do front (ex.: `EXPO_PUBLIC_API_URL=http://192.168.0.15:3000`). Depois de mudar, recarregue o app;
2. senão, o IP do PC que está rodando o `npx expo start` (o Expo Go já conhece esse IP), na porta `3000`;
3. senão, `http://localhost:3000`, que só funciona no navegador do próprio PC.

Na maioria dos casos não é preciso configurar nada: basta o back estar rodando (`npm run dev` na pasta `back`) e o celular estar no mesmo Wi-Fi do PC.

Como os dados chegam ao app:

- `useUser` guarda o usuário logado e o token (no aparelho só com "Lembrar de Mim"). Um `401` em qualquer chamada encerra a sessão e volta para o login.
- `useSubjects`, `useDecks` e `useExams` buscam o catálogo, os decks (com os cards) e as provas ao entrar no app, e as telas só aparecem depois dessa primeira carga. Criar, editar e excluir chamam o back e atualizam a lista com a resposta dele.
- Rank, relatórios e acessos recentes são buscados com `useApiQuery`, de novo a cada vez que a tela aparece.
- A revisão (`useReviewSession`) e a prova (`useExamAttempt`) são abertas no back e encerradas ao sair da tela.
- Os erros do back aparecem num aviso único (`useErrorNotice`), com o mesmo visual do modal de confirmação; os erros de campo aparecem abaixo do campo.

### Outros comandos úteis

```powershell
npx expo install <pacote>   # SEMPRE use para instalar libs (escolhe a versão compatível com o SDK 54)
npx expo lint               # lint (ESLint)
npx tsc --noEmit            # checagem de tipos
npx expo-doctor             # diagnosticar problemas de dependências/config
npx expo start --go --clear # iniciar no Expo Go limpando o cache do Metro
```

> Não use `npm install <pacote>` para libs do Expo/React Native, use `npx expo install`.
> O Expo Go só tem os módulos nativos que já vêm nele. Uma lib com código nativo próprio exige um *development build*.

> **Não rode `npm run reset-project`** sem combinar com o grupo: ele move a pasta `app/` atual para `app-example/` e cria uma `app/` vazia.

## Como instalar o APK

O APK serve para testar o app no Android **sem o Expo Go e sem o back rodando no PC**: ele usa a API publicada em `https://quests-back.onrender.com`. O app não está na Play Store.

**Link para baixar:** _(colocar aqui o link da Release do GitHub)_

### Instalação no Android

1. No celular, abra o link acima e baixe o arquivo `.apk`.
2. Toque no arquivo baixado, pela notificação do download ou pelo app de arquivos.
3. Se o Android avisar que a instalação de apps de fontes desconhecidas está bloqueada, toque em **Configurações** e ative **Permitir desta fonte** para o app usado no download (por exemplo, o Chrome). Volte e toque em **Instalar**.
4. Se o **Play Protect** avisar que o app não é seguro ou foi bloqueado, toque em **Mais detalhes** e depois em **Instalar mesmo assim**. O aviso aparece porque o app não veio da Play Store.
5. Abra o app **Knight of Questions**.

### Usuário de teste

| Usuário | Senha |
|---------|-------|
| _(preencher com um usuário do seed)_ | _(preencher)_ |

### Primeiro acesso: o servidor pode estar dormindo

> O servidor gratuito (Render) **dorme depois de 15 minutos sem uso**. O primeiro acesso depois disso **pode levar até 1 minuto**, e o login fica carregando enquanto ele acorda. Se aparecer "Servidor Iniciando. Tente Novamente em Alguns Segundos.", espere um pouco e tente de novo (RN-015).

### Gerar um APK novo (para o grupo)

```powershell
eas build --platform android --profile preview
```

- O perfil `preview` do `eas.json` gera um `.apk` de distribuição interna, com `EXPO_PUBLIC_API_URL=https://quests-back.onrender.com` (a API não usa o prefixo `/api`).
- No fim, o EAS mostra o link do APK. Baixe o arquivo e anexe-o a uma Release do GitHub, que é o link do começo desta seção.
- O perfil `development` gera um *development build*, para usar com `npx expo start` sem o `--go`. O perfil `production` não é usado: o app não vai para a Play Store.

## Estrutura de pastas

### Estrutura atual

```
front/
├── app/                      # Rotas (Expo Router): cada arquivo é uma tela
│   ├── _layout.tsx           # Layout raiz: Stack, tema, StatusBar e UserProvider
│   ├── index.tsx             # Redireciona para o login
│   ├── perfil.tsx            # Perfil: abre por cima das abas, pela pílula do TopBar
│   ├── modal.tsx             # Tela modal de exemplo
│   ├── (auth)/               # Login e cadastro
│   └── (tabs)/               # Telas com TopBar (a barra de abas nativa fica escondida)
│       ├── _layout.tsx       # Define as abas (Tabs) e o SubjectsProvider
│       ├── index.tsx         # Home
│       ├── rank.tsx          # Rank
│       ├── relatorios.tsx    # Relatórios
│       ├── help/             # Ajuda e tópicos
│       ├── decks/            # Meus Decks, cards, revisão e estudo por disciplina
│       ├── provas/           # Minhas Provas, questões, realização e Vestibulares
│       ├── jogos/            # Elfo Matemático, Goblin Ortográfico e Mago da Ciência
│       └── explore.tsx       # Aba "Explore" (exemplo do template)
├── assets/
│   └── images/               # Imagens do app
│       ├── avatares/
│       │   ├── com-upgrade/  # Avatares evoluídos
│       │   └── sem-upgrade/  # Avatares básicos
│       ├── cenarios/         # Fundos/cenários
│       ├── niveis/           # Ícones de nível (bronze, prata, ouro, rubi...)
│       ├── numeros/          # Números ilustrados (0–9)
│       ├── outros/           # Itens diversos (baú, espada, pergaminho...)
│       └── *.png             # Ícone, splash, favicon e imagens do template
├── components/               # Componentes reutilizáveis
│   ├── atoms/                # Peças básicas e indivisíveis
│   ├── molecules/            # Combinações de atoms
│   ├── organisms/            # Blocos maiores da tela
│   ├── templates/            # Esqueleto de cada tela
│   └── ui/                   # collapsible, icon-symbol (do template)
├── constants/                # Tema, textos das telas e configurações (api.ts, games.ts...)
├── docs/                     # REGRAS_DE_NEGOCIO.md, JOGOS.md, PROGRESSAO.md e ALTERACOES.md
├── hooks/                    # Lógica reutilizável e dados vindos do back (useUser, useDecks...)
├── utils/                    # Funções sem React (api, apiTypes, mathEquation, validation...)
├── scripts/
│   └── reset-project.js      # Script do template (ver aviso acima)
├── .vscode/                  # Configurações recomendadas do VS Code
├── AGENTS.md                 # Instruções para assistentes de IA (do template Expo)
├── CLAUDE.md                 # Regras resumidas do projeto para o Claude
├── app.json                  # Configuração do Expo
├── eslint.config.js          # Configuração do ESLint
├── package.json              # Dependências e scripts
└── tsconfig.json             # TypeScript (strict + atalho @/)
```

### Atomic Design

Novos componentes vão para `components/atoms`, `molecules`, `organisms` ou `templates`. Os componentes do template (`themed-text.tsx`, `parallax-scroll-view.tsx` etc.) ainda não foram reorganizados.

## Padrões e regras

### 1. Atomic Design

| Nível | O que é | Exemplos | Pode importar |
|-------|---------|----------|---------------|
| **atoms** | Menor unidade visual, sem depender de outros componentes do projeto | `Button`, `Title`, `Avatar`, `Input`, `Icon` | Só React Native/Expo (`View`, `Text`, `Image`, `Pressable`...), `constants/` e `hooks/`. **Nunca outros componentes de UI do projeto.** |
| **molecules** | Combinação de atoms com uma função simples | `InputWithLabel`, `LevelBadge` (ícone + texto), `QuestCard` | atoms |
| **organisms** | Seção completa e mais complexa da interface | `Header`, `QuestList`, `LoginForm`, `ProfileSummary` | molecules e atoms |
| **templates** | Esqueleto de uma tela inteira | `ProfileTemplate`, `ExamsTemplate` | organisms, molecules e atoms |
| **screens** (`app/`) | Telas/rotas | `app/(tabs)/index.tsx` | templates, organisms, molecules e atoms. **Só montam componentes**, sem UI complexa criada direto na tela. |

As importações seguem uma direção só: **atoms ← molecules ← organisms ← templates ← screens**. Um nível nunca importa um nível acima dele.

### 2. Expo Router (navegação)

- **Cada arquivo dentro de `app/` é uma rota.** Por isso, não coloque componentes, hooks ou utilitários dentro de `app/`.
  > O `AGENTS.md` cita `src/app/`, mas **neste projeto as rotas ficam em `app/`** (na raiz do front).
- **Grupos** usam parênteses e não aparecem na URL:
  - `(tabs)`: telas com o TopBar.
  - `(auth)`: login e cadastro.
- **`_layout.tsx`** define o layout/navegador do grupo (Stack, Tabs...). O `app/_layout.tsx` é o layout raiz.
- Importe `Link`, `router` e `useLocalSearchParams` de `expo-router`.
- **Fluxo do login:** o usuário abre o app → tela de login em `(auth)` → após o login, `router.replace('/(tabs)')`.
  Use `replace`, e não `push`, para o usuário não conseguir "voltar" para o login.
- **Perfil:** fica em `app/perfil.tsx`, na pilha raiz, e não numa aba. As abas usam `popToTopOnBlur`, então abrir o Perfil como aba descartaria a tela de origem.

### 3. Componentes

- **Componentes funcionais** em **TypeScript** (`.tsx`).
- **Tipo das Props sempre declarado**:

  ```tsx
  import { Pressable, StyleSheet, Text } from 'react-native';

  type Props = {
    title: string;
    onPress: () => void;
  };

  export function Button({ title, onPress }: Props) {
    return (
      <Pressable style={styles.button} onPress={onPress}>
        <Text style={styles.text}>{title}</Text>
      </Pressable>
    );
  }

  const styles = StyleSheet.create({
    button: { padding: 12, borderRadius: 8 },
    text: { fontWeight: '600' },
  });
  ```

- **Um componente por arquivo.**
- **Nome do arquivo = nome do componente, em PascalCase**: `Button.tsx` exporta `Button`.
  > Os componentes do template usam kebab-case (`themed-text.tsx`, `haptic-tab.tsx`...) e estão fora do padrão. Serão renomeados/reorganizados depois. Componentes **novos** já seguem PascalCase.

### 4. Estado, efeitos e listas

- Estado local com **`useState`**.
- Efeitos com **`useEffect`**, **sempre com array de dependências** (`[]` para rodar uma vez, ou `[valor]` para reagir a mudanças).
- Listas com **`FlatList`** + **`keyExtractor`**:

  ```tsx
  <FlatList
    data={quests}
    keyExtractor={(item) => item.id}
    renderItem={({ item }) => <QuestCard quest={item} />}
  />
  ```

- **Nunca** use `.map()` dentro de `ScrollView` para listas longas, porque isso renderiza tudo de uma vez e deixa o app lento.

### 5. Estilos e tema

- Estilos com **`StyleSheet.create`**, no final do arquivo do componente.
- Evite estilos inline soltos e repetidos. Se um estilo se repete, ele vira um componente (atom) ou uma constante.
- **Cores e tema ficam em `constants/`** (hoje: `constants/theme.ts`, com as cores de claro/escuro). Não espalhe códigos de cor (`'#0a7ea4'`) pelo código.

### 6. Imagens

- Ficam em **`assets/images/`** (pode usar subpastas, como as atuais `avatares/`, `cenarios/` etc.).
- **Nomes em minúsculas e sem espaços** (use hífen se precisar separar palavras): `cavaleiro-dourado.png`.
- Use com `require` e **caminho literal** (o bundler precisa do caminho fixo no código):

  ```tsx
  // Certo
  <Image source={require('@/assets/images/niveis/ouro.png')} />

  // Errado: caminho montado dinamicamente não funciona
  <Image source={require(`@/assets/images/niveis/${nivel}.png`)} />
  ```

  Para escolher imagens dinamicamente, monte um objeto com os `require` literais e escolha pela chave.

> **Fora do padrão hoje:** várias imagens usam camelCase, por exemplo `avatares/com-upgrade/cavaleiroDourado.png`, `elfoMantoBranco.png`, `cenarios/cenarioCavaleiro.png`, `outros/bolaDeCristal.png`, `outros/knightOfQuestions.png`. Além disso, `avatares/sem-upgrade/esqueloMantoNegro.png` parece ter um erro de digitação ("esquelo"). Esses arquivos serão renomeados depois. Ao renomear, atualize todos os `require` que apontam para eles.

### 7. Imports

- Use sempre o atalho **`@/`** (configurado no `tsconfig.json`, aponta para a raiz do front):

  ```ts
  import { Colors } from '@/constants/theme';   // certo
  import { Colors } from '../../constants/theme'; // evite
  ```

### 8. Hooks

- Lógica reutilizável (buscar dados, controlar formulário, tema...) vai para **`hooks/`**.
- O nome **sempre começa com `use`**: `useQuests`, `useAuth`.
- O usuário logado (nome, moedas, avatar e fundo) vem do `useUser`. O `TopBar` já lê dele: não passe esses dados por props.
  > Os hooks atuais do template usam kebab-case no nome do arquivo (`use-color-scheme.ts`). O nome da função exportada já segue o padrão (`useColorScheme`).

## Fluxo de Git

- **Um repositório para o front e outro para o back.**
  - Front: `https://github.com/marinrenascimento/quests-front.git`
  - Back: `https://github.com/marinrenascimento/quests-back.git`
- **Commits pequenos e frequentes**, cada um com uma mudança só.
- **Mensagens claras** dizendo o que mudou, por exemplo:
  - `Cria atom Button`
  - `Adiciona tela de login no grupo (auth)`
  - `Corrige cor do texto no tema escuro`
- **Nunca commitar:**
  - `node_modules/`
  - arquivos `.env` (senhas, chaves, URLs privadas)
- Antes de commitar, confira o que vai entrar:

  ```powershell
  git status
  git diff
  ```

> O `.gitignore` do front ignora `node_modules/`, os arquivos `.env` e os bancos `*.sqlite`.

## Checklist: antes de criar uma funcionalidade nova

- [ ] Fiz `git pull` para pegar a versão mais recente.
- [ ] Sei qual(is) tela(s) em `app/` serão criadas ou alteradas e em qual grupo (`(auth)`, `(tabs)`...).
- [ ] Separei a interface em **atoms → molecules → organisms** e verifiquei se algum componente já existe para reaproveitar.
- [ ] Cada componente novo tem seu arquivo em **PascalCase**, com `type Props` declarado.
- [ ] Lógica reutilizável vai para um hook em `hooks/` começando com `use`.
- [ ] Cores novas vão para `constants/`, não direto no componente.
- [ ] Imagens novas estão em `assets/images/`, com nome em minúsculas e sem espaços.
- [ ] Listas usam `FlatList` + `keyExtractor`.
- [ ] Todo `useEffect` tem array de dependências.
- [ ] Imports usam `@/`.
- [ ] Se preciso de uma lib nova, instalo com `npx expo install` e confiro se funciona no Expo Go.
- [ ] Se vou chamar o back, uso o IP do PC (não `localhost`) e confirmei a rota com quem cuida do back.
- [ ] Rodei `npx expo lint` e `npx tsc --noEmit` sem erros.
- [ ] Testei no celular pelo Expo Go.
- [ ] Commits pequenos, com mensagens claras, sem `node_modules` nem `.env`.
