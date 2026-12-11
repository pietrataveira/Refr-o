import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

import LayoutPagina from "../../components/LayoutPagina";
import CardMusica from "../../components/CardMusica";
import type { Musica } from "../../types/musica";
import type { Genero } from "../../types/genero";
import type { ArtistaResumo } from "../../types/artista";
import { listarMusicas } from "../../api/musicas";
import { listarGeneros } from "../../api/generos";
import { listarArtistas } from "../../api/artistas";
import { ARTISTA_PADRAO, CAPA_PADRAO, formatarDuracao, urlImagem } from "../../utils/formatacao";

function Home() {

    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [artistas, setArtistas] = useState<ArtistaResumo[]>([]);
    const [destaque, setDestaque] = useState<Musica | null>(null);

    // 0 representa "Todos" (nenhum filtro)
    const [generoSelecionado, setGeneroSelecionado] = useState(0);
    const [busca, setBusca] = useState("");

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    // Filtra as músicas pelo gênero selecionado
    const musicasFiltradas = musicas.filter((musica) =>
        generoSelecionado === 0 || musica.generoId === generoSelecionado
    );

    // Recarrega as músicas sempre que a pesquisa muda (título ou artista)
    useEffect(() => {
        async function carregarMusicas() {
            setCarregando(true);
            setErro("");

            try {
                const resposta = await listarMusicas(1, 100, busca ? { busca } : {});
                setMusicas(resposta.items);
            } catch (falha) {
                console.error("Erro ao carregar músicas:", falha);
                setErro("Não foi possível carregar as músicas.");
            } finally {
                setCarregando(false);
            }
        }

        carregarMusicas();
    }, [busca]);

    // Gêneros, artistas e a música em destaque: carregados uma vez
    useEffect(() => {
        async function carregarDados() {
            try {
                const [respostaGeneros, respostaArtistas, respostaMusicas] = await Promise.all([
                    listarGeneros(), listarArtistas(), listarMusicas(1, 100)
                ]);

                setGeneros(respostaGeneros);
                setArtistas(respostaArtistas);

                // Sorteia uma música para o destaque, preferindo as que já têm o minuto do refrão
                const comRefrao = respostaMusicas.items.filter((m) => m.inicioRefrao !== null);
                const opcoes = comRefrao.length ? comRefrao : respostaMusicas.items;
                setDestaque(opcoes[Math.floor(Math.random() * opcoes.length)] ?? null);
            } catch (falha) {
                console.error("Erro ao carregar dados da home:", falha);
            }
        }

        carregarDados();
    }, []);

    const campoPesquisa = (
        <div className="campo-pesquisa">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
                type="search"
                placeholder="Buscar músicas ou artistas..."
                value={busca}
                onChange={(evento) => setBusca(evento.target.value)}
            />
        </div>
    );

    return (
        <LayoutPagina cabecalho={campoPesquisa}>

            {destaque && (
                <section className="musica-destaque">
                    <img
                        className="capa-destaque"
                        src={urlImagem(destaque.capaUrl || destaque.albumCapaUrl)}
                        alt={`Capa de ${destaque.albumNome ?? destaque.titulo}`}
                        onError={(e) => { e.currentTarget.src = CAPA_PADRAO; }}
                    />

                    <div className="informacoes-destaque">
                        <p className="etiquetas-destaque">
                            <span>{destaque.generoNome}</span> • <span>{destaque.dataLancamento.substring(0, 4)}</span>
                            • <span>{formatarDuracao(destaque.duracao)}</span>
                        </p>

                        <h1>{destaque.titulo}</h1>
                        <p className="artista-destaque">{destaque.artistaNome}{destaque.albumNome && ` — ${destaque.albumNome}`}</p>

                        <p className="refrao-destaque">
                            <i className="fa-solid fa-wave-square"></i>
                            {destaque.inicioRefrao !== null
                                ? <>O refrão começa em <strong>{formatarDuracao(destaque.inicioRefrao)}</strong></>
                                : "Descubra por que esse refrão gruda"}
                        </p>

                        <div className="botoes-destaque">
                            <Link to={`/musicas/${destaque.id}`} className="botao-rosa">
                                <i className="fa-solid fa-play"></i>
                                Ver detalhes
                            </Link>
                            <Link to={`/artistas/${destaque.artistaId}`} className="botao-escuro">
                                <i className="fa-solid fa-microphone"></i>
                                Ver artista
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            <section className="filtro-generos">
                <h2>Gêneros</h2>

                <button
                    type="button"
                    className={generoSelecionado === 0 ? "selecionado" : ""}
                    onClick={() => setGeneroSelecionado(0)}
                >
                    <i className="fa-solid fa-border-all"></i> Todos
                </button>

                {/* Cria um botão para cada gênero */}
                {generos.map((genero) => (
                    <button
                        key={genero.id}
                        type="button"
                        title={genero.descricao ?? ""}
                        className={generoSelecionado === genero.id ? "selecionado" : ""}
                        onClick={() => setGeneroSelecionado(genero.id)}
                    >
                        {genero.nome}
                    </button>
                ))}
            </section>

            <section className="secao">
                <div className="titulo-secao">
                    <h2>{busca ? `Resultados para "${busca}"` : "Destaques musicais"}</h2>
                    <Link to="/musicas">Ver todas <i className="fa-solid fa-arrow-right"></i></Link>
                </div>

                {carregando && <p className="mensagem">Carregando músicas...</p>}
                {erro && <p className="mensagem erro">{erro}</p>}
                {!carregando && !erro && musicasFiltradas.length === 0 && <p className="mensagem">Nenhuma música encontrada.</p>}

                <div className="grade-musicas">
                    {!carregando && !erro && musicasFiltradas.slice(0, 10).map((musica) => (
                        <CardMusica key={musica.id} musica={musica} />
                    ))}
                </div>
            </section>

            {/* Uma seção por gênero, como no catálogo do professor */}
            {!busca && generos.map((genero) => {
                if (generoSelecionado !== 0 && generoSelecionado !== genero.id) return null;

                const doGenero = musicas.filter((musica) => musica.generoId === genero.id);
                if (doGenero.length === 0) return null;

                return (
                    <section className="secao" key={genero.id}>
                        <div className="titulo-secao">
                            <h2>{genero.nome}</h2>
                            <Link to={`/musicas?generoId=${genero.id}`}>Ver todas <i className="fa-solid fa-arrow-right"></i></Link>
                        </div>

                        <div className="lista-horizontal">
                            {doGenero.map((musica) => (
                                <Link to={`/musicas/${musica.id}`} className="musica-horizontal" key={musica.id}>
                                    <img src={urlImagem(musica.capaUrl || musica.albumCapaUrl)} alt=""
                                        onError={(e) => { e.currentTarget.src = CAPA_PADRAO; }} />
                                    <div>
                                        <h3>{musica.titulo}</h3>
                                        <small>{musica.artistaNome}</small>
                                    </div>
                                    <i className="fa-solid fa-chevron-right"></i>
                                </Link>
                            ))}
                        </div>
                    </section>
                );
            })}

            {!busca && artistas.length > 0 && (
                <section className="secao">
                    <div className="titulo-secao">
                        <h2>Artistas em destaque</h2>
                        <Link to="/artistas">Ver todos <i className="fa-solid fa-arrow-right"></i></Link>
                    </div>

                    <div className="grade-artistas">
                        {artistas.slice(0, 4).map((artista) => (
                            <Link to={`/artistas/${artista.id}`} className="card-artista" key={artista.id}>
                                <img src={urlImagem(artista.imagemUrl, ARTISTA_PADRAO)} alt={artista.nome}
                                    onError={(e) => { e.currentTarget.src = ARTISTA_PADRAO; }} />
                                <h3>{artista.nome}</h3>
                                <span className="etiqueta rosa">{artista.nacionalidade}</span>
                                <p>{artista.totalAlbuns} álbuns • {artista.totalMusicas} músicas</p>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </LayoutPagina>
    );
}

export default Home;
