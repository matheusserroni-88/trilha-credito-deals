/* Utilitários compartilhados: DOM, texto seguro, datas locais e números em pt-BR. */
export const $ = s => document.querySelector(s);
export const $$ = s => [...document.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const MES = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
export const pad = n => String(n).padStart(2, "0");
export const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
export const today = () => iso(new Date());
export const parse = s => { const p = String(s).split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); };
export const addDays = (s, k) => { const d = parse(s); d.setDate(d.getDate() + k); return iso(d); };
export const fmt = s => { const d = parse(s); return d.getDate() + " " + MES[d.getMonth()]; };
export const num = (x, dec = 1) => Number.isFinite(x) ? x.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec }) : "—";
export const pct = (x, dec = 1) => Number.isFinite(x) ? num(x * 100, dec) + "%" : "—";
export const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
