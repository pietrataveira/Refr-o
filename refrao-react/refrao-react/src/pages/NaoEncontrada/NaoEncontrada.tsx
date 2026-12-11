import { Link } from "react-router-dom";
import "./NaoEncontrada.css";

function NaoEncontrada() {
    return (
        <main className="pagina-404">
            <div className="disco-404" aria-hidden="true">
                <span>404</span>
            </div>

            <h1>Essa faixa não existe!</h1>

            <p>Parece que essa página saiu do ritmo. Mas calma, ainda tem muita música para você descobrir!</p>

            <Link to="/home" className="botao-rosa">
                <i className="fa-solid fa-music"></i>
                Voltar ao início
            </Link>
        </main>
    );
}

export default NaoEncontrada;
