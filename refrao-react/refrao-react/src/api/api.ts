import axios from "axios";
import { encerrarSessao, obterToken } from "../services/sessaoService";

export const api = axios.create({
    // endereço da API do Refrão! (perfil "http" do launchSettings.json)
    // se rodar a API pelo perfil "https", troque para "https://localhost:7190/api/"
    baseURL: "http://localhost:5190/api/"
});

// interceptors -> intercepta as requisições antes de enviá-las para a API para configurar a autenticação
api.interceptors.request.use((config) => {

    const token = obterToken();

    // se existir um token, adiciona ao cabeçalho da requisição
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Se a API responder 401 para alguém logado (token vencido ou conta desativada),
// encerra a sessão e volta para o login
api.interceptors.response.use(
    (resposta) => resposta,
    (erro) => {
        if (erro.response?.status === 401 && obterToken()) {
            encerrarSessao();
            window.location.href = "/";
        }
        return Promise.reject(erro);
    }
);
