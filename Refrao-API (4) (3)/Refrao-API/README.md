# Refrão! 🎵

**Refrão!** é uma plataforma de catálogo de músicas pop, com um toque a mais: cada música mostra **onde o refrão começa**, link para a letra e os comentários da comunidade sobre **por que aquele refrão gruda**. Os usuários também podem **sugerir músicas**, que o administrador aprova ou recusa. O administrador gerencia músicas, artistas, álbuns, gêneros e usuários, e o usuário comum navega pelo catálogo, pesquisa, filtra e vê os detalhes de cada faixa.

**Objetivo:** centralizar o gerenciamento e a consulta das músicas da Refrão! (Justin Bieber, Shawn Mendes, Dua Lipa, Taylor Swift e outros) em uma plataforma web moderna e responsiva, com API REST, banco SQL Server e controle de acesso por perfil.

---

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Back-end | C#, ASP.NET Core Web API, Entity Framework Core (SQL Server) |
| Segurança | JWT (Bearer), senhas com hash **BCrypt**, autorização por perfil (`Administrador` / `Usuario`) |
| Banco | SQL Server (LocalDB por padrão), script `RefraoDatabase.sql` |
| Front-end | **React + TypeScript (Vite)**, axios e react-router-dom — mesma estrutura do `plot-react` do professor |
| Documentação/testes | Swagger (OpenAPI) + coleção do Insomnia |

**Não precisa instalar nenhuma versão nova do .NET.** O projeto usa automaticamente a versão que já estiver instalada (**.NET 8, 9 ou 10**). Para conferir, rode `dotnet --list-sdks`.

---

## Estrutura das pastas

```
Refrao/
├── INICIAR-REFRAO.bat               ← dois cliques: sobe API + site
├── Refrao.sln
├── Database/RefraoDatabase.sql      ← script único do banco: cria do zero ou atualiza o que faltar
├── Insomnia/Refrao_Insomnia.json    ← 114 requisições de teste
├── .vscode/                         ← F5 no VS Code (API)
├── refrao-react/                    ← FRONT-END React + TypeScript (igual ao plot-react)
│   ├── public/img/                  ← capas e imagens dos artistas
│   └── src/
│       ├── api/                     ← chamadas axios (api.ts + uma por recurso)
│       ├── services/sessaoService.ts← token e usuário no sessionStorage
│       ├── routes/RotaProtegida.tsx ← bloqueia páginas sem login / sem perfil Administrador
│       ├── types/                   ← interfaces TypeScript do JSON da API
│       ├── components/              ← MenuLateral, MenuUsuario, CardMusica, FormularioMusica...
│       ├── pages/                   ← uma pasta por página (.tsx + .css)
│       └── utils/formatacao.ts      ← datas, duração m:ss, mensagens de erro da API
└── Refrao.WebAPI/                   ← API + site pronto em wwwroot (porta 5190)
    ├── wwwroot/         versão pronta (build) do refrao-react
    ├── Configuracoes/   JwtSettings, Perfis, filtro do Swagger, erros do banco
    ├── Context/         RefraoDbContext (EF Core)
    ├── Models/          Usuario, Artista, Genero, Album, Musica
    ├── DTO/             entradas (com validações) e respostas da API
    ├── Interfaces/      contratos dos serviços
    ├── Services/        regras e acesso a dados, TokenService (JWT), SenhaService (BCrypt), InicializadorBanco, ConexaoBanco
    ├── Middleware/      ErroGlobalMiddleware (erros de banco → 503, inesperados → 500)
    ├── Controllers/     Auth, Musicas, Artistas, Albuns, Generos, Usuarios, Comentarios, Sugestoes, Dashboard
    ├── Program.cs
    └── appsettings.json
```

---

## Como executar (em qualquer computador)

**Jeito mais fácil:** dê dois cliques em **`INICIAR-REFRAO.bat`** (na pasta `Refrao-API`).
Ele fecha versões antigas que estejam abertas, sobe a API e abre o navegador em **http://localhost:5190**.

**Pelo terminal (VS Code ou PowerShell), um terminal só:**
```
cd Refrao.WebAPI
dotnet run
```

| O que | Endereço |
|---|---|
| Site (já vem pronto dentro da API, na pasta `wwwroot`) | http://localhost:5190 |
| Swagger | http://localhost:5190/swagger |

- **Não precisa de Node nem de `npm install`** para usar o site: a versão pronta do React já está em `Refrao.WebAPI/wwwroot`.
- **Banco automático:** a API procura o SQL Server do computador, na ordem: o do `appsettings.json`, `(localdb)\MSSQLLocalDB`, `.\SQLEXPRESS` e `localhost`. Depois cria o banco **RefrãoDB** (ou atualiza o que faltar). O terminal mostra qual servidor encontrou.
- Se der **"address already in use"** (porta ocupada), outra cópia está aberta. Feche com `Stop-Process -Name Refrao.WebAPI -Force` ou use o `.bat`, que já faz isso.
- Se o caminho da pasta tiver espaço ou parênteses, como `Refrao-API (2)`, use o `.bat` ou coloque o caminho entre aspas no `cd`.

### Desenvolvendo o front-end (opcional, precisa de Node)
```
cd refrao-react
npm install
npm run dev
```
Abre em http://localhost:5173 (ou outra porta) e usa a API da porta 5190 (deixe a API rodando).

---

## Banco de dados

### Opção A: automática (padrão)
O `dotnet run` executa `Database/RefraoDatabase.sql` se o banco ainda não existir (`"Banco": { "CriarAutomaticamente": true }`).

O script é único e roda toda vez que a API inicia: se o banco já existe, ele pula a criação e só adiciona o que ainda faltar. Por isso, **quem já tinha o banco de uma versão anterior recebe as colunas, tabelas e tempos do refrão sozinho, sem perder dados.** No terminal aparece `Banco RefrãoDB pronto.`

### Opção B: pelo SSMS
1. Abra o **SQL Server Management Studio**. Conecte em **`(localdb)\MSSQLLocalDB`** com *Windows Authentication* e marque *Trust server certificate*.
2. *File → Open → File...* → `Database\RefraoDatabase.sql` → **Execute (F5)**.
3. No final aparece a lista das 25 músicas.
4. O mesmo arquivo serve para atualizar um banco que já existe: ele pode ser executado mais de uma vez sem dar erro e sem apagar dados.

Para recriar do zero, pare a API e rode:
```sql
USE master;
ALTER DATABASE [RefrãoDB] SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
DROP DATABASE [RefrãoDB];
```

### Conexão com a aplicação
A conexão fica em `Refrao.WebAPI/appsettings.json`:
```json
"DefaultConnection": "Server=(localdb)\\MSSQLLocalDB;Database=RefrãoDB;Trusted_Connection=True;TrustServerCertificate=True;"
```
Para usar outro SQL Server, troque pela linha comentada (com usuário e senha).

### Modelagem

```
Artistas (Id PK, Nome UNIQUE, Biografia, Nacionalidade, ImagemUrl)
   │ 1
   ├────────────< N  Albuns (Id PK, Nome, ArtistaId FK, DataLancamento, CapaUrl, Descricao)
   │                    │ 1         UNIQUE (ArtistaId, Nome)
   │ 1                  │
   └────────────< N  Musicas (Id PK, Titulo, ArtistaId FK, AlbumId FK (opcional), GeneroId FK,
                       N >──┘     Duracao [s], DataLancamento, CapaUrl, Descricao)
                                  UNIQUE (ArtistaId, Titulo)
Generos (Id PK, Nome UNIQUE, Descricao) 1 ───< N Musicas

Musicas (+ InicioRefrao [s] CHECK < Duracao, LinkLetra CHECK http/https)
ComentariosRefrao (Id PK, MusicaId FK ON DELETE CASCADE, UsuarioId FK, Texto 3–300, DataCriacao)
                  UNIQUE (MusicaId, UsuarioId)  → um comentário por usuário em cada música
Sugestoes (Id PK, UsuarioId FK, Titulo, ArtistaNome, AlbumNome, Observacao,
           Status CHECK ('Pendente','Aprovada','Recusada'), RespostaAdmin,
           MusicaId FK ON DELETE SET NULL, DataCriacao, DataResposta)

Usuarios (Id PK, Nome, Email UNIQUE, SenhaHash, Perfil CHECK ('Administrador','Usuario'),
          DataCadastro, Ativo)  + TRIGGER TR_Usuarios_SoftDelete (DELETE vira Ativo = 0)
```

Restrições importantes:
- Música **sem título** ou **sem artista** não é aceita (`NOT NULL` + `CHECK`).
- **Duração** entre 1 e 3600 segundos.
- **FK composta** `(AlbumId, ArtistaId) → Albuns(Id, ArtistaId)`: o álbum da música precisa ser do **mesmo artista**. `AlbumId` pode ser nulo (single avulso).
- **E-mail único** e com formato válido; perfil só `Administrador` ou `Usuario`.
- Não é possível excluir artista com álbuns ou músicas, álbum com músicas, nem gênero em uso (a API retorna 409, e as FKs também bloqueiam no banco).

### Dados iniciais
- **4 artistas:** Justin Bieber, Shawn Mendes, Dua Lipa e Taylor Swift.
- **8 álbuns:** *Purpose* (13/11/2015), *Justice* (19/03/2021), *Illuminate* (23/09/2016), *Shawn Mendes* (25/05/2018), *Dua Lipa* (02/06/2017), *Future Nostalgia* (27/03/2020), *1989* (27/10/2014) e *Midnights* (21/10/2022).
- **25 músicas** e **5 gêneros** (Pop, Dance Pop, Synth-pop, Pop Rock, R&B).

**O início do refrão já vem preenchido nas 25 músicas** (em segundos, tirado das letras sincronizadas do LRCLIB, na versão do álbum). Quem já tinha o banco recebe os tempos sozinho quando a API inicia; só as músicas que ainda estavam sem tempo são preenchidas, então o que o administrador editar continua valendo. **O link da letra começa vazio:** o administrador cadastra ao editar a música. Enquanto ele estiver vazio, o site mostra um botão **Procurar a letra**, que faz a busca no Google. **A letra em si nunca é guardada no sistema, nem a frase do refrão**, porque letras de música são protegidas por direitos autorais.

Datas, álbuns e durações foram conferidos nas páginas da Wikipédia de cada álbum e música. A data da música é a do single quando ele saiu antes do álbum; nos outros casos, é a do álbum. O gênero de cada faixa é uma classificação editorial e pode ser mudado no painel.

As capas e as imagens dos artistas são **ilustrações próprias** (`refrao-react/public/img`). Capas oficiais e fotos de pessoas reais são protegidas, então não foram usadas. O administrador pode trocar por URLs.

---

## Login e perfis

| Perfil | Acesso inicial | Pode |
|---|---|---|
| **Administrador** | `admin@refrao.com` / `Refrao@2026` | Tudo: CRUD de músicas, artistas, álbuns, gêneros e usuários; desativar usuários; painel com totais; editar o próprio perfil |
| **Usuário comum** | Crie em **Criar conta** (`cadastro.html`) | Ver catálogo, pesquisar por título ou artista, filtrar por gênero, ver artistas, álbuns e detalhes; ver e editar o próprio perfil (trocar a senha exige a senha atual); **comentar por que um refrão gruda** (editar ou apagar o próprio comentário); **sugerir músicas** e acompanhar o status |

- **Sugestões respeitam a regra do enunciado:** o usuário comum **não cadastra música**. Ele só envia uma sugestão, e quem cadastra de fato é o administrador, ao aprovar (a música entra no catálogo e a sugestão fica *Aprovada*, com link para a música) ou ao recusar com um motivo.
- O administrador pode apagar comentários de qualquer pessoa (moderação), mas não editar o texto dos outros.
- O cadastro público **não tem opção de administrador**: a API sempre grava o perfil `Usuario`.
- As permissões são verificadas **na API** (`[Authorize(Roles = "Administrador")]`), e não só escondidas na tela. Um usuário comum que chamar uma rota administrativa recebe **403**.
- A cada requisição, o token é conferido no banco. Se a conta for desativada ou o perfil mudar, o token antigo deixa de valer.

**Para testar um usuário comum:** em http://localhost:5173 clique em *Cadastre-se*, crie a conta, entre com ela e confira que a seção *Administração* do menu lateral não aparece. Digitar `/painel` ou `/usuarios` na barra de endereço manda você de volta para `/home` (`RotaProtegida`). No Swagger ou no Insomnia, as rotas de administrador devolvem 403 para esse usuário.

---

## Endpoints

| Método | Rota | Acesso |
|---|---|---|
| POST | `/api/Auth/login` | público |
| POST | `/api/Auth/registrar` | público (sempre perfil Usuario) |
| GET | `/api/Auth/perfil` | logado |
| GET | `/api/Musicas` (`busca`, `titulo`, `artista`, `artistaId`, `albumId`, `generoId`, `pagina`, `tamanhoPagina`) | público |
| GET | `/api/Musicas/{id}` | público |
| POST / PUT / DELETE | `/api/Musicas[/{id}]` | Administrador |
| GET | `/api/Artistas`, `/api/Artistas/{id}` (com álbuns e músicas) | público |
| POST / PUT / DELETE | `/api/Artistas[/{id}]` | Administrador |
| GET | `/api/Albuns` (`artistaId`, `busca`), `/api/Albuns/{id}` | público |
| POST / PUT / DELETE | `/api/Albuns[/{id}]` | Administrador |
| GET | `/api/Generos`, `/api/Generos/{id}` | público |
| POST / PUT / DELETE | `/api/Generos[/{id}]` | Administrador |
| GET | `/api/Usuarios` | Administrador |
| GET | `/api/Usuarios/{id}` | o próprio usuário ou Administrador |
| POST | `/api/Usuarios` | Administrador (escolhe o perfil) |
| PUT | `/api/Usuarios/{id}` | o próprio usuário (nome, e-mail, senha) ou Administrador (também perfil e situação) |
| DELETE | `/api/Usuarios/{id}` | Administrador (**desativa** a conta) |
| GET | `/api/Comentarios?musicaId=` | público |
| POST | `/api/Comentarios` | logado (um por música) |
| PUT | `/api/Comentarios/{id}` | autor do comentário |
| DELETE | `/api/Comentarios/{id}` | autor ou Administrador |
| GET | `/api/Sugestoes` (`status`) | Administrador |
| GET | `/api/Sugestoes/minhas`, `/api/Sugestoes/{id}` | logado (as próprias) / Administrador |
| POST | `/api/Sugestoes` | logado |
| POST | `/api/Sugestoes/{id}/aprovar` (dados da música + resposta) | Administrador: cria a música e aprova, na mesma transação |
| POST | `/api/Sugestoes/{id}/recusar` (motivo) | Administrador |
| DELETE | `/api/Sugestoes/{id}` | autor (só pendente) ou Administrador |
| GET | `/api/Dashboard` (inclui sugestões pendentes) | Administrador |

Nas músicas, `POST` e `PUT` também aceitam `inicioRefrao` (em segundos, menor que a duração) e `linkLetra` (http/https). As respostas trazem `inicioRefrao`, `linkLetra` e `totalComentarios`.

Status usados: **200, 201, 204, 400** (validação), **401** (sem login), **403** (sem permissão), **404**, **409** (duplicado ou vínculo), **503** (banco indisponível).

### Swagger
Abra http://localhost:5190 (Swagger) e faça `POST /api/Auth/login` com o administrador. Copie o `token`, clique em **Authorize** e cole o token. Depois disso, as rotas protegidas podem ser testadas.

### Insomnia
Importe `Insomnia/Refrao_Insomnia.json` (**Import → From File**). São 114 requisições em 11 pastas, e o nome de cada uma traz o status esperado.

Ordem recomendada:
1. Na pasta **1. Autenticação**, rode **Login ADMINISTRADOR**, depois **Cadastro público** e por fim **Login USUÁRIO COMUM**. Os tokens são salvos sozinhos.
2. Depois siga as pastas na ordem (2 → 8).

Os IDs de teste valem para um banco recém-criado (música 26, artista 5, álbum 9, gênero 6, usuário comum 2, comentário 1, sugestões 1, 2 e 3). Se o cadastro devolver outro ID, ajuste em *Manage Environments*.

---

## Testes realizados

| Teste | Situação |
|---|---|
| Telas do site (início, catálogo, música, artistas, artista, álbuns, login, cadastro, perfil, painel, celular), carregadas num navegador automatizado contra um servidor de teste com o mesmo formato JSON da API e os dados do script SQL | ✅ sem erros de JavaScript; busca "dua" → 7 músicas; "dua" + Dance Pop → 4; validação de confirmação de senha funcionando |
| v2: página da música com a linha do tempo do refrão e os comentários; página **Sugerir**; aba **Sugestões** no painel e formulário de aprovação já preenchido com a sugestão | ✅ testadas no mesmo servidor de teste, sem erros de JavaScript |
| **Front-end React**: projeto empacotado (todas as importações e a sintaxe TypeScript/JSX conferidas) e aberto num navegador automatizado contra um servidor de teste: login (vazio, senha errada, correto), todas as rotas, rota protegida sem login, busca, formulário de música, aprovação de sugestão (artista e álbum já preenchidos) e comentário | ✅ sem erros |
| `npm run build` (checagem completa de tipos do TypeScript) | ⚠️ não deu para rodar aqui (os pacotes do npm não podem ser baixados neste ambiente); rode no seu computador |
| Hash BCrypt do administrador (gerado e conferido com o vetor de teste oficial do bcrypt) | ✅ |
| **Compilação do C# e execução real contra o SQL Server** | ⚠️ não foi possível no ambiente onde o projeto foi gerado, que não tem .NET nem SQL Server. O código segue o mesmo padrão do projeto Diário Roxo!, que já compilou e rodou no seu computador. **Rode `dotnet run` e a coleção do Insomnia para validar.** Se aparecer algum erro, envie o print. |


---

## Telas do React (rotas)

| Rota | Quem acessa | O que tem |
|---|---|---|
| `/` | público | Login (JWT) |
| `/cadastro` | público | Cadastro de usuário comum |
| `/home` | logado | Música em destaque com o minuto do refrão, filtro por gênero, destaques, seções por gênero e artistas |
| `/musicas` | logado | Catálogo com pesquisa (título ou artista) e filtros; **administrador**: cadastrar, editar e excluir |
| `/musicas/:id` | logado | Detalhes, linha do tempo do refrão, link da letra e comentários "por que esse refrão gruda" |
| `/artistas`, `/artistas/:id` | logado | Artistas, biografia, álbuns e músicas; **administrador**: CRUD de artistas |
| `/albuns` | logado | Álbuns com as faixas; **administrador**: CRUD de álbuns |
| `/sugerir` | logado | Enviar sugestão de música e acompanhar o status |
| `/perfil` | logado | Ver e editar os próprios dados (trocar senha pede a senha atual) |
| `/painel` | Administrador | Totais do catálogo e atalhos |
| `/generos`, `/usuarios`, `/sugestoes` | Administrador | CRUD de gêneros, usuários (desativar/reativar) e aprovação/recusa de sugestões |
| `*` | todos | Página 404 |

## Figma

O Figma não cria telas a partir de um link, mas o plugin **html.to.design** importa as telas do site:

1. Rode a API e o React (os dois terminais acima) e faça login em http://localhost:5173.
2. No Figma, crie um arquivo e instale o plugin **html.to.design** (*Plugins → Find more plugins*).
3. Como o site está no seu computador, use a **extensão do navegador** do html.to.design (Chrome): abra cada página do Refrão!, clique na extensão e baixe o arquivo `.h2d`.
4. No plugin dentro do Figma, escolha **Import file** e selecione o `.h2d`. Cada página vira um *frame* editável.
5. Faça isso para Login, Cadastro, Home, Músicas, Detalhes, Artistas, Painel e Perfil. Depois é só ajustar e compartilhar o link do arquivo (*Share → Copy link*).
