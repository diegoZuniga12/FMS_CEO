import { MESES_C } from '../datos/constantes.js'

/* ---------- fechas ---------- */
export function daysInYear(y){ return ((y%4===0 && y%100!==0) || y%400===0) ? 366 : 365; }
export function dayToDate(y,d){ return new Date(Date.UTC(y,0,1+d)); }
export function dateToDay(y,m,dd){ return Math.round((Date.UTC(y,m,dd)-Date.UTC(y,0,1))/86400000); }
export function fmtDay(y,d){ const t=dayToDate(y,d); return t.getUTCDate()+' '+MESES_C[t.getUTCMonth()]; }
export function monthOf(y,d){ return dayToDate(y,d).getUTCMonth(); }
export function money(n){ const s=Math.round(n).toLocaleString('es-ES'); return s+' €'; }
export function moneyK(n){ const a=Math.abs(n); const s = a>=1000 ? (Math.round(a/100)/10).toLocaleString('es-ES')+'k' : Math.round(a)+''; return (n<0?'-':'')+s+' €'; }
