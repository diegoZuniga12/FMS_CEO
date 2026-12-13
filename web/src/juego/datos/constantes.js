import { FACES } from './caras.js'
import { styleOf } from './estilos.js'

/* =========================================================================
   FMS CEO · datos y constantes
========================================================================= */
export const COUNTRY_COLORS = {"España":"#E2101F","Argentina":"#5DADE2","Chile":"#0B2545","Colombia":"#F2C230","Cuba":"#0033A0","México":"#006341","Panamá":"#00205B","Perú":"#D91023","Puerto Rico":"#ED1C24","República Dominicana":"#002D62","Venezuela":"#FFCC00","Sudamérica":"#2E8B57","Centroamérica":"#1F6FB2","Caribe":"#00A8A2","Bolivia":"#2E8B47","Ecuador":"#FFD100","Uruguay":"#57A0D3","Paraguay":"#D52B1E","Costa Rica":"#002B7F","Guatemala":"#4997D0","Honduras":"#0073CF","El Salvador":"#0047AB","Nicaragua":"#0067C6","EEUU":"#3C3B6E","Brasil":"#009739","Italia":"#009246","Francia":"#0055A4","Portugal":"#006600","Guinea Ecuatorial":"#009A44"};
export function countryColor(c){ return COUNTRY_COLORS[c] || "#7a0a13"; }
export function shadeColor(hex, percent){
  const num = parseInt(hex.replace('#',''),16);
  let r=(num>>16)+Math.round(255*percent/100), g=((num>>8)&255)+Math.round(255*percent/100), b=(num&255)+Math.round(255*percent/100);
  r=Math.max(0,Math.min(255,r)); g=Math.max(0,Math.min(255,g)); b=Math.max(0,Math.min(255,b));
  return '#'+(0x1000000+r*0x10000+g*0x100+b).toString(16).slice(1);
}
export function avatarStyle(country){ const c=countryColor(country); return `background:linear-gradient(135deg, ${c}, ${shadeColor(c,-45)});`; }
export function nrm(x){ return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); }
export function fMatch(f,q){ if(!q) return true; const n=nrm(q).trim(); return nrm(f.name).includes(n) || nrm(f.country).includes(n) || nrm(typeof styleOf==='function'?styleOf(f):(f.style||'')).includes(n); }   // nombre, país o estilo
export function photoOf(f){ return f ? (f.photo || (typeof FACES!=='undefined' && FACES[f.name]) || null) : null; }
export function avatarDivStyle(f){ return photoOf(f) ? '' : avatarStyle(f? f.country : ''); }
export const LEAGUES = [
  {key:'fms_espana',    name:'FMS España',    short:'ESP', countries:['España'],    badge:'#E67E22', fg:'#fff'},
  {key:'fms_argentina', name:'FMS Argentina', short:'ARG', countries:['Argentina','Uruguay'], badge:'#64B5F6', fg:'#1a1a1a'},
  {key:'fms_mexico',    name:'FMS México',    short:'MEX', countries:['México'],    badge:'#2E7D32', fg:'#fff'},
  {key:'fms_chile',     name:'FMS Chile',     short:'CHI', countries:['Chile'],     badge:'#1A237E', fg:'#fff'},
  {key:'fms_peru',      name:'FMS Perú',      short:'PER', countries:['Perú'],      badge:'#E53935', fg:'#fff'},
  {key:'fms_colombia',  name:'FMS Colombia',  short:'COL', countries:['Colombia'],  badge:'#FFC107', fg:'#1a1a1a'},
  {key:'fms_caribe',    name:'FMS Caribe',    short:'CAR', countries:['Caribe','Venezuela','Cuba','Puerto Rico','República Dominicana','Panamá','Costa Rica','Guatemala','Honduras','El Salvador','Nicaragua','Centroamérica','EEUU'], badge:'#8BC34A', fg:'#1a1a1a'},
];
export const INTL = {key:'fms_internacional', name:'FMS Internacional', short:'INTL', badge:'#D4AF37', fg:'#1a1a1a'};
export const LEAGUE_THEME = {
  fms_argentina:{red:'#00B8D4', bright:'#26E1F5', dark:'#006C7A'},
  fms_chile:{red:'#1A3FA0', bright:'#3D5FC7', dark:'#0D2160'},
  fms_mexico:{red:'#1B6B3A', bright:'#2E8F50', dark:'#0D3D20'},
  fms_caribe:{red:'#00A8A2', bright:'#2BD6CE', dark:'#00645F'},
  fms_colombia:{red:'#C99A12', bright:'#F2C230', dark:'#7A5D08'},
  fms_peru:{red:'#C0392B', bright:'#E85A45', dark:'#7A1F14'},
  fms_internacional:{red:'#B8932A', bright:'#EFCB5E', dark:'#6E5714'},
  fms_ws:{red:'#8E44FF', bright:'#B98CFF', dark:'#4B1D99'},
  redbull:{red:'#C8102E', bright:'#E8314F', dark:'#1B2A6B'},
};
// Logos oficiales (fijos, no editables)
export const LOGOS = {
  "fms_argentina": "img/logos/fms-argentina.jpg",
  "fms_caribe": "img/logos/fms-caribe.jpg",
  "fms_chile": "img/logos/fms-chile.jpg",
  "fms_colombia": "img/logos/fms-colombia.jpg",
  "fms_espana": "img/logos/fms-espana.jpg",
  "fms_mexico": "img/logos/fms-mexico.jpg",
  "fms_peru": "img/logos/fms-peru.jpg",
  "fms_internacional": "img/logos/fms-internacional.jpg",
  "redbull": "img/logos/redbull.png"
};
export const RB_LOGO = LOGOS.redbull;
export const WS = {key:'fms_ws', name:'FMS World Series', short:'WS', countries:null, badge:'#8E44FF', fg:'#fff'};
export const WS_JORNADAS = 5;
export function isWS(k){ return k===WS.key; }
export function natKeys(s){ return s.activeKeys.filter(k=>!isWS(k)); }
export function wsRange(s){ const L=s.leagues[WS.key]; if(!L || !L.dates.length) return null; return [Math.min(...L.dates), Math.max(...L.dates)]; }
export function ldef(key){ return key===INTL.key ? INTL : (key===WS.key ? WS : LEAGUES.find(l=>l.key===key)); }
export const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
export const MESES_C = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
export const DOW = ['L','M','X','J','V','S','D'];
// Reglas de la empresa
export const STAR_THRESHOLDS = [0, 70, 220, 450, 780, 1200];   // reputación necesaria para 0..5 estrellas
export const START_MONEY = 250000;
// Pandemia (modo difícil): patrocinadores ×1,2 (antes ×1,5), producción +10%, y las estrellas hay que ganárselas (calibrado con bots: ~1 de cada 3 partidas llega a 5★)
export var PAND_SPON=1.2, PAND_PROD=1.1, PAND_HYPE=70, PAND_TOL=0.4, PAND_BIGLOSS=0.75;   // TOL: pérdidas toleradas (sobre lo gastado) para subir; BIGLOSS: pérdidas con las que bajas
export const SANDBOX_MONEY = 999999999999;
export const JORNADAS = 9;
export function maxLeagues(stars){ return Math.min(6, stars+1); }
export function starsFor(rep){ let s=0; STAR_THRESHOLDS.forEach((t,i)=>{ if(rep>=t) s=i; }); return s; }
// Hype: días seguidos sin jornada de esa liga -> pérdida diaria
export const GAP_OK = 21, GAP_WARN = 35;
export function decayRate(gap){ return gap<=GAP_OK ? 0 : (gap<=GAP_WARN ? 0.4 : 1.0); }
