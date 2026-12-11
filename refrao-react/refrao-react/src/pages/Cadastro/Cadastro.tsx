import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/logo-refrao.svg";
import "../Login/Login.css";
import { registrar } from "../../api/autenticacao";
import { mensagemErro } from "../../utils/formatacao";

// Cadastro público: sempre cria um usuário comum (não existe opção de administrador)
function Cadastro() {

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [confirmacao, setConfirmacao] = useState("");

    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    const navigate = useNavigate();

    // Validação dos campos antes de enviar para a API
    function validar() {
        if (!nome.trim()) return "Informe o nome.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Digite um e-mail válido.";
        if (senha.length < 8) return "A senha deve ter pelo menos 8 caracteres.";
        if (senha !== confirmacao) return "As senhas não conferem.";
        return "";
    }

    async function cadastrar(evento: FormEvent<HTMLFormElement>) {
        evento.preventDefault();

        const problema = validar();
        setErro(problema);
        if (problema) return;

        setSalvando(true);

        try {
            await registrar(nome.trim(), email.trim(), senha, confirmacao);
            navigate("/?cadastro=ok", { replace: true });
        } catch (falha) {
            console.error("Erro ao cadastrar:", falha);
            setErro(mensagemErro(falha, "Não foi possível criar a conta."));
        } finally {
            setSalvando(false);
        }
    }

    return (
        <main className="area-login">
            <section className="conteudo-login">

                <div className="marca">
                    <img src={logo} alt="" />
                    <span>Refrão<em>!</em></span>
                </div>

                <p className="descricao">Crie sua conta grátis e comece a explorar.</p>

                <form onSubmit={cadastrar} noValidate>
                    <div className="campo">
                        <i className="fa-solid fa-user"></i>
                        <input type="text" placeholder="Nome" maxLength={100} autoComplete="name"
                            value={nome} onChange={(e) => setNome(e.target.value)} />
                    </div>

                    <div className="campo">
                        <i className="fa-solid fa-envelope"></i>
                        <input type="email" placeholder="exemplo@email.com" maxLength={150} autoComplete="email"
                            value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>

                    <div className="campo">
                        <i className="fa-solid fa-lock"></i>
                        <input type="password" placeholder="Senha (mínimo 8 caracteres)" autoComplete="new-password"
                            value={senha} onChange={(e) => setSenha(e.target.value)} />
                    </div>

                    <div className="campo">
                        <i className="fa-solid fa-lock"></i>
                        <input type="password" placeholder="Confirme a senha" autoComplete="new-password"
                            value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} />
                    </div>

                    {erro && <p className="erro-login">{erro}</p>}

                    <button type="submit" className="botao-entrar" disabled={salvando}>
                        {salvando ? "Criando conta..." : "Criar conta"}
                    </button>
                </form>

                <p className="mensagem-cadastro">Já tem uma conta? <Link to="/">Entrar</Link></p>
            </section>
        </main>
    );
}

export default Cadastro;
