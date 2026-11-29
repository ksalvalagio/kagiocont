// Dias úteis bancários (feriados nacionais + dias sem expediente bancário: Carnaval, Sexta-feira Santa e Corpus Christi).
// Usado nos prazos do escritório e no vencimento padrão das guias quando não dá para ler o PDF.
// Regras de vencimento (conferidas em 11/2026; na dúvida, vale a data impressa na guia):
//  - DAS (Simples Nacional): dia 20 do mês seguinte; sem expediente bancário, PRORROGA para o próximo dia útil.
//  - DARF da DCTFWeb (INSS) e FGTS Digital: dia 20 do mês seguinte; sem expediente, ANTECIPA para o dia útil anterior.
// Feriados estaduais e municipais não entram (não mudam o vencimento das guias federais e do FGTS).

function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}
const cache = {};
function feriados(ano) {
  if (cache[ano]) return cache[ano];
  const p = pascoa(ano);
  const mais = (n) => { const d = new Date(p); d.setDate(d.getDate() + n); return d; };
  const lista = [
    new Date(ano, 0, 1), new Date(ano, 3, 21), new Date(ano, 4, 1), new Date(ano, 8, 7), new Date(ano, 9, 12),
    new Date(ano, 10, 2), new Date(ano, 10, 15), new Date(ano, 10, 20), new Date(ano, 11, 25),
    mais(-48), mais(-47), // Carnaval (segunda e terça)
    mais(-2),             // Sexta-feira Santa
    mais(60)              // Corpus Christi
  ];
  cache[ano] = new Set(lista.map(d => d.toDateString()));
  return cache[ano];
}
export function ehDiaUtil(d) {
  const w = d.getDay();
  return w !== 0 && w !== 6 && !feriados(d.getFullYear()).has(d.toDateString());
}
export function diaUtilAnterior(d) { const x = new Date(d); while (!ehDiaUtil(x)) x.setDate(x.getDate() - 1); return x; }
export function diaUtilSeguinte(d) { const x = new Date(d); while (!ehDiaUtil(x)) x.setDate(x.getDate() + 1); return x; }
// dia N de um mês, sem passar do último dia do mês
export function diaDoMes(ano, mes0, n) { return new Date(ano, mes0, Math.min(n, new Date(ano, mes0 + 1, 0).getDate())); }

// Vencimento padrão de uma guia mensal a partir da competência "MM-AAAA" e do tipo (rótulo).
export function vencimentoPadrao(comp, rotulo) {
  const [m, a] = String(comp || "").split("-").map(Number);
  if (!m || !a) return null;
  const base = new Date(a, m, 20); // dia 20 do mês seguinte
  return /DAS|Simples/i.test(rotulo || "") ? diaUtilSeguinte(base) : diaUtilAnterior(base);
}
