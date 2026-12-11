import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import "./Musicas.css";

import LayoutPagina from "../../components/LayoutPagina";
import CardMusica from "../../components/CardMusica";
import FormularioMusica from "../../components/FormularioMusica";
import type { DadosMusica, Musica } from "../../types/musica";
import type { Genero } from "../../types/genero";
import type { ArtistaResumo } from "../../types/artista";
import type { Album } from "../../types/album";
import { cadastrarMusica, editarMusica, excluirMusica, listarMusicas } from "../../api/musicas";
import { listarGeneros } from "../../api/generos";
import { listarArtistas } from "../../api/artistas";
import { listarAlbuns } from "../../api/albuns";
import { ehAdministrador } from "../../services/sessaoService";
import { mensagemErro } from "../../utils/formatacao";

function Musicas() {

    const ehAdmin = ehAdministrador();
    const [parametros] = useSearchParams();

    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [total, setTotal] = useState(0);
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [artistas, setArtistas] = useState<ArtistaResumo[]>([]);
    const [albuns, setAlbuns] = useState<Album[]>([]);

    // Filtros (o gênero e o artista podem vir da URL, ex.: /musicas?generoId=2)
    const [busca, setBusca] = useState("");
    const [generoId, setGeneroId] = useState(parametros.get("generoId") ?? "");
    const [artistaId, setArtistaId] = useState(parametros.get("artistaId") ?? "");

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    // Formulário do administrador: null = fechado, "nova" = cadastro, Musica = edição
    const [emEdicao, setEmEdicao] = useState<Musica | "nova" | null>(null);

    // Busca as músicas na API com os filtros atuais
    const carregarMusicas = useCallback(async () => {
        setCarregando(true);
        setErro("");
        try {
            const resposta = await listarMusicas(1, 100, {
                busca: busca || undefined,
                generoId: generoId ? Number(generoId) : undefined,
                artistaId: artistaId ? Number(artistaId) : undefined
            });
            setMusicas(resposta.items);
            setTotal(resposta.total);
        } catch (falha) {
            console.error("Erro ao carregar músicas:", falha);
            setErro(mensagemErro(falha, "Não foi possível carregar as músicas."));
        } finally {
            setCarregando(false);
        }
    }, [busca, generoId, artistaId]);

    useEffect(() => {
        carregarMusicas();
    }, [carregarMusicas]);

    // Dados usados nos filtros e no formulário
    useEffect(() => {
        async function carregarDados() {
            try {
                const [g, ar, al] = await Promise.all([listarGeneros(), listarArtistas(), listarAlbuns()]);
                setGeneros(g);
                setArtistas(ar);
                setAlbuns(al);
            } catch (falha) {
                console.error("Erro ao carregar filtros:", falha);
            }
        }
        carregarDados();
    }, []);

    async function salvarMusica(dados: DadosMusica) {
        try {
            if (emEdicao === "nova") {
                await cadastrarMusica(dados);
                alert("Música cadastrada com sucesso!");
            } else if (emEdicao) {
                await editarMusica(emEdicao.id, dados);
                alert("Música atualizada com sucesso!");
            }
        } catch (falha) {
            // a mensagem aparece dentro do formulário
            throw new Error(mensagemErro(falha, "Não foi possível salvar a música."));
        }

        setEmEdicao(null);
        await carregarMusicas();
    }

    function selecionarMusica(musica: Musica) {
        setEmEdicao(musica);
        // volta ao topo para ver o formulário
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function removerMusica(musica: Musica) {
        if (!window.confirm(`Deseja realmente excluir "${musica.titulo}"?`)) return;

        try {
            await excluirMusica(musica.id);
            if (emEdicao !== "nova" && emEdicao?.id === musica.id) setEmEdicao(null);
            await carregarMusicas();
            alert("Música excluída com sucesso!");
        } catch (falha) {
            console.error("Erro ao excluir música:", falha);
            alert(mensagemErro(falha, "Não foi possível excluir a música."));
        }
    }

    return (
        <LayoutPagina
            titulo="Músicas"
            subtitulo={ehAdmin ? "Pesquise, cadastre, edite ou remova músicas do catálogo." : "Pesquise e filtre todas as músicas do catálogo."}
        >
            {/* CADASTRAR / EDITAR MÚSICA (somente administrador) */}
            {ehAdmin && (
                <section className="secao caixa">
                    <div className="titulo-secao">
                        <h2>{emEdicao === null ? "Gerenciar músicas" : emEdicao === "nova" ? "Cadastrar música" : `Editar: ${emEdicao.titulo}`}</h2>
                        {emEdicao === null && (
                            <button type="button" className="botao-rosa" onClick={() => setEmEdicao("nova")}>
                                <i className="fa-solid fa-plus"></i> Nova música
                            </button>
                        )}
                    </div>

                    {emEdicao !== null && (
                        <FormularioMusica
                            // key: recria o formulário com os dados da música selecionada
                            key={emEdicao === "nova" ? "nova" : emEdicao.id}
                            iniciais={emEdicao === "nova" ? {} : emEdicao}
                            artistas={artistas}
                            albuns={albuns}
                            generos={generos}
                            textoBotao={emEdicao === "nova" ? "Cadastrar música" : "Salvar alterações"}
                            aoSalvar={salvarMusica}
                            aoCancelar={() => setEmEdicao(null)}
                        />
                    )}
                </section>
            )}

            {/* FILTROS */}
            <section className="filtros-musicas">
                <div className="pesquisa">
                    <i className="fa-solid fa-magnifying-glass"></i>
                    <input type="search" placeholder="Buscar por título ou artista"
                        value={busca} onChange={(e) => setBusca(e.target.value)} />
                </div>

                <select value={artistaId} onChange={(e) => setArtistaId(e.target.value)} aria-label="Filtrar por artista">
                    <option value="">Todos os artistas</option>
                    {artistas.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
                </select>

                <select value={generoId} onChange={(e) => setGeneroId(e.target.value)} aria-label="Filtrar por gênero">
                    <option value="">Todos os gêneros</option>
                    {generos.map((g) => <option key={g.id} value={g.id}>{g.nome}</option>)}
                </select>
            </section>

            <section className="secao">
                {carregando && <p className="mensagem">Carregando músicas...</p>}
                {erro && <p className="mensagem erro">{erro}</p>}

                {!carregando && !erro && (
                    <>
                        <p className="resumo">{total === 1 ? "1 música encontrada" : `${total} músicas encontradas`}</p>

                        {musicas.length === 0 && <p className="mensagem">Nenhuma música combina com a pesquisa e os filtros.</p>}

                        <div className="grade-musicas">
                            {musicas.map((musica) => (
                                <div className="item-catalogo" key={musica.id}>
                                    <CardMusica musica={musica} />

                                    {ehAdmin && (
                                        <div className="acoes-card">
                                            <button type="button" className="botao-acao" title="Editar" onClick={() => selecionarMusica(musica)}>
                                                <i className="fa-regular fa-pen-to-square"></i>
                                            </button>
                                            <button type="button" className="botao-acao perigo" title="Excluir" onClick={() => removerMusica(musica)}>
                                                <i className="fa-regular fa-trash-can"></i>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </section>
        </LayoutPagina>
    );
}

export default Musicas;
