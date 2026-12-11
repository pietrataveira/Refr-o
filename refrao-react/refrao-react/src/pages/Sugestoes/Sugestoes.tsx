import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./Sugestoes.css";

import LayoutPagina from "../../components/LayoutPagina";
import Popup from "../../components/Popup";
import SeloStatus from "../../components/SeloStatus";
import FormularioMusica, { type ValoresMusica } from "../../components/FormularioMusica";
import type { StatusSugestao, Sugestao } from "../../types/sugestao";
import type { ArtistaResumo } from "../../types/artista";
import type { Album } from "../../types/album";
import type { Genero } from "../../types/genero";
import type { DadosMusica } from "../../types/musica";
import { aprovarSugestao, excluirSugestao, listarSugestoes, recusarSugestao } from "../../api/sugestoes";
import { listarArtistas } from "../../api/artistas";
import { listarAlbuns } from "../../api/albuns";
import { listarGeneros } from "../../api/generos";
import { formatarData, mensagemErro } from "../../utils/formatacao";

// Compara nomes ignorando maiúsculas e acentos ("Dua lipa" = "Dua Lipa")
const normalizar = (texto: string) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();

// Página exclusiva do administrador: aprova (a música entra no catálogo) ou recusa as sugestões
function Sugestoes() {

    const [sugestoes, setSugestoes] = useState<Sugestao[]>([]);
    const [artistas, setArtistas] = useState<ArtistaResumo[]>([]);
    const [albuns, setAlbuns] = useState<Album[]>([]);
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [filtroStatus, setFiltroStatus] = useState<StatusSugestao | "">("Pendente");
    const [carregando, setCarregando] = useState(true);

    // Popups de aprovação e recusa
    const [aprovando, setAprovando] = useState<Sugestao | null>(null);
    const [respostaAprovacao, setRespostaAprovacao] = useState("");
    const [recusando, setRecusando] = useState<Sugestao | null>(null);
    const [motivo, setMotivo] = useState("");
    const [erroRecusa, setErroRecusa] = useState("");

    async function carregarSugestoes() {
        setCarregando(true);
        try {
            setSugestoes(await listarSugestoes());
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível carregar as sugestões."));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarSugestoes();

        async function carregarDados() {
            try {
                const [ar, al, g] = await Promise.all([listarArtistas(), listarAlbuns(), listarGeneros()]);
                setArtistas(ar);
                setAlbuns(al);
                setGeneros(g);
            } catch (falha) {
                console.error("Erro ao carregar dados:", falha);
            }
        }
        carregarDados();
    }, []);

    const sugestoesFiltradas = sugestoes.filter((s) => filtroStatus === "" || s.status === filtroStatus);
    const totalPendentes = sugestoes.filter((s) => s.status === "Pendente").length;

    // Monta os valores iniciais do formulário a partir da sugestão
    function valoresIniciais(sugestao: Sugestao): ValoresMusica {
        const artista = artistas.find((a) => normalizar(a.nome) === normalizar(sugestao.artistaNome));
        const album = artista && sugestao.albumNome
            ? albuns.find((a) => a.artistaId === artista.id && normalizar(a.nome) === normalizar(sugestao.albumNome!))
            : undefined;

        return {
            titulo: sugestao.titulo,
            artistaId: artista?.id ?? null,
            albumId: album?.id ?? null,
            dataLancamento: album?.dataLancamento
        };
    }

    function abrirAprovacao(sugestao: Sugestao) {
        setRespostaAprovacao("");
        setAprovando(sugestao);
    }

    async function aprovar(dados: DadosMusica) {
        if (!aprovando) return;

        try {
            await aprovarSugestao(aprovando.id, { musica: dados, resposta: respostaAprovacao.trim() || null });
        } catch (falha) {
            throw new Error(mensagemErro(falha, "Não foi possível aprovar a sugestão."));
        }

        setAprovando(null);
        alert("Sugestão aprovada! A música entrou no catálogo.");
        await carregarSugestoes();
    }

    async function recusar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (!recusando) return;

        if (motivo.trim().length < 3) {
            setErroRecusa("Explique o motivo (mínimo 3 caracteres).");
            return;
        }

        try {
            await recusarSugestao(recusando.id, motivo.trim());
            setRecusando(null);
            await carregarSugestoes();
        } catch (falha) {
            setErroRecusa(mensagemErro(falha, "Não foi possível recusar a sugestão."));
        }
    }

    async function excluir(sugestao: Sugestao) {
        if (!window.confirm("Excluir esta sugestão? (a música aprovada, se houver, continua no catálogo)")) return;

        try {
            await excluirSugestao(sugestao.id);
            await carregarSugestoes();
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível excluir a sugestão."));
        }
    }

    const artistaNaoCadastrado = aprovando && !valoresIniciais(aprovando).artistaId;

    return (
        <LayoutPagina titulo="Sugestões" subtitulo="Músicas sugeridas pelos usuários. Aprove para cadastrar no catálogo ou recuse explicando o motivo.">

            <div className="abas-status">
                {(["Pendente", "Aprovada", "Recusada", ""] as const).map((status) => (
                    <button key={status || "todas"} type="button"
                        className={filtroStatus === status ? "selecionado" : ""}
                        onClick={() => setFiltroStatus(status)}>
                        {status === "" ? "Todas" : status === "Pendente" ? `Pendentes (${totalPendentes})` : `${status}s`}
                    </button>
                ))}
            </div>

            <section className="secao caixa">
                {carregando ? <p className="mensagem">Carregando sugestões...</p> : (
                    <div className="tabela">
                        <table>
                            <thead>
                                <tr><th>Música</th><th>Artista</th><th>Enviada por</th><th>Data</th><th>Status</th><th>Ações</th></tr>
                            </thead>
                            <tbody>
                                {sugestoesFiltradas.map((s) => (
                                    <tr key={s.id}>
                                        <td>
                                            <strong>{s.titulo}</strong>
                                            {s.albumNome && <small className="linha-extra">{s.albumNome}</small>}
                                            {s.observacao && <small className="linha-extra texto-suave">“{s.observacao}”</small>}
                                        </td>
                                        <td>{s.artistaNome}</td>
                                        <td>{s.usuarioNome}</td>
                                        <td>{formatarData(s.dataCriacao)}</td>
                                        <td><SeloStatus status={s.status} /></td>
                                        <td className="acoes">
                                            {s.status === "Pendente" && (
                                                <>
                                                    <button type="button" className="botao-acao sucesso" title="Aprovar" onClick={() => abrirAprovacao(s)}>
                                                        <i className="fa-solid fa-check"></i>
                                                    </button>
                                                    <button type="button" className="botao-acao" title="Recusar"
                                                        onClick={() => { setMotivo(""); setErroRecusa(""); setRecusando(s); }}>
                                                        <i className="fa-solid fa-xmark"></i>
                                                    </button>
                                                </>
                                            )}
                                            {s.musicaId && (
                                                <Link to={`/musicas/${s.musicaId}`} className="botao-acao" title="Ver música">
                                                    <i className="fa-solid fa-music"></i>
                                                </Link>
                                            )}
                                            <button type="button" className="botao-acao perigo" title="Excluir" onClick={() => excluir(s)}>
                                                <i className="fa-regular fa-trash-can"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {sugestoesFiltradas.length === 0 && <p className="mensagem">Nenhuma sugestão aqui.</p>}
                    </div>
                )}
            </section>

            {/* POPUP: APROVAR */}
            <Popup titulo="Aprovar sugestão" aberto={aprovando !== null} aoFechar={() => setAprovando(null)}>
                {aprovando && (
                    <>
                        {artistaNaoCadastrado && (
                            <p className="alerta">
                                O artista <strong>{aprovando.artistaNome}</strong> ainda não está cadastrado.
                                Cadastre-o na página <Link to="/artistas">Artistas</Link> antes de aprovar, ou escolha outro artista.
                            </p>
                        )}
                        {aprovando.observacao && <p className="alerta">Comentário de {aprovando.usuarioNome}: “{aprovando.observacao}”</p>}

                        <FormularioMusica
                            key={aprovando.id}
                            iniciais={valoresIniciais(aprovando)}
                            artistas={artistas}
                            albuns={albuns}
                            generos={generos}
                            textoBotao="Aprovar e cadastrar"
                            aoSalvar={aprovar}
                            aoCancelar={() => setAprovando(null)}
                            extras={
                                <div className="campo-formulario">
                                    <label htmlFor="resposta">Mensagem para quem sugeriu (opcional)</label>
                                    <input id="resposta" type="text" maxLength={300} placeholder="Obrigado pela sugestão!"
                                        value={respostaAprovacao} onChange={(e) => setRespostaAprovacao(e.target.value)} />
                                </div>
                            }
                        />
                    </>
                )}
            </Popup>

            {/* POPUP: RECUSAR */}
            <Popup titulo="Recusar sugestão" aberto={recusando !== null} aoFechar={() => setRecusando(null)}>
                {recusando && (
                    <form className="formulario" onSubmit={recusar} noValidate>
                        <p className="texto-suave"><strong>{recusando.titulo}</strong> — {recusando.artistaNome} (de {recusando.usuarioNome})</p>

                        <div className="campo-formulario">
                            <label htmlFor="motivo">Motivo da recusa *</label>
                            <textarea id="motivo" maxLength={300} rows={3}
                                placeholder="Ex.: essa música já está no catálogo"
                                value={motivo} onChange={(e) => setMotivo(e.target.value)} />
                        </div>

                        {erroRecusa && <p className="alerta erro">{erroRecusa}</p>}

                        <div className="botoes-formulario">
                            <button type="button" className="botao-escuro" onClick={() => setRecusando(null)}>Cancelar</button>
                            <button type="submit" className="botao-rosa">Recusar sugestão</button>
                        </div>
                    </form>
                )}
            </Popup>
        </LayoutPagina>
    );
}

export default Sugestoes;
