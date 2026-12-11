import { useEffect, useState, type FormEvent } from "react";
import "./Perfil.css";

import LayoutPagina from "../../components/LayoutPagina";
import type { usuario } from "../../types/usuario";
import { buscarPerfil } from "../../api/autenticacao";
import { editarUsuario } from "../../api/usuarios";
import { atualizarUsuarioSessao } from "../../services/sessaoService";
import { formatarDataLonga, mensagemErro } from "../../utils/formatacao";

function Perfil() {

    const [perfil, setPerfil] = useState<usuario | null>(null);
    const [carregando, setCarregando] = useState(true);

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senhaAtual, setSenhaAtual] = useState("");
    const [novaSenha, setNovaSenha] = useState("");
    const [confirmacao, setConfirmacao] = useState("");

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [salvando, setSalvando] = useState(false);

    // Carrega os dados do usuário logado (GET /api/Auth/perfil)
    async function carregarPerfil() {
        try {
            const dados = await buscarPerfil();
            setPerfil(dados);
            setNome(dados.nome);
            setEmail(dados.email);
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível carregar o perfil."));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarPerfil();
    }, []);

    // Restaura os dados salvos na API
    function limparFormulario() {
        if (!perfil) return;
        setNome(perfil.nome);
        setEmail(perfil.email);
        setSenhaAtual("");
        setNovaSenha("");
        setConfirmacao("");
        setErro("");
        setSucesso("");
    }

    async function salvarPerfil(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();
        if (!perfil || salvando) return;

        setErro("");
        setSucesso("");

        if (!nome.trim()) return setErro("Informe o nome.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setErro("Digite um e-mail válido.");
        if (novaSenha) {
            if (!senhaAtual) return setErro("Para trocar a senha, informe a senha atual.");
            if (novaSenha.length < 8) return setErro("A nova senha deve ter pelo menos 8 caracteres.");
            if (novaSenha !== confirmacao) return setErro("As senhas não conferem.");
        }

        setSalvando(true);
        try {
            await editarUsuario(perfil.id, {
                nome: nome.trim(),
                email: email.trim(),
                senhaAtual: senhaAtual || null,
                novaSenha: novaSenha || null
            });

            const atualizado = await buscarPerfil();
            setPerfil(atualizado);
            setSenhaAtual("");
            setNovaSenha("");
            setConfirmacao("");

            // Atualiza o nome no menu do usuário
            atualizarUsuarioSessao({ nome: atualizado.nome, email: atualizado.email });

            setSucesso("Perfil atualizado com sucesso!");
        } catch (falha) {
            setErro(mensagemErro(falha, "Não foi possível atualizar o perfil."));
        } finally {
            setSalvando(false);
        }
    }

    return (
        <LayoutPagina titulo="Meu Perfil" subtitulo="Veja e edite suas informações pessoais.">

            {carregando && <p className="mensagem">Carregando perfil...</p>}

            {perfil && (
                <section className="conteudo-perfil">

                    <aside className="caixa cartao-perfil">
                        <span className="avatar grande">{perfil.nome.trim().charAt(0).toUpperCase()}</span>
                        <h2>{perfil.nome}</h2>
                        <span className={`etiqueta ${perfil.perfil === "Administrador" ? "rosa" : ""}`}>
                            {perfil.perfil === "Administrador" ? "Administrador" : "Usuário comum"}
                        </span>

                        <dl>
                            <dt>E-mail</dt><dd>{perfil.email}</dd>
                            <dt>Membro desde</dt><dd>{formatarDataLonga(perfil.dataCadastro)}</dd>
                            <dt>Situação</dt><dd>{perfil.ativo ? "Conta ativa" : "Conta desativada"}</dd>
                        </dl>
                    </aside>

                    <section className="caixa">
                        <h2>Dados pessoais</h2>

                        <form className="formulario" onSubmit={salvarPerfil} noValidate>
                            <div className="grade-formulario">
                                <div className="campo-formulario">
                                    <label htmlFor="nome">Nome</label>
                                    <input id="nome" type="text" maxLength={100} value={nome} onChange={(e) => setNome(e.target.value)} />
                                </div>

                                <div className="campo-formulario">
                                    <label htmlFor="email">E-mail</label>
                                    <input id="email" type="email" maxLength={150} value={email} onChange={(e) => setEmail(e.target.value)} />
                                </div>
                            </div>

                            <h3 className="subtitulo-form">Alterar senha <small>(opcional)</small></h3>

                            <div className="grade-formulario">
                                <div className="campo-formulario inteiro">
                                    <label htmlFor="senha-atual">Senha atual</label>
                                    <input id="senha-atual" type="password" autoComplete="current-password"
                                        value={senhaAtual} onChange={(e) => setSenhaAtual(e.target.value)} />
                                </div>

                                <div className="campo-formulario">
                                    <label htmlFor="nova-senha">Nova senha</label>
                                    <input id="nova-senha" type="password" autoComplete="new-password" placeholder="Mínimo de 8 caracteres"
                                        value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} />
                                </div>

                                <div className="campo-formulario">
                                    <label htmlFor="confirmacao">Confirmar nova senha</label>
                                    <input id="confirmacao" type="password" autoComplete="new-password"
                                        value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} />
                                </div>
                            </div>

                            {erro && <p className="alerta erro">{erro}</p>}
                            {sucesso && <p className="alerta sucesso">{sucesso}</p>}

                            <div className="botoes-formulario">
                                <button type="button" className="botao-escuro" onClick={limparFormulario}>Limpar</button>
                                <button type="submit" className="botao-rosa" disabled={salvando}>
                                    <i className="fa-solid fa-floppy-disk"></i>
                                    {salvando ? "Salvando..." : "Salvar informações"}
                                </button>
                            </div>
                        </form>
                    </section>
                </section>
            )}

            {!carregando && !perfil && erro && <p className="mensagem erro">{erro}</p>}
        </LayoutPagina>
    );
}

export default Perfil;
