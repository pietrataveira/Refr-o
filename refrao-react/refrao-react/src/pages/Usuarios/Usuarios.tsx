import { useEffect, useState, type FormEvent } from "react";
import LayoutPagina from "../../components/LayoutPagina";
import type { usuario } from "../../types/usuario";
import { cadastrarUsuario, desativarUsuario, editarUsuario, listarUsuarios } from "../../api/usuarios";
import { obterUsuario } from "../../services/sessaoService";
import { formatarData, mensagemErro } from "../../utils/formatacao";

// Página exclusiva do administrador
function Usuarios() {

    const usuarioLogado = obterUsuario();

    const [usuarios, setUsuarios] = useState<usuario[]>([]);
    const [carregando, setCarregando] = useState(true);

    // Filtros da tabela
    const [busca, setBusca] = useState("");
    const [filtroPerfil, setFiltroPerfil] = useState("");
    const [filtroStatus, setFiltroStatus] = useState("");

    // Campos do formulário
    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [perfil, setPerfil] = useState<usuario["perfil"]>("Usuario");
    const [senha, setSenha] = useState("");
    const [ativo, setAtivo] = useState(true);
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    const editandoASiMesmo = idEdicao !== null && idEdicao === usuarioLogado?.id;

    async function carregarUsuarios() {
        setCarregando(true);
        try {
            setUsuarios(await listarUsuarios());
        } catch (falha) {
            console.error("Erro ao carregar usuários:", falha);
            alert(mensagemErro(falha, "Não foi possível carregar os usuários."));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarUsuarios();
    }, []);

    // Filtra pela pesquisa (nome ou e-mail), pelo perfil e pela situação
    const usuariosFiltrados = usuarios.filter((u) => {
        const correspondeBusca =
            u.nome.toLowerCase().includes(busca.toLowerCase()) ||
            u.email.toLowerCase().includes(busca.toLowerCase());
        const correspondePerfil = filtroPerfil === "" || u.perfil === filtroPerfil;
        const correspondeStatus = filtroStatus === "" || String(u.ativo) === filtroStatus;
        return correspondeBusca && correspondePerfil && correspondeStatus;
    });

    function limparFormulario() {
        setNome("");
        setEmail("");
        setPerfil("Usuario");
        setSenha("");
        setAtivo(true);
        setIdEdicao(null);
        setErro("");
    }

    function selecionarUsuario(u: usuario) {
        setIdEdicao(u.id);
        setNome(u.nome);
        setEmail(u.email);
        setPerfil(u.perfil);
        setSenha("");
        setAtivo(u.ativo);
        setErro("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function salvarUsuario(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        setErro("");

        if (!nome.trim()) return setErro("Informe o nome.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setErro("Digite um e-mail válido.");
        if (idEdicao === null && senha.length < 8) return setErro("A senha deve ter pelo menos 8 caracteres.");
        if (idEdicao !== null && senha && senha.length < 8) return setErro("A nova senha deve ter pelo menos 8 caracteres.");
        if (editandoASiMesmo && senha) return setErro("Para trocar a sua própria senha, use a página Meu Perfil.");

        setSalvando(true);
        try {
            if (idEdicao === null) {
                await cadastrarUsuario({ nome: nome.trim(), email: email.trim(), senha, perfil });
                alert("Usuário cadastrado com sucesso!");
            } else {
                await editarUsuario(idEdicao, {
                    nome: nome.trim(),
                    email: email.trim(),
                    novaSenha: senha || null,
                    perfil,
                    ativo
                });
                alert("Usuário atualizado com sucesso!");
            }
            limparFormulario();
            await carregarUsuarios();
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível salvar o usuário."));
        } finally {
            setSalvando(false);
        }
    }

    // Na API do Refrão! excluir = desativar (o usuário não consegue mais entrar)
    async function desativar(u: usuario) {
        if (!window.confirm(`Desativar a conta de ${u.nome}?`)) return;

        try {
            await desativarUsuario(u.id);
            if (idEdicao === u.id) limparFormulario();
            await carregarUsuarios();
            alert("Usuário desativado com sucesso!");
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível desativar o usuário."));
        }
    }

    async function reativar(u: usuario) {
        try {
            await editarUsuario(u.id, { nome: u.nome, email: u.email, perfil: u.perfil, ativo: true });
            await carregarUsuarios();
            alert("Usuário reativado com sucesso!");
        } catch (falha) {
            alert(mensagemErro(falha, "Não foi possível reativar o usuário."));
        }
    }

    return (
        <LayoutPagina titulo="Usuários" subtitulo="Cadastre, edite ou desative usuários do sistema.">

            {/* FORMULÁRIO DE USUÁRIOS */}
            <section className="secao caixa">
                <h2>{idEdicao === null ? "Cadastrar usuário" : "Editar usuário"}</h2>

                <form className="formulario" onSubmit={salvarUsuario} noValidate>
                    <div className="grade-formulario">
                        <div className="campo-formulario">
                            <label htmlFor="nome">Nome *</label>
                            <input id="nome" type="text" maxLength={100} placeholder="Digite o nome completo"
                                value={nome} onChange={(e) => setNome(e.target.value)} />
                        </div>

                        <div className="campo-formulario">
                            <label htmlFor="email">E-mail *</label>
                            <input id="email" type="email" maxLength={150} placeholder="Digite o e-mail"
                                value={email} onChange={(e) => setEmail(e.target.value)} />
                        </div>

                        <div className="campo-formulario">
                            <label htmlFor="senha">{idEdicao === null ? "Senha *" : "Nova senha"}</label>
                            <input id="senha" type="password" autoComplete="new-password"
                                placeholder={idEdicao === null ? "Mínimo de 8 caracteres" : "Deixe em branco para manter a senha"}
                                value={senha} onChange={(e) => setSenha(e.target.value)} />
                        </div>

                        <div className="campo-formulario">
                            <label htmlFor="perfil">Perfil</label>
                            <select id="perfil" value={perfil} disabled={editandoASiMesmo}
                                onChange={(e) => setPerfil(e.target.value as usuario["perfil"])}>
                                <option value="Usuario">Usuário comum</option>
                                <option value="Administrador">Administrador</option>
                            </select>
                        </div>

                        {idEdicao !== null && (
                            <div className="campo-formulario">
                                <label htmlFor="status">Situação</label>
                                <select id="status" value={String(ativo)} disabled={editandoASiMesmo}
                                    onChange={(e) => setAtivo(e.target.value === "true")}>
                                    <option value="true">Ativo</option>
                                    <option value="false">Desativado</option>
                                </select>
                            </div>
                        )}
                    </div>

                    {editandoASiMesmo && <p className="alerta">Você está editando a sua própria conta: perfil e situação não podem ser alterados aqui.</p>}
                    {erro && <p className="alerta erro">{erro}</p>}

                    <div className="botoes-formulario">
                        <button type="button" className="botao-escuro" onClick={limparFormulario}>Limpar</button>
                        <button type="submit" className="botao-rosa" disabled={salvando}>
                            <i className="fa-solid fa-floppy-disk"></i>
                            {salvando ? "Salvando..." : "Salvar usuário"}
                        </button>
                    </div>
                </form>
            </section>

            {/* USUÁRIOS CADASTRADOS */}
            <section className="secao caixa">
                <h2>Usuários cadastrados</h2>

                <div className="filtros-tabela">
                    <div className="pesquisa-simples">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input type="search" placeholder="Buscar por nome ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} />
                    </div>

                    <select value={filtroPerfil} onChange={(e) => setFiltroPerfil(e.target.value)} aria-label="Filtrar por perfil">
                        <option value="">Todos os perfis</option>
                        <option value="Administrador">Administrador</option>
                        <option value="Usuario">Usuário comum</option>
                    </select>

                    <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)} aria-label="Filtrar por situação">
                        <option value="">Todas as situações</option>
                        <option value="true">Ativo</option>
                        <option value="false">Desativado</option>
                    </select>
                </div>

                {carregando ? <p className="mensagem">Carregando usuários...</p> : (
                    <div className="tabela">
                        <table>
                            <thead>
                                <tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Cadastro</th><th>Situação</th><th>Ações</th></tr>
                            </thead>
                            <tbody>
                                {usuariosFiltrados.map((u) => (
                                    <tr key={u.id}>
                                        <td>{u.nome} {u.id === usuarioLogado?.id && <span className="etiqueta rosa">você</span>}</td>
                                        <td>{u.email}</td>
                                        <td>{u.perfil === "Administrador" ? "Administrador" : "Usuário"}</td>
                                        <td>{formatarData(u.dataCadastro)}</td>
                                        <td className={u.ativo ? "status-ativo" : "status-inativo"}>{u.ativo ? "Ativo" : "Desativado"}</td>
                                        <td className="acoes">
                                            <button type="button" className="botao-acao" title="Editar" onClick={() => selecionarUsuario(u)}>
                                                <i className="fa-regular fa-pen-to-square"></i>
                                            </button>
                                            {u.id !== usuarioLogado?.id && (u.ativo ? (
                                                <button type="button" className="botao-acao perigo" title="Desativar" onClick={() => desativar(u)}>
                                                    <i className="fa-solid fa-user-slash"></i>
                                                </button>
                                            ) : (
                                                <button type="button" className="botao-acao" title="Reativar" onClick={() => reativar(u)}>
                                                    <i className="fa-solid fa-user-check"></i>
                                                </button>
                                            ))}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {usuariosFiltrados.length === 0 && <p className="mensagem">Nenhum usuário encontrado.</p>}
                    </div>
                )}
            </section>
        </LayoutPagina>
    );
}

export default Usuarios;
