/*
 * Configuração do currículo.
 * Este é o único arquivo de código que você precisa editar.
 */
var CURRICULUM_CONFIG = {
    /* Arquivo JSON com os dados do currículo (na mesma pasta do index.html). */
    dataFile: "info.json",

    /*
     * Se true, a URL pode escolher outro arquivo:
     * index.html?dados=info-seunome.json
     * Use false para mostrar sempre o arquivo definido em dataFile.
     */
    permitirParametroUrl: true,

    /* Ordem das seções. Remova um nome para esconder a seção. */
    secoes: [
        "resumo",
        "experiencias",
        "projetos",
        "habilidades",
        "formacao",
        "certificacoes",
        "idiomas",
        "adicionais"
    ]
};
