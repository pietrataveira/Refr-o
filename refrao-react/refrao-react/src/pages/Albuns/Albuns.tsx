import { useEffect, useState, type FormEvent } from "react";
import "./Albuns.css";

import LayoutPagina from "../../components/LayoutPagina";
import BlocoAlbum from "../../components/BlocoAlbum";
import type { Album } from "../../types/album";
import type { ArtistaResumo } from "../../types/artista";
import { cadastrarAlbum, editarAlbum, excluirAlbum, listarAlbuns } from "../../api/albuns";
import { listarArtistas } from "../../api/artistas";
import { ehAdministrador } from "../../services/sessaoService";
import { mensagemErro } from "../../utils/formatacao";

function Albuns() {

    const ehAdmin = ehAdministrador();

    const [albuns, setAlbuns] = useState<Album[]>([]);
    const [artistas, setArtistas] = useState<ArtistaResumo[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [filtroArtista, setFiltroArtista] = useState("");

    // Campos do formulário (administrador)
    const [nome, setNome] = useState("");
    const [artistaId, setArtistaId] = useState("");
    const [dataLancamento, setDataLancamento] = useState("");
    const [capaUrl, setCapaUrl] = useState("");
    const [descricao, setDescricao] = useState("");
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    async function carregarAlbuns() {
        setCarregando(true);
        try {
            setAlbuns(await listarAlbuns());
        } catch (falha) {
            console.error("Erro ao carregar álbuns:", falha);
            alert(mensagemErro(falha, "Não foi possível carregar os álbuns."));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarAlbuns();
        listarArtistas().then(setArtistas).catch((falha) => console.error("Erro ao carregar artistas:", falha));
    }, []);

    const albunsFiltrados = albuns.filter((album) => !filtroArtista || album.artistaId === Number(filtroArtista));

    function limparFormulario() {
        setNome("");
        setArtistaId("");
        setDataLancamento("");
        setCapaUrl("");
        setDescricao("");
        setIdEdicao(null);
        setErro("");
    }

    function selecionarAlbum(album: Album) {
        setIdEdicao(album.id);
        setNome(album.nome);
        setArtistaId(String(album.artistaId));
        setDataLancamento(album.dataLancamento.substring(0, 10));
        setCapaUrl(album.capaUrl ?? "");
        setDescricao(album.descricao ?? "");
        setErro("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function salvarAlbum(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");

        if (!nome.trim()) return setErro("Informe o nome do álbum.");
        if (!artistaId) return setErro("Escolha o artista.");
        if (!dataLancamento) return setErro("Informe a data de lançamento.");

        const dados = {
            nome: nome.trim(),
            artistaId: Number(artistaId),
            dataLancamento,
            capaUrl: capaUrl.trim() || null,
            descricao: descricao.trim() || null
        };

        setSalvando(true);
        try {
            if (idEdicao === null) {
                await cadastrarAlbum(dados);
                alert("Álbum cadastrado com sucesso!");
            } else {
                await editarAlbum(idEdicao, dados);
                alert("Álbum atualizado com sucesso!");
            }
            limparFormulario();
            await carregarAlbuns();
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível salvar o álbum."));
        } finally {
            setSalvando(false);
        }
    }

    async function removerAlbum(album: Album) {
        if (!window.confirm(`Deseja realmente excluir o álbum "${album.nome}"?`)) return;

        try {
            await excluirAlbum(album.id);
            if (idEdicao === album.id) limparFormulario();
            await carregarAlbuns();
            alert("Álbum excluído com sucesso!");
        } catch (falha) {
            // 409: o álbum ainda tem músicas
            alert(mensagemErro(falha, "Não foi possível excluir o álbum."));
        }
    }

    return (
        <LayoutPagina titulo="Álbuns" subtitulo="A discografia de cada artista, capítulo por capítulo.">

            {ehAdmin && (
                <section className="secao caixa">
                    <h2>{idEdicao === null ? "Cadastrar álbum" : "Editar álbum"}</h2>

                    <form className="formulario" onSubmit={salvarAlbum} noValidate>
                        <div className="grade-formulario">
                            <div className="campo-formulario inteiro">
                                <label htmlFor="nome">Nome *</label>
                                <input id="nome" type="text" maxLength={150} placeholder="Nome do álbum"
                                    value={nome} onChange={(e) => setNome(e.target.value)} />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="artista">Artista *</label>
                                <select id="artista" value={artistaId} onChange={(e) => setArtistaId(e.target.value)}>
                                    <option value="">Selecione...</option>
                                    {artistas.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
                                </select>
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="data">Data de lançamento *</label>
                                <input id="data" type="date" value={dataLancamento} onChange={(e) => setDataLancamento(e.target.value)} />
                            </div>

                            <div className="campo-formulario inteiro">
                                <label htmlFor="capa">Capa (URL ou caminho em public/img)</label>
                                <input id="capa" type="text" maxLength={500} placeholder="https://... ou img/capas/..."
                                    value={capaUrl} onChange={(e) => setCapaUrl(e.target.value)} />
                            </div>

                            <div className="campo-formulario inteiro">
                                <label htmlFor="descricao">Descrição</label>
                                <textarea id="descricao" maxLength={1000} rows={3}
                                    value={descricao} onChange={(e) => setDescricao(e.target.value)} />
                            </div>
                        </div>

                        {erro && <p className="alerta erro">{erro}</p>}

                        <div className="botoes-formulario">
                            <button type="button" className="botao-escuro" onClick={limparFormulario}>Limpar</button>
                            <button type="submit" className="botao-rosa" disabled={salvando}>
                                <i className="fa-solid fa-floppy-disk"></i>
                                {salvando ? "Salvando..." : "Salvar álbum"}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            <section className="secao">
                <select className="filtro-albuns" value={filtroArtista} onChange={(e) => setFiltroArtista(e.target.value)} aria-label="Filtrar por artista">
                    <option value="">Todos os artistas</option>
                    {artistas.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
                </select>

                {carregando && <p className="mensagem">Carregando álbuns...</p>}
                {!carregando && albunsFiltrados.length === 0 && <p className="mensagem">Nenhum álbum encontrado.</p>}

                <div className="lista-albuns">
                    {albunsFiltrados.map((album) => (
                        <BlocoAlbum
                            key={album.id}
                            album={album}
                            acoes={ehAdmin && (
                                <div className="acoes-linha">
                                    <button type="button" className="botao-acao" title="Editar" onClick={() => selecionarAlbum(album)}>
                                        <i className="fa-regular fa-pen-to-square"></i>
                                    </button>
                                    <button type="button" className="botao-acao perigo" title="Excluir" onClick={() => removerAlbum(album)}>
                                        <i className="fa-regular fa-trash-can"></i>
                                    </button>
                                </div>
                            )}
                        />
                    ))}
                </div>
            </section>
        </LayoutPagina>
    );
}

export default Albuns;
