// Formato da música devolvido pela API (MusicaRespostaDTO)
export interface Musica {
    id: number;
    titulo: string;
    duracao: number;            // em segundos
    dataLancamento: string;     // AAAA-MM-DD
    capaUrl: string | null;
    descricao: string | null;
    artistaId: number;
    artistaNome: string;
    albumId: number | null;
    albumNome: string | null;
    albumCapaUrl: string | null;
    generoId: number;
    generoNome: string;
    inicioRefrao: number | null; // segundo em que o refrão começa
    linkLetra: string | null;
    totalComentarios: number;
}

// Resposta paginada da listagem de músicas
export interface RespostaMusicas {
    items: Musica[];
    total: number;
    pagina: number;
    tamanhoPagina: number;
}

// Dados enviados para cadastrar ou editar uma música (MusicaDTO)
export interface DadosMusica {
    titulo: string;
    artistaId: number;
    albumId: number | null;
    generoId: number;
    duracao: number;
    dataLancamento: string;
    capaUrl: string | null;
    descricao: string | null;
    inicioRefrao: number | null;
    linkLetra: string | null;
}
