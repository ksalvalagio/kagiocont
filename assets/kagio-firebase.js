// Conexão do site com o Firebase da KAGIO CONTABILIDADE (projeto próprio, separado da mentoria).
// Esta configuração é pública por natureza: só identifica o projeto.
// Quem protege os dados são as regras do Firestore (arquivo firestore.rules, colado no console).
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { initializeFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// Projeto kagio-contabilidade (conta contato@kagiocont.com.br).
const firebaseConfig = {
  apiKey: "AIzaSyBwqbgvKPLqz7apgiv0J0L-o6yx_omN7Zk",
  authDomain: "kagio-contabilidade.firebaseapp.com",
  projectId: "kagio-contabilidade",
  storageBucket: "kagio-contabilidade.firebasestorage.app",
  messagingSenderId: "673670354988",
  appId: "1:673670354988:web:94b3906965ef4bf6c9d989"
};

export const CONFIGURADO = !!firebaseConfig.apiKey;
export const app = CONFIGURADO ? initializeApp(firebaseConfig) : null;
export const auth = CONFIGURADO ? getAuth(app) : null;
// ignoreUndefinedProperties: campos vazios (undefined) são ignorados em vez de dar erro.
export const db = CONFIGURADO ? initializeFirestore(app, { ignoreUndefinedProperties: true }) : null;

// Endereço do Apps Script "ponte" da contabilidade (Drive, envio de arquivos, e-mail de acesso).
// Fica vazio até a Kariny implantar o script.
export const PONTE_URL = "https://script.google.com/macros/s/AKfycbwim7AH49eRjvAZwNkx7NyyXeocV3IgS6ziT2ZJbnCtg5U2-e10tWDnFgCitj_sx68U/exec";

// Quem é dona do escritório (vê e mexe em tudo). Precisa bater com a lista em firestore.rules.
export const DONAS = ["contato@kagiocont.com.br"];
export const ehDona = (u) => !!u && u.emailVerified && DONAS.includes(String(u.email || "").toLowerCase());

// Chamada ao Apps Script (texto simples, para não precisar de CORS especial).
export async function ponte(server, tool, input = {}, token = "") {
  if (!PONTE_URL) throw { code: "sem_ponte", message: "A ponte com o Google Drive ainda não foi implantada." };
  let r;
  try {
    r = await fetch(PONTE_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ token, server, tool, input }) });
  } catch (e) { throw { code: "rede", message: "Não consegui falar com o Google agora." }; }
  const j = await r.json().catch(() => null);
  if (!j) throw { code: "resposta", message: "Resposta inválida da ponte." };
  if (!j.ok) throw { code: j.code || "erro", message: j.message || "Erro na ponte." };
  return j.payload;
}
