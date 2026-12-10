/*
 * Currículo online: carrega os dados de um arquivo JSON e monta a página.
 *
 * Escrito em JavaScript ES5.1 (sem let/const, arrow functions, Promises,
 * fetch, classes ou módulos), para rodar direto no navegador, sem build.
 *
 * Organização do arquivo:
 *   1. Constantes e rótulos padrão
 *   2. Utilitários (tipos, criação de elementos, URLs seguras, ícones)
 *   3. Carregamento do JSON (XMLHttpRequest) e tratamento de erros
 *   4. Componentes reutilizáveis (seção, item de linha do tempo, tags...)
 *   5. Renderizadores: um por seção do currículo
 *   6. Montagem da página e inicialização
 *
 * Segurança: todo texto vindo do JSON entra na página por textContent ou
 * setAttribute. Nenhum dado é inserido com innerHTML.
 */
(function (janela, documento) {
    "use strict";

    /* ------------------------------------------------------------------
     * 1. Constantes e rótulos padrão
     * ------------------------------------------------------------------ */

    var TEMPO_LIMITE_MS = 10000;
    var CAMINHO_ICONES = "img/icones.svg";
    var SVG_NS = "http://www.w3.org/2000/svg";

    var ORDEM_PADRAO = [
        "resumo", "experiencias", "projetos", "habilidades",
        "formacao", "certificacoes", "idiomas", "adicionais"
    ];

    /* Textos fixos da interface. Podem ser trocados em "meta.rotulos" no JSON. */
    var ROTULOS_PADRAO = {
        resumo: "Resumo",
        experiencias: "Experiência profissional",
        projetos: "Projetos",
        habilidades: "Habilidades",
        formacao: "Formação acadêmica",
        certificacoes: "Cursos e certificações",
        idiomas: "Idiomas",
        adicionais: "Informações adicionais",
        atual: "Atual",
        emAndamento: "Em andamento",
        verProjeto: "Ver projeto",
        codigoFonte: "Código-fonte",
        imprimir: "Imprimir / PDF",
        carregado: "Currículo carregado."
    };

    /* Ícones disponíveis em img/icones.svg para cada tipo de contato e rede. */
    var ICONES_CONTATO = { email: "email", telefone: "telefone", site: "site", localizacao: "localizacao" };
    var NOMES_REDES = {
        linkedin: "LinkedIn", github: "GitHub", gitlab: "GitLab", behance: "Behance",
        dribbble: "Dribbble", youtube: "YouTube", x: "X", instagram: "Instagram"
    };

    var rotulos = copiarObjeto(ROTULOS_PADRAO);

    /* ------------------------------------------------------------------
     * 2. Utilitários
     * ------------------------------------------------------------------ */

    function ehTexto(valor) {
        return typeof valor === "string" && valor.trim() !== "";
    }

    function ehObjeto(valor) {
        return valor !== null && typeof valor === "object" && !Array.isArray(valor);
    }

    /* Devolve só os textos não vazios de uma lista (ou lista vazia). */
    function textos(lista) {
        return Array.isArray(lista) ? lista.filter(ehTexto) : [];
    }

    /* Devolve só os objetos de uma lista (ou lista vazia). */
    function objetos(lista) {
        return Array.isArray(lista) ? lista.filter(ehObjeto) : [];
    }

    function copiarObjeto(origem) {
        var copia = {};
        Object.keys(origem).forEach(function (chave) {
            copia[chave] = origem[chave];
        });
        return copia;
    }

    function avisar(mensagem) {
        if (janela.console && typeof janela.console.warn === "function") {
            janela.console.warn("[currículo] " + mensagem);
        }
    }

    /* Cria um elemento com classe e texto opcionais. */
    function el(tag, classe, texto) {
        var elemento = documento.createElement(tag);
        if (classe) {
            elemento.className = classe;
        }
        if (texto !== undefined && texto !== null) {
            elemento.textContent = String(texto);
        }
        return elemento;
    }

    /*
     * Aceita apenas endereços http(s), mailto, tel e caminhos relativos.
     * Qualquer outro esquema (javascript:, data:...) é descartado.
     */
    function urlSegura(url) {
        if (!ehTexto(url)) {
            return null;
        }
        var limpa = url.trim();
        if (/^(https?:|mailto:|tel:)/i.test(limpa)) {
            return limpa;
        }
        if (/^[a-z][a-z0-9+.\-]*:/i.test(limpa) || /^[\/\\]{2}/.test(limpa)) {
            return null;
        }
        return limpa;
    }

    /* Cria um ícone <svg><use> que aponta para o sprite img/icones.svg. */
    function icone(nome) {
        var svg = documento.createElementNS(SVG_NS, "svg");
        var uso = documento.createElementNS(SVG_NS, "use");
        svg.setAttribute("class", "icone");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("focusable", "false");
        uso.setAttribute("href", CAMINHO_ICONES + "#" + nome);
        svg.appendChild(uso);
        return svg;
    }

    /* Cria um link seguro; se a URL for inválida, devolve só o texto. */
    function link(url, texto, classe) {
        var destino = urlSegura(url);
        var elemento;
        if (!destino) {
            if (ehTexto(url)) {
                avisar("Link ignorado por não ser seguro: " + url);
            }
            return el("span", classe, texto);
        }
        elemento = el("a", classe, texto);
        elemento.setAttribute("href", destino);
        return elemento;
    }

    /* Une partes de texto não vazias com um separador. */
    function juntar(partes, separador) {
        return partes.filter(ehTexto).join(separador);
    }

    /* "jan/2020" + "dez/2022" -> "jan/2020 – dez/2022"; sem fim -> "jan/2020 – Atual". */
    function periodo(inicio, fim, rotuloSemFim) {
        if (ehTexto(inicio) && ehTexto(fim)) {
            return inicio + " – " + fim;
        }
        if (ehTexto(inicio)) {
            return inicio + " – " + rotuloSemFim;
        }
        return ehTexto(fim) ? fim : "";
    }

    /* Lê um parâmetro da URL (?dados=arquivo.json) sem APIs modernas. */
    function lerParametro(nome) {
        var pares = janela.location.search.replace(/^\?/, "").split("&");
        var i;
        var partes;
        for (i = 0; i < pares.length; i += 1) {
            partes = pares[i].split("=");
            if (partes[0] === nome && partes.length > 1) {
                try {
                    return decodeURIComponent(partes.slice(1).join("=").replace(/\+/g, " "));
                } catch (erro) {
                    return "";
                }
            }
        }
        return null;
    }

    /* ------------------------------------------------------------------
     * 3. Carregamento do JSON e erros
     * ------------------------------------------------------------------ */

    /* Mensagens mostradas para cada tipo de falha. */
    var MENSAGENS_ERRO = {
        configuracao: {
            titulo: "Configuração não encontrada",
            texto: "O arquivo js/config.js não foi carregado ou não define \"dataFile\"."
        },
        parametro: {
            titulo: "Nome de arquivo inválido",
            texto: "O parâmetro \"dados\" da URL deve ser o nome de um arquivo .json do próprio site, por exemplo: ?dados=info-seunome.json"
        },
        naoEncontrado: {
            titulo: "Arquivo de dados não encontrado",
            texto: "Confira se o arquivo existe e se o nome em js/config.js está escrito igual, inclusive maiúsculas e minúsculas."
        },
        http: {
            titulo: "Erro ao carregar os dados",
            texto: "O servidor não conseguiu entregar o arquivo de dados. Tente novamente em alguns instantes."
        },
        rede: {
            titulo: "Falha de conexão",
            texto: "Não foi possível acessar o arquivo de dados. Verifique sua conexão e recarregue a página."
        },
        tempo: {
            titulo: "Tempo esgotado",
            texto: "O arquivo de dados demorou demais para responder. Recarregue a página."
        },
        arquivoLocal: {
            titulo: "Abra o currículo por um servidor",
            texto: "Por segurança, o navegador não deixa a página ler o arquivo JSON quando o index.html é aberto direto do computador (file://). Rode um servidor local na pasta do projeto, por exemplo com \"python3 -m http.server\", e acesse http://localhost:8000. O README explica o passo a passo."
        },
        json: {
            titulo: "Arquivo JSON inválido",
            texto: "Há um erro de digitação no arquivo de dados. Verifique vírgulas sobrando ou faltando, aspas e chaves. Um validador de JSON online ajuda a achar a linha com problema."
        },
        estrutura: {
            titulo: "Estrutura de dados inesperada",
            texto: "O arquivo foi lido, mas não está no formato esperado. Compare com o info.json de exemplo."
        }
    };

    function criarErro(tipo, detalhe) {
        return { tipo: tipo, detalhe: detalhe || "" };
    }

    function abertoComoArquivoLocal() {
        return janela.location.protocol === "file:";
    }

    /* Decide qual arquivo carregar: parâmetro da URL (se permitido) ou config.js. */
    function resolverArquivo(config) {
        var parametro;
        if (!ehObjeto(config)) {
            return { erro: criarErro("configuracao", "CURRICULUM_CONFIG não está definido.") };
        }
        if (config.permitirParametroUrl === true) {
            parametro = lerParametro("dados");
            if (parametro !== null) {
                if (/^([A-Za-z0-9_\-]+\/)?[A-Za-z0-9_.\-]+\.json$/.test(parametro) && parametro.indexOf("..") === -1) {
                    return { arquivo: parametro };
                }
                return { erro: criarErro("parametro", "Valor recebido: " + parametro) };
            }
        }
        if (!ehTexto(config.dataFile)) {
            return { erro: criarErro("configuracao", "Defina dataFile, por exemplo: dataFile: \"info.json\".") };
        }
        return { arquivo: config.dataFile.trim() };
    }

    /*
     * Carrega e interpreta o JSON. Chama aoConcluir(erro, dados) uma única vez:
     * erro é null em caso de sucesso.
     */
    function carregarJson(arquivo, aoConcluir) {
        var requisicao = new XMLHttpRequest();
        var concluido = false;

        function concluir(erro, dados) {
            if (!concluido) {
                concluido = true;
                aoConcluir(erro, dados);
            }
        }

        function interpretar(texto) {
            var dados;
            try {
                dados = JSON.parse(texto);
            } catch (erro) {
                concluir(criarErro("json", arquivo + ": " + erro.message));
                return;
            }
            concluir(null, dados);
        }

        requisicao.onload = function () {
            var status = requisicao.status;
            if (status >= 200 && status < 300) {
                interpretar(requisicao.responseText);
            } else if (status === 0 && abertoComoArquivoLocal() && requisicao.responseText) {
                /* Alguns navegadores permitem ler arquivos locais com status 0. */
                interpretar(requisicao.responseText);
            } else if (status === 404) {
                concluir(criarErro("naoEncontrado", "Arquivo procurado: " + arquivo));
            } else if (status === 0 && abertoComoArquivoLocal()) {
                concluir(criarErro("arquivoLocal"));
            } else {
                concluir(criarErro("http", "Código HTTP " + status + " ao buscar " + arquivo));
            }
        };
        requisicao.onerror = function () {
            concluir(abertoComoArquivoLocal() ? criarErro("arquivoLocal") : criarErro("rede", "Arquivo: " + arquivo));
        };
        requisicao.ontimeout = function () {
            concluir(criarErro("tempo", "Limite de " + (TEMPO_LIMITE_MS / 1000) + " segundos."));
        };

        try {
            requisicao.open("GET", arquivo, true);
            requisicao.timeout = TEMPO_LIMITE_MS;
            if (requisicao.overrideMimeType) {
                requisicao.overrideMimeType("application/json");
            }
            requisicao.send();
        } catch (erro) {
            concluir(abertoComoArquivoLocal() ? criarErro("arquivoLocal") : criarErro("rede", erro.message));
        }
    }

    /* Validação mínima: o resto dos campos é opcional e verificado ao renderizar. */
    function validar(dados) {
        if (!ehObjeto(dados)) {
            return criarErro("estrutura", "A raiz do arquivo deve ser um objeto: { ... }.");
        }
        if (!ehObjeto(dados.perfil) || !ehTexto(dados.perfil.nome)) {
            return criarErro("estrutura", "O campo obrigatório \"perfil.nome\" está ausente ou vazio.");
        }
        return null;
    }

    /* ------------------------------------------------------------------
     * 4. Componentes reutilizáveis
     * ------------------------------------------------------------------ */

    /* <section> com título h2; o id permite o link no menu. */
    function secao(chave) {
        var elemento = el("section", "secao secao--" + chave);
        var titulo = el("h2", "secao__titulo", rotulos[chave]);
        titulo.id = "titulo-" + chave;
        elemento.id = "secao-" + chave;
        elemento.setAttribute("aria-labelledby", titulo.id);
        elemento.appendChild(titulo);
        return elemento;
    }

    /* Lista de etiquetas (tecnologias, habilidades). */
    function listaDeTags(itens) {
        var lista = el("ul", "tags");
        textos(itens).forEach(function (item) {
            lista.appendChild(el("li", "tag", item));
        });
        return lista;
    }

    /* Lista simples de textos. */
    function listaDeTextos(itens, classe) {
        var lista = el("ul", classe);
        textos(itens).forEach(function (item) {
            lista.appendChild(el("li", null, item));
        });
        return lista;
    }

    /* Parágrafos a partir de um texto ou de uma lista de textos. */
    function paragrafos(valor, destino) {
        var lista = ehTexto(valor) ? [valor] : textos(valor);
        lista.forEach(function (texto) {
            destino.appendChild(el("p", null, texto));
        });
        return lista.length;
    }

    /*
     * Item de linha do tempo, usado por experiência, formação e certificações.
     * opcoes: { titulo, tituloUrl, subtitulo, subtituloUrl, periodo, descricao, destaques, tags }
     */
    function itemLinhaDoTempo(opcoes) {
        var item = el("li", "item");
        var cabecalho = el("div", "item__cabecalho");
        var titulo = el("h3", "item__titulo");
        var subtitulo;

        titulo.appendChild(opcoes.tituloUrl ? link(opcoes.tituloUrl, opcoes.titulo) : documento.createTextNode(opcoes.titulo));
        cabecalho.appendChild(titulo);

        if (ehTexto(opcoes.periodo)) {
            cabecalho.appendChild(el("p", "item__periodo", opcoes.periodo));
        }
        item.appendChild(cabecalho);

        if (ehTexto(opcoes.subtitulo)) {
            subtitulo = el("p", "item__subtitulo");
            subtitulo.appendChild(opcoes.subtituloUrl ? link(opcoes.subtituloUrl, opcoes.subtitulo) : documento.createTextNode(opcoes.subtitulo));
            if (ehTexto(opcoes.complemento)) {
                subtitulo.appendChild(el("span", "item__complemento", opcoes.complemento));
            }
            item.appendChild(subtitulo);
        }
        if (ehTexto(opcoes.descricao)) {
            item.appendChild(el("p", "item__descricao", opcoes.descricao));
        }
        if (textos(opcoes.destaques).length) {
            item.appendChild(listaDeTextos(opcoes.destaques, "item__destaques"));
        }
        if (textos(opcoes.tags).length) {
            item.appendChild(listaDeTags(opcoes.tags));
        }
        return item;
    }

    /* Monta uma lista de linha do tempo; devolve null se nenhum item for válido. */
    function linhaDoTempo(chave, registros, campoObrigatorio, converter) {
        var lista = el("ol", "linha-do-tempo");
        var elemento;
        objetos(registros).forEach(function (registro, indice) {
            if (!ehTexto(registro[campoObrigatorio])) {
                avisar(chave + "[" + indice + "] ignorado: falta \"" + campoObrigatorio + "\".");
                return;
            }
            lista.appendChild(itemLinhaDoTempo(converter(registro)));
        });
        if (!lista.children.length) {
            return null;
        }
        elemento = secao(chave);
        elemento.appendChild(lista);
        return elemento;
    }

    /* ------------------------------------------------------------------
     * 5. Renderizadores
     *    Cada um recebe os dados completos e devolve um <section> ou null.
     *    null = seção omitida (sem título nem espaço vazio).
     * ------------------------------------------------------------------ */

    var renderizadores = {
        resumo: function (dados) {
            var elemento = secao("resumo");
            return paragrafos(dados.perfil.resumo, elemento) ? elemento : null;
        },

        experiencias: function (dados) {
            return linhaDoTempo("experiencias", dados.experiencias, "cargo", function (r) {
                return {
                    titulo: r.cargo,
                    subtitulo: r.empresa,
                    subtituloUrl: r.url,
                    complemento: r.local,
                    periodo: periodo(r.inicio, r.fim, rotulos.atual),
                    descricao: r.descricao,
                    destaques: r.destaques,
                    tags: r.tecnologias
                };
            });
        },

        formacao: function (dados) {
            return linhaDoTempo("formacao", dados.formacao, "curso", function (r) {
                return {
                    titulo: r.curso,
                    subtitulo: r.instituicao,
                    periodo: periodo(r.inicio, r.fim, rotulos.emAndamento),
                    descricao: r.descricao
                };
            });
        },

        certificacoes: function (dados) {
            return linhaDoTempo("certificacoes", dados.certificacoes, "nome", function (r) {
                return {
                    titulo: r.nome,
                    tituloUrl: r.url,
                    subtitulo: r.emissor,
                    periodo: ehTexto(r.data) ? r.data : ""
                };
            });
        },

        projetos: function (dados) {
            var lista = el("ul", "cartoes");
            var elemento;
            objetos(dados.projetos).forEach(function (r, indice) {
                var cartao;
                var acoes;
                if (!ehTexto(r.nome)) {
                    avisar("projetos[" + indice + "] ignorado: falta \"nome\".");
                    return;
                }
                cartao = el("li", "cartao");
                if (ehObjeto(r.imagem)) {
                    adicionarImagem(cartao, r.imagem, "cartao__imagem", true);
                }
                cartao.appendChild(el("h3", "cartao__titulo", r.nome));
                if (ehTexto(r.descricao)) {
                    cartao.appendChild(el("p", "cartao__descricao", r.descricao));
                }
                if (textos(r.tecnologias).length) {
                    cartao.appendChild(listaDeTags(r.tecnologias));
                }
                acoes = el("p", "cartao__acoes");
                adicionarLinkComIcone(acoes, r.url, rotulos.verProjeto, "externo", r.nome);
                adicionarLinkComIcone(acoes, r.repositorio, rotulos.codigoFonte, "codigo", r.nome);
                if (acoes.children.length) {
                    cartao.appendChild(acoes);
                }
                lista.appendChild(cartao);
            });
            if (!lista.children.length) {
                return null;
            }
            elemento = secao("projetos");
            elemento.appendChild(lista);
            return elemento;
        },

        habilidades: function (dados) {
            var grade = el("div", "grupos");
            var elemento;
            objetos(dados.habilidades).forEach(function (r) {
                var grupo;
                if (!textos(r.itens).length) {
                    return;
                }
                grupo = el("div", "grupo");
                if (ehTexto(r.grupo)) {
                    grupo.appendChild(el("h3", "grupo__titulo", r.grupo));
                }
                grupo.appendChild(listaDeTags(r.itens));
                grade.appendChild(grupo);
            });
            if (!grade.children.length) {
                return null;
            }
            elemento = secao("habilidades");
            elemento.appendChild(grade);
            return elemento;
        },

        idiomas: function (dados) {
            var lista = el("ul", "idiomas");
            var elemento;
            objetos(dados.idiomas).forEach(function (r) {
                var item;
                if (!ehTexto(r.idioma)) {
                    return;
                }
                item = el("li", "idioma");
                item.appendChild(el("span", "idioma__nome", r.idioma));
                if (ehTexto(r.nivel)) {
                    item.appendChild(el("span", "idioma__nivel", r.nivel));
                }
                lista.appendChild(item);
            });
            if (!lista.children.length) {
                return null;
            }
            elemento = secao("idiomas");
            elemento.appendChild(lista);
            return elemento;
        },

        adicionais: function (dados) {
            var elemento = secao("adicionais");
            var quantidade = 0;
            objetos(dados.adicionais).forEach(function (r) {
                var bloco;
                if (!textos(r.itens).length) {
                    return;
                }
                bloco = el("div", "adicional");
                if (ehTexto(r.titulo)) {
                    bloco.appendChild(el("h3", "adicional__titulo", r.titulo));
                }
                bloco.appendChild(listaDeTextos(r.itens, "adicional__itens"));
                elemento.appendChild(bloco);
                quantidade += 1;
            });
            return quantidade ? elemento : null;
        }
    };

    function adicionarLinkComIcone(destino, url, texto, nomeIcone, contexto) {
        var elemento;
        if (!urlSegura(url)) {
            if (ehTexto(url)) {
                avisar("Link ignorado por não ser seguro: " + url);
            }
            return;
        }
        elemento = link(url, "", "link-icone");
        elemento.appendChild(icone(nomeIcone));
        elemento.appendChild(documento.createTextNode(texto));
        if (ehTexto(contexto)) {
            elemento.setAttribute("aria-label", texto + ": " + contexto);
        }
        destino.appendChild(elemento);
    }

    /* Insere uma imagem; se ela não carregar, é removida sem deixar buraco. */
    function adicionarImagem(destino, imagem, classe, adiarCarregamento) {
        var src = urlSegura(imagem.src);
        var elemento;
        if (!src) {
            return;
        }
        elemento = el("img", classe);
        elemento.setAttribute("alt", ehTexto(imagem.alt) ? imagem.alt : "");
        if (adiarCarregamento) {
            elemento.setAttribute("loading", "lazy");
        }
        elemento.addEventListener("error", function () {
            avisar("Imagem não encontrada: " + src);
            if (elemento.parentNode) {
                elemento.parentNode.removeChild(elemento);
            }
        });
        elemento.setAttribute("src", src);
        destino.appendChild(elemento);
    }

    /* Cabeçalho: foto, nome, título e contatos. */
    function renderizarCabecalho(dados, destino) {
        var perfil = dados.perfil;
        var conteudo = el("div", "cabecalho__conteudo");
        var identidade = el("div", "cabecalho__identidade");
        var contatos = el("ul", "contatos");

        if (ehObjeto(perfil.foto)) {
            adicionarImagem(conteudo, perfil.foto, "cabecalho__foto", false);
        }
        identidade.appendChild(el("h1", "cabecalho__nome", perfil.nome));
        if (ehTexto(perfil.titulo)) {
            identidade.appendChild(el("p", "cabecalho__titulo", perfil.titulo));
        }

        if (ehTexto(perfil.localizacao)) {
            contatos.appendChild(itemDeContato("localizacao", null, perfil.localizacao));
        }
        objetos(dados.contatos).forEach(function (r) {
            var item = criarContato(r);
            if (item) {
                contatos.appendChild(item);
            }
        });
        objetos(dados.redes).forEach(function (r) {
            var item = criarRede(r);
            if (item) {
                contatos.appendChild(item);
            }
        });
        if (contatos.children.length) {
            identidade.appendChild(contatos);
        }

        conteudo.appendChild(identidade);
        destino.appendChild(conteudo);
    }

    function itemDeContato(nomeIcone, url, texto) {
        var item = el("li", "contato");
        var alvo = url ? link(url, "", "contato__link") : el("span", "contato__texto");
        alvo.appendChild(icone(nomeIcone));
        alvo.appendChild(el("span", null, texto));
        item.appendChild(alvo);
        return item;
    }

    /* Converte um contato do JSON em item com link mailto:, tel: ou http(s). */
    function criarContato(r) {
        var valor = ehTexto(r.valor) ? r.valor.trim() : "";
        var texto = ehTexto(r.rotulo) ? r.rotulo : valor;
        var tipo = ehTexto(r.tipo) ? r.tipo.toLowerCase() : "";
        var url = null;
        if (!valor) {
            return null;
        }
        if (tipo === "email") {
            url = "mailto:" + valor;
        } else if (tipo === "telefone") {
            url = "tel:" + valor.replace(/[^\d+]/g, "");
        } else if (tipo === "site") {
            url = urlSegura(valor);
            if (!url) {
                avisar("Contato ignorado por não ser um endereço seguro: " + valor);
                return null;
            }
        }
        return itemDeContato(ICONES_CONTATO[tipo] || "link", url, texto);
    }

    function criarRede(r) {
        var rede = ehTexto(r.rede) ? r.rede.toLowerCase() : "";
        var url = urlSegura(r.url);
        var texto;
        if (!url) {
            avisar("Rede \"" + rede + "\" ignorada: url ausente ou insegura.");
            return null;
        }
        texto = ehTexto(r.rotulo) ? r.rotulo : (NOMES_REDES[rede] || rede || url);
        return itemDeContato(NOMES_REDES[rede] ? rede : "link", url, texto);
    }

    /* ------------------------------------------------------------------
     * 6. Montagem da página e inicialização
     * ------------------------------------------------------------------ */

    function aplicarRotulos(meta) {
        if (!ehObjeto(meta) || !ehObjeto(meta.rotulos)) {
            return;
        }
        Object.keys(ROTULOS_PADRAO).forEach(function (chave) {
            if (ehTexto(meta.rotulos[chave])) {
                rotulos[chave] = meta.rotulos[chave];
            }
        });
    }

    function aplicarMetadados(dados) {
        var meta = ehObjeto(dados.meta) ? dados.meta : {};
        var descricao = documento.querySelector("meta[name='description']");
        documento.title = ehTexto(meta.tituloPagina) ? meta.tituloPagina :
                juntar([dados.perfil.nome, dados.perfil.titulo], " – ");
        if (descricao && ehTexto(meta.descricao)) {
            descricao.setAttribute("content", meta.descricao);
        }
        if (ehTexto(meta.idioma) && /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(meta.idioma)) {
            documento.documentElement.setAttribute("lang", meta.idioma);
        }
    }

    function ordemDasSecoes(config) {
        var ordem = ehObjeto(config) && textos(config.secoes).length ? textos(config.secoes) : ORDEM_PADRAO;
        return ordem.filter(function (chave) {
            if (!renderizadores.hasOwnProperty(chave)) {
                avisar("Seção desconhecida em config.secoes: " + chave);
                return false;
            }
            return true;
        });
    }

    function montarPagina(dados, config, elementos) {
        var fragmento = documento.createDocumentFragment();
        var menu = documento.createDocumentFragment();

        aplicarRotulos(dados.meta);
        aplicarMetadados(dados);
        renderizarCabecalho(dados, elementos.cabecalho);

        ordemDasSecoes(config).forEach(function (chave) {
            var elemento = renderizadores[chave](dados);
            var item;
            if (!elemento) {
                return;
            }
            fragmento.appendChild(elemento);
            item = el("li", "menu__item");
            item.appendChild(link("#" + elemento.id, rotulos[chave], "menu__link"));
            menu.appendChild(item);
        });

        elementos.principal.appendChild(fragmento);
        elementos.menuLista.appendChild(menu);
        elementos.textoImprimir.textContent = rotulos.imprimir;
        elementos.barra.removeAttribute("hidden");
        elementos.status.textContent = rotulos.carregado;
        elementos.status.className = "status status--oculto";
        documento.body.setAttribute("data-estado", "pronto");
    }

    function mostrarErro(erro, elementos) {
        var mensagem = MENSAGENS_ERRO[erro.tipo] || MENSAGENS_ERRO.http;
        var cartao = el("div", "aviso aviso--erro");
        var detalhes;

        cartao.appendChild(el("h1", "aviso__titulo", mensagem.titulo));
        cartao.appendChild(el("p", null, mensagem.texto));
        if (ehTexto(erro.detalhe)) {
            detalhes = el("details", "aviso__detalhes");
            detalhes.appendChild(el("summary", null, "Detalhes técnicos"));
            detalhes.appendChild(el("code", null, erro.detalhe));
            cartao.appendChild(detalhes);
        }

        elementos.status.textContent = mensagem.titulo;
        elementos.status.className = "status status--oculto";
        elementos.principal.appendChild(cartao);
        documento.body.setAttribute("data-estado", "erro");
        if (janela.console && typeof janela.console.error === "function") {
            janela.console.error("[currículo] " + mensagem.titulo + (erro.detalhe ? ": " + erro.detalhe : ""));
        }
    }

    function iniciar() {
        var config = janela.CURRICULUM_CONFIG;
        var elementos = {
            cabecalho: documento.getElementById("cabecalho"),
            principal: documento.getElementById("conteudo"),
            status: documento.getElementById("status"),
            barra: documento.getElementById("barra"),
            menuLista: documento.getElementById("menu-lista"),
            textoImprimir: documento.getElementById("botao-imprimir-texto")
        };
        var escolha = resolverArquivo(config);

        documento.getElementById("botao-imprimir").addEventListener("click", function () {
            janela.print();
        });

        if (escolha.erro) {
            mostrarErro(escolha.erro, elementos);
            return;
        }

        carregarJson(escolha.arquivo, function (erro, dados) {
            var erroValidacao = erro ? null : validar(dados);
            if (erro || erroValidacao) {
                mostrarErro(erro || erroValidacao, elementos);
                return;
            }
            montarPagina(dados, config, elementos);
        });
    }

    if (documento.readyState === "loading") {
        documento.addEventListener("DOMContentLoaded", iniciar);
    } else {
        iniciar();
    }
}(window, document));
