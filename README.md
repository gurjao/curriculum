# Currículo online — template em HTML, CSS e JavaScript puro

Template gratuito para publicar seu currículo como um site. Você edita **um arquivo de texto (JSON)** com suas informações e a página se monta sozinha: responsiva, acessível e pronta para imprimir ou salvar em PDF.

O projeto também é uma demonstração: tudo foi feito só com tecnologias nativas do navegador, sem frameworks, bibliotecas ou etapa de build.

## Sumário

1. [Tecnologias](#tecnologias)
2. [Estrutura de arquivos](#estrutura-de-arquivos)
3. [Como ver o currículo no seu computador](#como-ver-o-currículo-no-seu-computador)
4. [Como criar o seu currículo](#como-criar-o-seu-currículo)
5. [Referência do arquivo JSON](#referência-do-arquivo-json)
6. [Imagens e links](#imagens-e-links)
7. [Configuração (js/config.js)](#configuração-jsconfigjs)
8. [Publicar no GitHub Pages](#publicar-no-github-pages)
9. [Imprimir ou salvar em PDF](#imprimir-ou-salvar-em-pdf)
10. [Personalizar cores](#personalizar-cores)
11. [Limitações conhecidas](#limitações-conhecidas)
12. [Problemas comuns](#problemas-comuns)

## Tecnologias

- **HTML5** semântico.
- **CSS puro**, com variáveis e media queries (layout mobile-first).
- **JavaScript ES5.1** (padrão de 2011): `var`, funções, `XMLHttpRequest`, `JSON.parse`. Sem `let`/`const`, arrow functions, Promises, `fetch`, classes ou módulos.
- Nenhuma dependência, nenhum `npm`, nenhum build. Funciona em qualquer hospedagem de site estático.

## Estrutura de arquivos

```
/
├── index.html            estrutura da página (sem conteúdo do currículo)
├── info.json             currículo de demonstração (dados fictícios)
├── info-seunome.json     modelo mínimo para você copiar
├── css/
│   ├── estilo.css        aparência na tela
│   └── impressao.css     aparência na impressão / PDF
├── js/
│   ├── config.js         escolhe qual arquivo JSON mostrar
│   └── app.js            carrega o JSON e monta a página
├── img/
│   ├── avatar.svg        foto genérica
│   ├── favicon.svg       ícone da aba do navegador
│   └── icones.svg        ícones de contato e redes sociais
└── exemplos/             arquivos JSON usados para testar erros e casos extremos
```

Para usar o template você só precisa mexer em **um arquivo JSON** e, se quiser, em `js/config.js`.

## Como ver o currículo no seu computador

O navegador não deixa uma página aberta direto do disco (`file://`) ler arquivos JSON. Por isso, **dar dois cliques no `index.html` mostra uma mensagem de erro**. Use um servidor local, escolhendo uma das opções:

**Python** (já vem instalado no macOS e na maioria dos Linux):

```
cd pasta-do-projeto
python3 -m http.server 8000
```

Depois abra <http://localhost:8000> no navegador. Para parar, pressione `Ctrl + C` no terminal.

**VS Code:** instale a extensão *Live Server*, abra a pasta do projeto, clique com o botão direito no `index.html` e escolha *Open with Live Server*.

**Node.js** (se já tiver instalado): `npx serve` na pasta do projeto.

## Como criar o seu currículo

1. Faça uma cópia de `info-seunome.json` (ou de `info.json`, que tem todas as seções) e renomeie, por exemplo, para `info-maria.json`. Use só letras sem acento, números, `-` e `_` no nome.
2. Abra o arquivo em qualquer editor de texto e troque os textos de exemplo pelos seus.
3. Em `js/config.js`, troque o nome do arquivo:

   ```
   dataFile: "info-maria.json",
   ```

4. Recarregue a página.

Para testar um arquivo sem editar o `config.js`, use a URL: `http://localhost:8000/?dados=info-maria.json`.

### Regras básicas do JSON

- Textos ficam entre **aspas duplas**: `"nome": "Maria Silva"`.
- Itens são separados por **vírgula**, mas **não** há vírgula depois do último item de uma lista ou bloco.
- Listas usam colchetes `[ ]` e blocos usam chaves `{ }`.
- Se a página mostrar "Arquivo JSON inválido", abra *Detalhes técnicos*: a mensagem costuma indicar a linha e a coluna do erro. Um validador online de JSON também ajuda.

### Adicionar, remover e reordenar itens

Toda seção é uma lista. Para **adicionar** uma experiência, copie um bloco `{ ... }` inteiro, cole depois do último, coloque uma vírgula entre os dois e edite. Para **remover**, apague o bloco e a vírgula que sobrar. A ordem na página é a ordem no arquivo, então para **reordenar** basta mover os blocos.

Uma seção que não existir no arquivo (ou estiver vazia) simplesmente não aparece, nem no menu.

## Referência do arquivo JSON

Só `perfil.nome` é obrigatório. Todo o resto é opcional.

| Seção | Campos |
| --- | --- |
| `meta` | `idioma` (ex.: `"pt-BR"`), `tituloPagina` (título da aba), `descricao`, `rotulos` (veja abaixo) |
| `perfil` | `nome` **(obrigatório)**, `titulo`, `localizacao`, `foto` `{ "src", "alt" }`, `resumo` (texto ou lista de parágrafos) |
| `contatos` | lista de `{ "tipo", "valor", "rotulo" }`. Tipos com ícone: `email`, `telefone`, `site`, `localizacao` |
| `redes` | lista de `{ "rede", "url", "rotulo" }`. Redes com ícone: `linkedin`, `github`, `gitlab`, `behance`, `dribbble`, `youtube`, `x`, `instagram`. Outras usam um ícone de link |
| `experiencias` | lista de `{ "cargo" (obrigatório), "empresa", "url", "local", "inicio", "fim", "descricao", "destaques": [], "tecnologias": [] }` |
| `projetos` | lista de `{ "nome" (obrigatório), "descricao", "url", "repositorio", "imagem": { "src", "alt" }, "tecnologias": [] }` |
| `habilidades` | lista de `{ "grupo", "itens": [] }` |
| `formacao` | lista de `{ "curso" (obrigatório), "instituicao", "inicio", "fim", "descricao" }` |
| `certificacoes` | lista de `{ "nome" (obrigatório), "emissor", "data", "url" }` |
| `idiomas` | lista de `{ "idioma" (obrigatório), "nivel" }` |
| `adicionais` | lista de `{ "titulo", "itens": [] }` para qualquer outra informação (voluntariado, prêmios, publicações...) |

**Datas** são texto livre: escreva como preferir (`"mar/2022"`, `"2019"`, `"Março de 2022"`). Se `fim` ficar vazio, a página mostra "Atual" (em formação: "Em andamento").

**Textos fixos da página** (títulos das seções, "Atual", "Imprimir / PDF"...) podem ser trocados em `meta.rotulos`, útil para um currículo em outro idioma:

```json
"meta": {
  "idioma": "en",
  "rotulos": {
    "experiencias": "Experience",
    "formacao": "Education",
    "atual": "Present"
  }
}
```

Rótulos disponíveis: `resumo`, `experiencias`, `projetos`, `habilidades`, `formacao`, `certificacoes`, `idiomas`, `adicionais`, `atual`, `emAndamento`, `verProjeto`, `codigoFonte`, `imprimir`, `carregado`.

## Imagens e links

- **Foto:** coloque o arquivo em `img/` (ex.: `img/maria.jpg`, de preferência quadrado, até ~300 × 300 px) e aponte para ele:

  ```json
  "foto": { "src": "img/maria.jpg", "alt": "Foto de Maria Silva" }
  ```

  Sem `foto`, nenhuma imagem é exibida. Se o arquivo não for encontrado, a imagem é escondida.
- **Links** precisam começar com `https://` ou `http://` (ou ser um caminho do próprio site, como `docs/portfolio.pdf`). Por segurança, outros formatos são ignorados.
- **E-mail e telefone** viram links clicáveis automaticamente (`mailto:` e `tel:`).
- Todo texto é exibido como texto puro: HTML colocado no JSON aparece literalmente e nunca é executado.

## Configuração (js/config.js)

```js
var CURRICULUM_CONFIG = {
    dataFile: "info.json",
    permitirParametroUrl: true,
    secoes: ["resumo", "experiencias", "projetos", "habilidades",
             "formacao", "certificacoes", "idiomas", "adicionais"]
};
```

- `dataFile`: arquivo JSON exibido.
- `permitirParametroUrl`: com `true`, a URL `?dados=outro.json` mostra outro arquivo (só arquivos `.json` do próprio site). Use `false` para sempre mostrar `dataFile`.
- `secoes`: ordem das seções na página. Tire um nome da lista para esconder a seção.

## Publicar no GitHub Pages

1. Crie uma conta no GitHub e faça um *fork* deste repositório (ou envie os arquivos para um repositório seu).
2. Edite seu JSON e o `js/config.js` (dá para fazer pelo próprio site do GitHub, no ícone de lápis).
3. Em **Settings → Pages**, em *Build and deployment*, escolha *Deploy from a branch*, a branch principal e a pasta `/ (root)`. Salve.
4. Em alguns minutos o site estará em `https://seu-usuario.github.io/nome-do-repositorio/`.
5. Abra `index.html` e troque o `<title>`, a `description` e as tags `og:` pelos seus dados (veja [Limitações](#limitações-conhecidas)).

Alterações podem levar alguns minutos para aparecer por causa do cache do GitHub Pages. Recarregue com `Ctrl + Shift + R` (ou `Cmd + Shift + R`).

Qualquer outra hospedagem de site estático (Netlify, Cloudflare Pages, um servidor Apache/Nginx) funciona do mesmo jeito: basta enviar os arquivos.

## Imprimir ou salvar em PDF

Clique em **Imprimir / PDF** no topo da página (ou `Ctrl + P` / `Cmd + P`). Para gerar o PDF, escolha *Salvar como PDF* como impressora. A versão impressa usa folha A4, esconde o menu e o botão, mostra o endereço dos links e evita quebrar um item entre duas páginas.

Dica: no Chrome, desmarque *Cabeçalhos e rodapés* nas opções da impressão para tirar a data e a URL das bordas.

## Personalizar cores

As cores, a fonte e os espaçamentos estão em variáveis no início de `css/estilo.css`:

```css
:root {
	--cor-primaria: #0b5cad;
	--cor-primaria-escura: #08457f;
	...
}
```

Ao trocar cores, mantenha o contraste do texto com o fundo em pelo menos 4,5:1 (há verificadores de contraste gratuitos online).

## Limitações conhecidas

- **Precisa de servidor HTTP.** Abrir o `index.html` direto do disco (`file://`) não funciona; veja [como ver no seu computador](#como-ver-o-currículo-no-seu-computador).
- **Precisa de JavaScript.** Sem ele, a página mostra só um aviso com link para o arquivo JSON.
- **Buscadores e pré-visualizações de link.** O conteúdo é montado no navegador. O Google executa JavaScript e indexa o currículo, mas outros buscadores e as pré-visualizações do LinkedIn, WhatsApp e afins leem só o HTML original. Por isso, título, descrição e Open Graph do `index.html` devem ser editados à mão ao publicar.
- **Um currículo por página.** Para vários currículos no mesmo site, use arquivos JSON diferentes com `?dados=`.

## Problemas comuns

| Mensagem | O que fazer |
| --- | --- |
| Abra o currículo por um servidor | Rode um servidor local (veja acima) |
| Arquivo de dados não encontrado | Confira o nome em `js/config.js`, inclusive maiúsculas e minúsculas |
| Arquivo JSON inválido | Procure vírgula sobrando ou faltando e aspas; veja *Detalhes técnicos* |
| Estrutura de dados inesperada | O arquivo precisa começar com `{` e ter `perfil.nome` preenchido |
| Uma seção não aparece | Confira o nome da seção no JSON e se ela está em `secoes`, no `config.js`. O console do navegador (F12) mostra avisos sobre itens ignorados |

Os arquivos em `exemplos/` provocam cada um desses casos, por exemplo: `http://localhost:8000/?dados=exemplos/invalido.json`.

## Licença

[MIT](LICENSE). Use, modifique e publique à vontade.
