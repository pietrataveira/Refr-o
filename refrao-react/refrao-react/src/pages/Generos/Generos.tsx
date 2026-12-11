import { useEffect, useState, type FormEvent } from "react";
import LayoutPagina from "../../components/LayoutPagina";
import type { Genero } from "../../types/genero";
import { cadastrarGenero, editarGenero, excluirGenero, listarGeneros } from "../../api/generos";
import { mensagemErro } from "../../utils/formatacao";

// Página exclusiva do administrador
function Generos() {

    const [generos, setGeneros] = useState<Genero[]>([]);
    const [carregando, setCarregando] = useState(true);

    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    async function carregarGeneros() {
        setCarregando(true);
        try {
            setGeneros(await listarGeneros());
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível carregar os gêneros."));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarGeneros();
    }, []);

    function limparFormulario() {
        setNome("");
        setDescricao("");
        setIdEdicao(null);
        setErro("");
    }

    function selecionarGenero(genero: Genero) {
        setIdEdicao(genero.id);
        setNome(genero.nome);
        setDescricao(genero.descricao ?? "");
        setErro("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function salvarGenero(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");

        if (!nome.trim()) return setErro("Informe o nome do gênero.");

        setSalvando(true);
        try {
            if (idEdicao === null) {
                await cadastrarGenero(nome.trim(), descricao.trim() || null);
                alert("Gênero cadastrado com sucesso!");
            } else {
                await editarGenero(idEdicao, nome.trim(), descricao.trim() || null);
                alert("Gênero atualizado com sucesso!");
            }
            limparFormulario();
            await carregarGeneros();
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível salvar o gênero."));
        } finally {
            setSalvando(false);
        }
    }

    async function removerGenero(genero: Genero) {
        if (!window.confirm(`Deseja realmente excluir o gênero "${genero.nome}"?`)) return;

        try {
            await excluirGenero(genero.id);
            if (idEdicao === genero.id) limparFormulario();
            await carregarGeneros();
            alert("Gênero excluído com sucesso!");
        } catch (falha) {
            // 409: existem músicas com esse gênero
            alert(mensagemErro(falha, "Não foi possível excluir o gênero."));
        }
    }

    return (
        <LayoutPagina titulo="Gêneros" subtitulo="Cadastre, edite ou remova os gêneros musicais.">

            <section className="secao caixa">
                <h2>{idEdicao === null ? "Cadastrar gênero" : "Editar gênero"}</h2>

                <form className="formulario" onSubmit={salvarGenero} noValidate>
                    <div className="grade-formulario">
                        <div className="campo-formulario">
                            <label htmlFor="nome">Nome *</label>
                            <input id="nome" type="text" maxLength={50} placeholder="Ex.: Synth-pop"
                                value={nome} onChange={(e) => setNome(e.target.value)} />
                        </div>

                        <div className="campo-formulario">
                            <label htmlFor="descricao">Descrição</label>
                            <input id="descricao" type="text" maxLength={500} placeholder="Uma frase sobre o gênero"
                                value={descricao} onChange={(e) => setDescricao(e.target.value)} />
                        </div>
                    </div>

                    {erro && <p className="alerta erro">{erro}</p>}

                    <div className="botoes-formulario">
                        <button type="button" className="botao-escuro" onClick={limparFormulario}>Limpar</button>
                        <button type="submit" className="botao-rosa" disabled={salvando}>
                            <i className="fa-solid fa-floppy-disk"></i>
                            {salvando ? "Salvando..." : "Salvar gênero"}
                        </button>
                    </div>
                </form>
            </section>

            <section className="secao caixa">
                <h2>Gêneros cadastrados</h2>

                {carregando ? <p className="mensagem">Carregando gêneros...</p> : (
                    <div className="tabela">
                        <table>
                            <thead>
                                <tr><th>Nome</th><th>Descrição</th><th>Ações</th></tr>
                            </thead>
                            <tbody>
                                {generos.map((genero) => (
                                    <tr key={genero.id}>
                                        <td><strong>{genero.nome}</strong></td>
                                        <td className="texto-suave">{genero.descricao}</td>
                                        <td className="acoes">
                                            <button type="button" className="botao-acao" title="Editar" onClick={() => selecionarGenero(genero)}>
                                                <i className="fa-regular fa-pen-to-square"></i>
                                            </button>
                                            <button type="button" className="botao-acao perigo" title="Excluir" onClick={() => removerGenero(genero)}>
                                                <i className="fa-regular fa-trash-can"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {generos.length === 0 && <p className="mensagem">Nenhum gênero cadastrado.</p>}
                    </div>
                )}
            </section>
        </LayoutPagina>
    );
}

export default Generos;
