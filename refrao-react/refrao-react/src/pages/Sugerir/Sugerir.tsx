import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./Sugerir.css";

import LayoutPagina from "../../components/LayoutPagina";
import SeloStatus from "../../components/SeloStatus";
import type { Sugestao } from "../../types/sugestao";
import type { ArtistaResumo } from "../../types/artista";
import { enviarSugestao, excluirSugestao, listarMinhasSugestoes } from "../../api/sugestoes";
import { listarArtistas } from "../../api/artistas";
import { formatarData, mensagemErro } from "../../utils/formatacao";

// O usuário sugere uma música; quem cadastra no catálogo é o administrador, ao aprovar
function Sugerir() {

    const [sugestoes, setSugestoes] = useState<Sugestao[]>([]);
    const [artistas, setArtistas] = useState<ArtistaResumo[]>([]);
    const [carregando, setCarregando] = useState(true);

    const [titulo, setTitulo] = useState("");
    const [artistaNome, setArtistaNome] = useState("");
    const [albumNome, setAlbumNome] = useState("");
    const [observacao, setObservacao] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [enviando, setEnviando] = useState(false);

    async function carregarSugestoes() {
        setCarregando(true);
        try {
            setSugestoes(await listarMinhasSugestoes());
        } catch (falha) {
            console.error("Erro ao carregar sugestões:", falha);
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarSugestoes();
        listarArtistas().then(setArtistas).catch(() => { });
    }, []);

    async function enviar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");
        setSucesso("");

        if (!titulo.trim()) return setErro("Informe o título da música.");
        if (!artistaNome.trim()) return setErro("Informe o artista.");

        setEnviando(true);
        try {
            await enviarSugestao({
                titulo: titulo.trim(),
                artistaNome: artistaNome.trim(),
                albumNome: albumNome.trim() || null,
                observacao: observacao.trim() || null
            });
            setTitulo("");
            setArtistaNome("");
            setAlbumNome("");
            setObservacao("");
            setSucesso("Sugestão enviada! Acompanhe o status ao lado.");
            await carregarSugestoes();
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível enviar a sugestão."));
        } finally {
            setEnviando(false);
        }
    }

    async function cancelar(sugestao: Sugestao) {
        if (!window.confirm(`Cancelar a sugestão "${sugestao.titulo}"?`)) return;

        try {
            await excluirSugestao(sugestao.id);
            await carregarSugestoes();
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível cancelar a sugestão."));
        }
    }

    return (
        <LayoutPagina titulo="Sugerir música" subtitulo="Faltou alguma? Um administrador confere e, se aprovar, ela entra no catálogo.">
            <div className="grade-sugerir">
                <section className="caixa">
                    <h2>Nova sugestão</h2>

                    <form className="formulario" onSubmit={enviar} noValidate>
                        <div className="campo-formulario">
                            <label htmlFor="titulo">Título da música *</label>
                            <input id="titulo" type="text" maxLength={150} value={titulo} onChange={(e) => setTitulo(e.target.value)} />
                        </div>

                        <div className="campo-formulario">
                            <label htmlFor="artista">Artista *</label>
                            {/* datalist: sugere os artistas que já existem, mas aceita um novo */}
                            <input id="artista" type="text" maxLength={100} list="lista-artistas"
                                value={artistaNome} onChange={(e) => setArtistaNome(e.target.value)} />
                            <datalist id="lista-artistas">
                                {artistas.map((a) => <option key={a.id} value={a.nome} />)}
                            </datalist>
                        </div>

                        <div className="campo-formulario">
                            <label htmlFor="album">Álbum (opcional)</label>
                            <input id="album" type="text" maxLength={150} value={albumNome} onChange={(e) => setAlbumNome(e.target.value)} />
                        </div>

                        <div className="campo-formulario">
                            <label htmlFor="observacao">Por que ela merece entrar? (opcional)</label>
                            <textarea id="observacao" maxLength={500} rows={3} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
                        </div>

                        {erro && <p className="alerta erro">{erro}</p>}
                        {sucesso && <p className="alerta sucesso">{sucesso}</p>}

                        <div className="botoes-formulario">
                            <button type="submit" className="botao-rosa" disabled={enviando}>
                                <i className="fa-solid fa-paper-plane"></i>
                                {enviando ? "Enviando..." : "Enviar sugestão"}
                            </button>
                        </div>
                    </form>
                </section>

                <section>
                    <h2 className="titulo-lista">Minhas sugestões</h2>

                    {carregando && <p className="mensagem">Carregando...</p>}
                    {!carregando && sugestoes.length === 0 && <p className="mensagem caixa">Você ainda não enviou nenhuma sugestão.</p>}

                    <div className="lista-sugestoes">
                        {sugestoes.map((s) => (
                            <article className="caixa sugestao" key={s.id}>
                                <div className="topo-sugestao">
                                    <h3>{s.titulo}</h3>
                                    <SeloStatus status={s.status} />
                                </div>
                                <p className="artista-sugestao">{s.artistaNome}{s.albumNome && ` • ${s.albumNome}`}</p>
                                <p className="texto-fraco">Enviada em {formatarData(s.dataCriacao)}</p>
                                {s.observacao && <p className="texto-suave">{s.observacao}</p>}
                                {s.respostaAdmin && <p className="resposta-admin"><strong>Resposta:</strong> {s.respostaAdmin}</p>}

                                <div className="botoes-formulario esquerda">
                                    {s.musicaId && <Link to={`/musicas/${s.musicaId}`} className="botao-rosa pequeno">Ver no catálogo</Link>}
                                    {s.status === "Pendente" && (
                                        <button type="button" className="botao-escuro pequeno" onClick={() => cancelar(s)}>Cancelar</button>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            </div>
        </LayoutPagina>
    );
}

export default Sugerir;
