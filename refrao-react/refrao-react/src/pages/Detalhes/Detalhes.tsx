import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import "./Detalhes.css";

import LayoutPagina from "../../components/LayoutPagina";
import LinhaRefrao from "../../components/LinhaRefrao";
import type { Musica } from "../../types/musica";
import type { Comentario } from "../../types/comentario";
import { buscarMusicaId } from "../../api/musicas";
import { comentar, editarComentario, excluirComentario, listarComentarios } from "../../api/comentarios";
import { obterUsuario } from "../../services/sessaoService";
import { CAPA_PADRAO, formatarData, formatarDuracao, mensagemErro, urlImagem } from "../../utils/formatacao";

function Detalhes() {

    const { id } = useParams();
    const usuario = obterUsuario();
    const ehAdmin = usuario?.perfil === "Administrador";

    const [musica, setMusica] = useState<Musica | null>(null);
    const [comentarios, setComentarios] = useState<Comentario[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    // Formulário de comentário (novo ou edição do próprio)
    const [texto, setTexto] = useState("");
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [erroComentario, setErroComentario] = useState("");
    const [enviando, setEnviando] = useState(false);

    const idMusica = Number(id);
    const meuComentario = comentarios.find((c) => c.usuarioId === usuario?.id);

    const carregarComentarios = useCallback(async () => {
        try {
            setComentarios(await listarComentarios(idMusica));
        } catch (falha) {
            console.error("Erro ao carregar comentários:", falha);
        }
    }, [idMusica]);

    useEffect(() => {
        async function carregarMusica() {
            setCarregando(true);
            setErro("");
            setMusica(null);

            try {
                setMusica(await buscarMusicaId(idMusica));
                await carregarComentarios();
            } catch (falha) {
                console.error("Erro ao carregar música:", falha);
                setErro(mensagemErro(falha, "Não foi possível carregar os detalhes da música."));
            } finally {
                setCarregando(false);
            }
        }

        // Valida o ID recebido pela URL antes de consultar a API
        if (Number.isInteger(idMusica) && idMusica > 0) {
            carregarMusica();
        } else {
            setErro("Música inválida.");
            setCarregando(false);
        }
    }, [idMusica, carregarComentarios]);

    async function enviarComentario(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErroComentario("");

        if (texto.trim().length < 3) {
            setErroComentario("Escreva pelo menos 3 caracteres.");
            return;
        }

        setEnviando(true);
        try {
            if (idEdicao === null) {
                await comentar(idMusica, texto.trim());
            } else {
                await editarComentario(idEdicao, texto.trim());
            }

            setTexto("");
            setIdEdicao(null);
            await carregarComentarios();
            setMusica(await buscarMusicaId(idMusica)); // atualiza o total de comentários
        } catch (falha) {
            setErroComentario(mensagemErro(falha, "Não foi possível salvar o comentário."));
        } finally {
            setEnviando(false);
        }
    }

    function editar(comentario: Comentario) {
        setIdEdicao(comentario.id);
        setTexto(comentario.texto);
        setErroComentario("");
    }

    async function apagar(comentario: Comentario) {
        if (!window.confirm("Apagar este comentário?")) return;

        try {
            await excluirComentario(comentario.id);
            if (idEdicao === comentario.id) {
                setIdEdicao(null);
                setTexto("");
            }
            await carregarComentarios();
            setMusica(await buscarMusicaId(idMusica));
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível apagar o comentário."));
        }
    }

    // Sem link cadastrado, oferece uma busca pela letra (a letra nunca fica guardada no sistema)
    const buscaLetra = musica
        ? `https://www.google.com/search?q=${encodeURIComponent(`letra ${musica.titulo} ${musica.artistaNome}`)}`
        : "#";

    const mostrarFormulario = !meuComentario || idEdicao !== null;

    return (
        <LayoutPagina titulo="Detalhes da música" subtitulo="O refrão, a letra e o que a comunidade acha dessa faixa.">

            {carregando && <p className="mensagem">Carregando música...</p>}
            {erro && <p className="mensagem erro">{erro}</p>}

            {!carregando && musica && (
                <>
                    <section className="detalhes-musica">
                        <div className="capa-musica">
                            <img src={urlImagem(musica.capaUrl || musica.albumCapaUrl)}
                                alt={`Capa de ${musica.albumNome ?? musica.titulo}`}
                                onError={(e) => { e.currentTarget.src = CAPA_PADRAO; }} />
                        </div>

                        <div className="informacoes-musica">
                            <span className="etiqueta">{musica.generoNome}</span>
                            <h1>{musica.titulo}</h1>
                            <Link to={`/artistas/${musica.artistaId}`} className="link-artista">{musica.artistaNome}</Link>

                            <div className="dados-musica">
                                <div><p>Álbum</p><h2>{musica.albumNome ?? "Single avulso"}</h2></div>
                                <div><p>Duração</p><h2>{formatarDuracao(musica.duracao)}</h2></div>
                                <div><p>Lançamento</p><h2>{formatarData(musica.dataLancamento)}</h2></div>
                            </div>

                            <p className="descricao-musica">{musica.descricao ?? "Sem descrição para esta música."}</p>

                            <div className="bloco-refrao">
                                <h3><i className="fa-solid fa-wave-square"></i> O refrão</h3>

                                {musica.inicioRefrao !== null
                                    ? <LinhaRefrao inicioRefrao={musica.inicioRefrao} duracao={musica.duracao} />
                                    : <p className="texto-fraco">O minuto do refrão desta música ainda não foi cadastrado.</p>}

                                <div className="botoes-refrao">
                                    {musica.linkLetra ? (
                                        <a href={musica.linkLetra} target="_blank" rel="noopener noreferrer" className="botao-rosa">
                                            <i className="fa-solid fa-file-lines"></i> Ver letra oficial
                                        </a>
                                    ) : (
                                        <a href={buscaLetra} target="_blank" rel="noopener noreferrer" className="botao-escuro">
                                            <i className="fa-solid fa-magnifying-glass"></i> Procurar a letra
                                        </a>
                                    )}
                                    <a href="#comentarios" className="botao-escuro">
                                        <i className="fa-regular fa-comment"></i>
                                        {musica.totalComentarios} {musica.totalComentarios === 1 ? "comentário" : "comentários"}
                                    </a>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* COMENTÁRIOS */}
                    <section className="secao caixa" id="comentarios">
                        <h2 className="titulo-comentarios">Por que esse refrão gruda? <span className="etiqueta rosa">{comentarios.length}</span></h2>

                        {mostrarFormulario ? (
                            <form className="formulario-comentario" onSubmit={enviarComentario}>
                                <textarea
                                    maxLength={300}
                                    rows={3}
                                    placeholder="Ex.: a batida para e todo mundo canta junto..."
                                    value={texto}
                                    onChange={(e) => setTexto(e.target.value)}
                                />
                                <div className="rodape-comentario">
                                    <span className="texto-fraco">{texto.length}/300</span>
                                    <div className="botoes-formulario">
                                        {idEdicao !== null && (
                                            <button type="button" className="botao-escuro" onClick={() => { setIdEdicao(null); setTexto(""); }}>
                                                Cancelar
                                            </button>
                                        )}
                                        <button type="submit" className="botao-rosa" disabled={enviando}>
                                            {enviando ? "Enviando..." : idEdicao === null ? "Publicar comentário" : "Salvar"}
                                        </button>
                                    </div>
                                </div>
                                {erroComentario && <p className="alerta erro">{erroComentario}</p>}
                            </form>
                        ) : (
                            <p className="texto-fraco">Você já comentou esta música. Dá para editar ou apagar o seu comentário abaixo.</p>
                        )}

                        {comentarios.length === 0 && <p className="mensagem">Ninguém comentou ainda. Seja a primeira pessoa!</p>}

                        <div className="lista-comentarios">
                            {comentarios.map((comentario) => (
                                <article className="comentario" key={comentario.id}>
                                    <span className="avatar">{comentario.usuarioNome.trim().charAt(0).toUpperCase()}</span>
                                    <div>
                                        <p className="autor">
                                            {comentario.usuarioNome}
                                            <small>{formatarData(comentario.dataCriacao)}</small>
                                        </p>
                                        <p>{comentario.texto}</p>

                                        {/* O autor edita e apaga; o administrador só pode apagar (moderação) */}
                                        {(comentario.usuarioId === usuario?.id || ehAdmin) && (
                                            <div className="acoes-comentario">
                                                {comentario.usuarioId === usuario?.id && (
                                                    <button type="button" className="botao-acao" title="Editar" onClick={() => editar(comentario)}>
                                                        <i className="fa-regular fa-pen-to-square"></i>
                                                    </button>
                                                )}
                                                <button type="button" className="botao-acao perigo" title="Apagar" onClick={() => apagar(comentario)}>
                                                    <i className="fa-regular fa-trash-can"></i>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                </>
            )}
        </LayoutPagina>
    );
}

export default Detalhes;
