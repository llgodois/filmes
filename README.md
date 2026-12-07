# Meu Diário de Filmes: como colocar no ar

## 1. Criar o site no GitHub (uma vez só)

1. Entre em github.com e crie uma conta, se ainda não tiver.
2. Toque em **+** e depois em **New repository**. Use o nome `filmes`, deixe como **Public** e toque em **Create repository**.
3. Na página do repositório, toque em **uploading an existing file** (ou **Add file → Upload files**). Envie os dois arquivos, `index.html` e `filmes.json`, e toque em **Commit changes**.
4. Vá em **Settings → Pages**. Em *Source*, escolha **Deploy from a branch**, depois a branch **main** e a pasta **/ (root)**, e toque em **Save**.
5. Depois de 1 ou 2 minutos, o site abre em: `https://SEU-USUARIO.github.io/filmes/`

## 2. Colocar as chaves (em cada aparelho)

Abra o site, toque em **Configurar** e cole:

- **TMDB**: pôsteres e gêneros. A chave fica em themoviedb.org → Configurações → API. Serve tanto a "API Key" quanto o "Token de leitura".
- **OMDb** (opcional): notas do IMDb e do Rotten Tomatoes. A chave chega por e-mail depois do cadastro em omdbapi.com/apikey.aspx.

As chaves ficam salvas só no navegador e não vão para o GitHub.

Na primeira vez, o site leva alguns minutos para buscar todos os pôsteres. Depois disso fica tudo guardado. As notas do IMDb/RT são buscadas conforme os filmes aparecem na tela: o plano grátis do OMDb permite 1.000 consultas por dia.

## 3. Filme ou pôster errado

Toque no filme e depois em **Buscar**. Escolha o filme certo na lista. Para a correção valer em qualquer aparelho, acrescente `"tmdb": NÚMERO` na linha do filme no `filmes.json` (o site mostra o número).

## 4. Adicionar filmes novos

No GitHub, abra o `filmes.json`, toque no lápis (editar) e acrescente uma linha antes do `]` final. Coloque uma vírgula no fim da linha de cima:

```
{"t": "Nome do Filme", "n": 8.5, "a": 2026, "m": 12, "o": 89}
```

- `t`: título
- `n`: sua nota (use `null` se ainda não tiver nota)
- `a`: ano em que você assistiu
- `m`: mês (opcional)
- `o`: número de ordem dentro do ano
- `q` (opcional): título em inglês, para ajudar a encontrar o filme
- `y` (opcional): ano de lançamento
