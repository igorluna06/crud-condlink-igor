# crud-condlink

App mobile em **React Native + Expo (SDK 58) + TypeScript** em que o morador de um condomínio
entra com o próprio login e gerencia os moradores da **sua unidade**: lista, cadastra, edita e inativa.

O projeto foi feito a partir do roteiro do laboratório (aula bônus) e usa a API real da **Condlink**:
as mesmas Cloud Functions que o app oficial do morador usa. Depois dele vieram **3 alterações visíveis**,
cada uma no seu próprio commit.

---

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como rodar](#como-rodar)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Como o app funciona](#como-o-app-funciona)
- [As 3 alterações](#as-3-alterações)
- [Histórico de commits](#histórico-de-commits)
- [Testando a API pelo terminal (curl)](#testando-a-api-pelo-terminal-curl)
- [Segurança](#segurança)

---

## Funcionalidades

| Fase | O que faz |
|---|---|
| 1 | Login do morador com **JWT**; a sessão fica guardada no **SecureStore** e volta sozinha ao reabrir o app |
| 2 | Mostra no topo o **condomínio e a unidade** de quem fez login |
| 3 | **Lista** os outros moradores ativos da unidade (puxe para baixo para atualizar) |
| 4 | **Cadastra** um novo morador na mesma unidade |
| 5 | **Edita** nome, CPF e e-mail de um morador |
| 6 | **Inativa** um morador com confirmação (exclusão lógica: o cadastro não é apagado) |

## Tecnologias

- [Expo](https://expo.dev) SDK 58 / React Native 0.88
- TypeScript (modo `strict`)
- `expo-secure-store` para guardar o token
- `fetch` nativo para falar com a API (sem bibliotecas extras)
- API: Google Cloud Functions da Condlink (`app-login`, `app-pessoa-me`, `app-residente-manage`)

## Como rodar

**Pré-requisitos:** Node.js 20.19 ou mais novo, Git e o app **Expo Go (SDK 58)** no celular,
no mesmo Wi-Fi do computador.

```bash
# 1. instalar as dependências
npm install

# 2. criar o .env a partir do exemplo (só na primeira vez)
#    Windows: copy .env.example .env    |    Linux/macOS: cp .env.example .env

# 3. ligar o servidor e ler o QR code com o Expo Go
npx expo start -c
```

O `.env` tem só o endereço base da API:

```
EXPO_PUBLIC_API_URL=https://us-central1-earnest-cosmos-175020.cloudfunctions.net
```

Para entrar, use o **usuário e a senha de teste de morador** que o professor entrega na aula.
Atenção: **5 senhas erradas em 1 hora bloqueiam o usuário por 1 hora** (resposta `429`).

### Rodar no navegador (opcional)

```bash
npx expo install react-dom react-native-web @expo/metro-runtime
npx expo start --web
```

No navegador não existe SecureStore, então a sessão fica no `localStorage`. Isso serve apenas para testes.

### Problemas comuns

| Problema | Solução |
|---|---|
| Erro em `expo/tsconfig.base` | Falta rodar `npm install`; depois, no VS Code, **TypeScript: Restart TS Server** |
| `EXPO_PUBLIC_API_URL não definida` | O `.env` não está na raiz do projeto; crie-o e rode `npx expo start -c` |
| Celular não carrega o app | `npx expo start --tunnel` (comum em redes de faculdade) |
| `Sessão expirada` | O token vale 24 h: toque em **Sair** e entre de novo |
| `Senha ou usuário incorretos` | O login não é de um morador válido para o `app-login`; confirme o usuário com o professor |

## Estrutura de pastas

```
crud-condlink/
├── App.tsx                         # controla qual tela aparece (carregando, login, moradores)
├── .env.example                    # modelo do .env (o .env de verdade não vai para o Git)
├── curl/                           # corpos JSON para testar a API pelo terminal
└── src/
    ├── config.ts                   # URL da API (.env) e as rotas de cada recurso
    ├── servicos/
    │   ├── http.ts                 # função única de requisição: URL, token, JSON e erros
    │   ├── jwt.ts                  # lê o conteúdo do token e verifica se venceu
    │   └── armazenamento.ts        # salva a sessão no SecureStore (ou localStorage na web)
    ├── api/
    │   ├── login.ts                # POST  app-login
    │   ├── unidade.ts              # GET   app-pessoa-me
    │   ├── listarMoradores.ts      # GET   app-residente-manage (lista + detalhe)
    │   ├── cadastrarMorador.ts     # POST  app-residente-manage
    │   ├── editarMorador.ts        # PUT   app-residente-manage/:id
    │   └── inativarMorador.ts      # DELETE app-residente-manage/:id (exclusão lógica)
    ├── componentes/
    │   ├── Botao.tsx               # botão com variantes primário/secundário/perigo e loading
    │   ├── Campo.tsx               # rótulo + TextInput
    │   ├── CabecalhoUnidade.tsx    # topo escuro com nome, condomínio e unidade
    │   ├── FormularioMorador.tsx   # modal de cadastro/edição com validação
    │   └── ConfirmarInativacao.tsx # modal de confirmação
    ├── telas/
    │   ├── TelaLogin.tsx
    │   └── TelaMoradores.tsx
    └── utils/
        └── formatar.ts             # CPF, telefone e máscaras
```

## Como o app funciona

1. **Login:** `TelaLogin` chama `entrar()`, que faz `POST /app-login/v1/login`. A API devolve um **JWT**.
   O app lê a claim `condominios` de dentro do token para saber o condomínio do morador.
2. **Sessão:** a sessão (`token`, `nome`, `idCondominio`) é salva no **SecureStore**. Ao abrir o
   app, o `App.tsx` lê a sessão. Se o token já venceu (claim `exp`), ela é apagada e volta o login.
3. **Unidade:** com o token, `GET /app-pessoa-me/v1/pessoa/me` traz o condomínio, o bloco e o
   apartamento, mostrados no `CabecalhoUnidade`.
4. **CRUD:** todas as chamadas passam por `requisicao()` em `servicos/http.ts`, que coloca o
   cabeçalho `Authorization: Bearer <token>`. Um `401` com token vira "Sessão expirada".
5. **Inativar** usa o método `DELETE`, mas a API **não apaga**: marca o morador como `ativo = 0`
   (exclusão lógica).

---

## As 3 alterações

Todo trecho alterado tem um comentário `ALTERAÇÃO 1`, `ALTERAÇÃO 2` ou `ALTERAÇÃO 3`.
Para achar tudo no VS Code: **Ctrl+Shift+F → `ALTERAÇÃO`**.

### Alteração 1: mostrar / ocultar senha no login

**Onde ver:** na tela de login, abaixo do campo **Senha**, aparece o link **👁 Mostrar senha**.
Um toque mostra a senha, e o link vira **🙈 Ocultar senha**.

**Arquivo:** `src/telas/TelaLogin.tsx`

**Como funciona:**
- Novo estado booleano `mostrarSenha`, que começa em `false`.
- O campo de senha usa `secureTextEntry={!mostrarSenha}`: bolinhas quando é `false`, texto quando é `true`.
- Um `Pressable` inverte o estado com `setMostrarSenha(!mostrarSenha)`, e um ternário troca o texto do link.
- Estilos novos `alternar` e `alternarTexto` (alinhado à direita, na cor do botão Entrar).

### Alteração 2: busca por nome e contador de moradores

**Onde ver:** na lista, abaixo de "+ Cadastrar novo morador na unidade", ficam o campo
**🔍 Buscar morador pelo nome** e a linha **"N morador(es) ativo(s) na unidade"**. Ao digitar, a lista
filtra na hora e o contador vira **"X de N morador(es) encontrados"**.

**Arquivo:** `src/telas/TelaMoradores.tsx`

**Como funciona:**
- Novo estado `busca`.
- A lista filtrada é **derivada** do estado, sem chamar a API de novo:
  ```ts
  const termo = busca.trim().toLowerCase();
  const filtrados = termo
    ? moradores.filter((morador) => morador.nome.toLowerCase().includes(termo))
    : moradores;
  ```
- `toLowerCase()` dos dois lados faz a busca ignorar maiúsculas e minúsculas. A `FlatList` passou a usar `data={filtrados}`.
- O `ListEmptyComponent` tem uma mensagem própria para "a busca não encontrou ninguém".

### Alteração 3: máscara automática de CPF e telefone

**Onde ver:** em **Novo morador** (e no CPF da edição), digitando só números:
- CPF: `11122233344` → **`111.222.333-44`**
- Telefone: `1633334444` → **`(16) 3333-4444`**, ou `16999994444` → **`(16) 99999-4444`**

**Arquivos:**
- `src/utils/formatar.ts`: funções novas `mascaraCpf` e `mascaraTelefone`.
- `src/componentes/FormularioMorador.tsx`: o `onChangeText` dos campos passa o texto pelas máscaras, com `maxLength` 14 e 15.

**Como funciona:**
- Cada função tira tudo que não é dígito, limita a 11 dígitos e monta o texto aos poucos.
- O separador só entra quando já existe o dígito seguinte. Assim o **backspace** continua funcionando
  normalmente.
- A máscara é só visual: antes de enviar, `somenteDigitos` e `separarTelefone` removem a formatação.
  A API continua recebendo `cpf: "11122233344"`, `ddd_telefone: 16` e `telefone: "33334444"`.

---

## Histórico de commits

| Commit | Conteúdo |
|---|---|
| 1 | Projeto completo do roteiro (fases 1 a 6 + pasta `curl`) |
| 2 | Alteração 1: mostrar/ocultar senha |
| 3 | Alteração 2: busca e contador |
| 4 | Alteração 3: máscaras de CPF e telefone |
| 5 | Este README |

Veja com `git log --oneline`, ou o que cada commit mudou com `git show <hash>`.

## Testando a API pelo terminal (curl)

A pasta `curl/` tem os corpos JSON usados nos testes:

- `login.example.json`: modelo do login. Copie para `curl/login.json` e preencha. Esse arquivo
  está no `.gitignore`.
- `novo-morador.json`: corpo do cadastro (`POST`).
- `editar-morador.json`: corpo da edição (`PUT`).

## Segurança

- O `.env` e o `curl/login.json` estão no `.gitignore`. **Nenhuma senha vai para o repositório.**
- No celular, o token fica no cofre do sistema (Keychain/Keystore) pelo `expo-secure-store`.
- Variáveis `EXPO_PUBLIC_*` ficam visíveis dentro do app: servem para endereços, **nunca para segredos**.
- Os moradores criados em testes usam CPF inventado e devem ser inativados no fim.
