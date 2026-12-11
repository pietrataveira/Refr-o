import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import "./Artistas.css";

import LayoutPagina from "../../components/LayoutPagina";
import type { ArtistaResumo } from "../../types/artista";
import { cadastrarArtista, editarArtista, excluirArtista, listarArtistas } from "../../api/artistas";
import { ehAdministrador } from "../../services/sessaoService";
import { ARTISTA_PADRAO, mensagemErro, urlImagem } from "../../utils/formatacao";

function Artistas() {

    const ehAdmin = ehAdministrador();

    const [artistas, setArtistas] = useState<ArtistaResumo[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [busca, setBusca] = useState("");

    // Campos do formulário (administrador)
    const [nome, setNome] = useState("");
    const [nacionalidade, setNacionalidade] = useState("");
    const [imagemUrl, setImagemUrl] = useState("");
    const [biografia, setBiografia] = useState("");
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    async function carregarArtistas() {
        setCarregando(true);
        try {
            setArtistas(await listarArtistas());
        } catch (falha) {
            console.error("Erro ao carregar artistas:", falha);
            alert(mensagemErro(falha, "Não foi possível carregar os artistas."));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarArtistas();
    }, []);

    const artistasFiltrados = artistas.filter((artista) =>
        artista.nome.toLowerCase().includes(busca.toLowerCase())
    );

    function limparFormulario() {
        setNome("");
        setNacionalidade("");
        setImagemUrl("");
        setBiografia("");
        setIdEdicao(null);
        setErro("");
    }

    function selecionarArtista(artista: ArtistaResumo) {
        setIdEdicao(artista.id);
        setNome(artista.nome);
        setNacionalidade(artista.nacionalidade);
        setImagemUrl(artista.imagemUrl ?? "");
        setBiografia(artista.biografia ?? "");
        setErro("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function salvarArtista(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");

        if (!nome.trim()) return setErro("Informe o nome do artista.");
        if (!nacionalidade.trim()) return setErro("Informe a nacionalidade.");

        const dados = {
            nome: nome.trim(),
            nacionalidade: nacionalidade.trim(),
            imagemUrl: imagemUrl.trim() || null,
            biografia: biografia.trim() || null
        };

        setSalvando(true);
        try {
            if (idEdicao === null) {
                await cadastrarArtista(dados);
                alert("Artista cadastrado com sucesso!");
            } else {
                await editarArtista(idEdicao, dados);
                alert("Artista atualizado com sucesso!");
            }
            limparFormulario();
            await carregarArtistas();
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível salvar o artista."));
        } finally {
            setSalvando(false);
        }
    }

    async function removerArtista(artista: ArtistaResumo) {
        if (!window.confirm(`Deseja realmente excluir ${artista.nome}?`)) return;

        try {
            await excluirArtista(artista.id);
            if (idEdicao === artista.id) limparFormulario();
            await carregarArtistas();
            alert("Artista excluído com sucesso!");
        } catch (falha) {
            // 409: o artista ainda tem álbuns ou músicas
            alert(mensagemErro(falha, "Não foi possível excluir o artista."));
        }
    }

    return (
        <LayoutPagina titulo="Artistas" subtitulo="Quem faz o pop acontecer.">

            {ehAdmin && (
                <section className="secao caixa">
                    <h2>{idEdicao === null ? "Cadastrar artista" : "Editar artista"}</h2>

                    <form className="formulario" onSubmit={salvarArtista} noValidate>
                        <div className="grade-formulario">
                            <div className="campo-formulario">
                                <label htmlFor="nome">Nome *</label>
                                <input id="nome" type="text" maxLength={100} placeholder="Nome do artista"
                                    value={nome} onChange={(e) => setNome(e.target.value)} />
                            </div>

                            <div className="campo-formulario">
                                <label htmlFor="nacionalidade">Nacionalidade *</label>
                                <input id="nacionalidade" type="text" maxLength={60} placeholder="Ex.: Britânica"
                                    value={nacionalidade} onChange={(e) => setNacionalidade(e.target.value)} />
                            </div>

                            <div className="campo-formulario inteiro">
                                <label htmlFor="imagem">Imagem (URL ou caminho em public/img)</label>
                                <input id="imagem" type="text" maxLength={500} placeholder="https://... ou img/artistas/..."
                                    value={imagemUrl} onChange={(e) => setImagemUrl(e.target.value)} />
                            </div>

                            <div className="campo-formulario inteiro">
                                <label htmlFor="biografia">Biografia</label>
                                <textarea id="biografia" maxLength={2000} rows={3}
                                    value={biografia} onChange={(e) => setBiografia(e.target.value)} />
                            </div>
                        </div>

                        {erro && <p className="alerta erro">{erro}</p>}

                        <div className="botoes-formulario">
                            <button type="button" className="botao-escuro" onClick={limparFormulario}>Limpar</button>
                            <button type="submit" className="botao-rosa" disabled={salvando}>
                                <i className="fa-solid fa-floppy-disk"></i>
                                {salvando ? "Salvando..." : "Salvar artista"}
                            </button>
                        </div>
                    </form>
                </section>
            )}

            <section className="secao">
                <div className="pesquisa-simples">
                    <i className="fa-solid fa-magnifying-glass"></i>
                    <input type="search" placeholder="Buscar artista" value={busca} onChange={(e) => setBusca(e.target.value)} />
                </div>

                {carregando && <p className="mensagem">Carregando artistas...</p>}
                {!carregando && artistasFiltrados.length === 0 && <p className="mensagem">Nenhum artista encontrado.</p>}

                <div className="grade-artistas">
                    {artistasFiltrados.map((artista) => (
                        <div className="item-catalogo" key={artista.id}>
                            <Link to={`/artistas/${artista.id}`} className="card-artista">
                                <img src={urlImagem(artista.imagemUrl, ARTISTA_PADRAO)} alt={artista.nome}
                                    onError={(e) => { e.currentTarget.src = ARTISTA_PADRAO; }} />
                                <h3>{artista.nome}</h3>
                                <span className="etiqueta rosa">{artista.nacionalidade}</span>
                                <p>{artista.totalAlbuns} álbuns • {artista.totalMusicas} músicas</p>
                            </Link>

                            {ehAdmin && (
                                <div className="acoes-card">
                                    <button type="button" className="botao-acao" title="Editar" onClick={() => selecionarArtista(artista)}>
                                        <i className="fa-regular fa-pen-to-square"></i>
                                    </button>
                                    <button type="button" className="botao-acao perigo" title="Excluir" onClick={() => removerArtista(artista)}>
                                        <i className="fa-regular fa-trash-can"></i>
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </section>
        </LayoutPagina>
    );
}

export default Artistas;
