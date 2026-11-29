// Tabelas do Simples Nacional (LC 123/2006, Anexos I a V, na redação da LC 155/2016, vigentes desde 2018).
// Alíquota efetiva = (RBT12 × alíquota nominal − parcela a deduzir) ÷ RBT12.
// RBT12 = receita bruta dos 12 meses anteriores ao período de apuração.
// Empresa com menos de 12 meses: usa-se a média dos meses de atividade × 12 (RBT12 proporcionalizada).
// Fator r = folha de salários dos 12 meses anteriores (pró-labore, salários, FGTS e INSS patronal) ÷ RBT12.
//   Atividades sujeitas ao Fator r: r ≥ 28% → Anexo III; r < 28% → Anexo V.
// Porte: ME até R$ 360.000,00 de receita no ano; EPP acima disso até R$ 4.800.000,00.
// Acima de R$ 3.600.000,00 (sublimite) o ISS/ICMS deixa de ser pago no DAS: a calculadora avisa.

export const FAIXAS = [180000, 360000, 720000, 1800000, 3600000, 4800000];
export const ANEXOS = {
  I:   { nome: "Anexo I (comércio)",   tab: [[0.04, 0], [0.073, 5940], [0.095, 13860], [0.107, 22500], [0.143, 87300], [0.19, 378000]] },
  II:  { nome: "Anexo II (indústria)", tab: [[0.045, 0], [0.078, 5940], [0.10, 13860], [0.112, 22500], [0.147, 85500], [0.30, 720000]] },
  III: { nome: "Anexo III (serviços)", tab: [[0.06, 0], [0.112, 9360], [0.135, 17640], [0.16, 35640], [0.21, 125640], [0.33, 648000]] },
  IV:  { nome: "Anexo IV (serviços com INSS patronal à parte)", tab: [[0.045, 0], [0.09, 8100], [0.102, 12420], [0.14, 39780], [0.22, 183780], [0.33, 828000]] },
  V:   { nome: "Anexo V (serviços)",   tab: [[0.155, 0], [0.18, 4500], [0.195, 9900], [0.205, 17100], [0.23, 62100], [0.305, 540000]] }
};
export const FATOR_R_MIN = 0.28;
export const INSS_PRO_LABORE = 0.11; // contribuinte individual (sócio), descontado do pró-labore

export function faixaDe(rbt12) {
  const v = Number(rbt12) || 0;
  for (let i = 0; i < FAIXAS.length; i++) if (v <= FAIXAS[i]) return i; // 0 a 5
  return -1; // acima do limite do Simples
}
export function aliquotaEfetiva(rbt12, anexo) {
  const t = ANEXOS[anexo]; const f = faixaDe(rbt12);
  if (!t || f < 0) return null;
  const v = Math.max(Number(rbt12) || 0, 0.01);
  const [nominal, deduzir] = t.tab[f];
  // na 1ª faixa a efetiva é a própria nominal
  const efetiva = f === 0 ? nominal : (v * nominal - deduzir) / v;
  return { faixa: f + 1, nominal, deduzir, efetiva };
}
export function porte(receitaAno) { const v = Number(receitaAno) || 0; return v <= 360000 ? "ME (microempresa)" : v <= 4800000 ? "EPP (empresa de pequeno porte)" : "acima do limite do Simples"; }
export const rotuloFaixa = (f) => ["até R$ 180 mil", "de R$ 180 mil a R$ 360 mil", "de R$ 360 mil a R$ 720 mil", "de R$ 720 mil a R$ 1,8 milhão", "de R$ 1,8 milhão a R$ 3,6 milhões", "de R$ 3,6 milhões a R$ 4,8 milhões"][f - 1] || "acima de R$ 4,8 milhões";
