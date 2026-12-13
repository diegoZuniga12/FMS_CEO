import { isWS } from '../datos/constantes.js'
import { FOREIGN_MULT, SALARY_CAP, STAR_SALARY, isForeign, salaryOf } from '../datos/estilos.js'
import { fxVal } from './patrocinadores.js'
import { state } from '../nucleo/estado.js'
import { djVal } from '../staff/djs.js'

export function contractCost(f, key){ if(isWS(key)) return Math.round(contractCostBase(f,key)*0.5/100)*100; return contractCostBase(f,key); }
export function contractCostBase(f, key){ const st=(state.company&&state.company.stars)||0; const nk=(typeof fxVal==='function') ? 1-fxVal(key,'salary') : 1; const base=salaryOf(f)*(1+STAR_SALARY*st)*(isForeign(f,key)?FOREIGN_MULT:1); const capped = Math.min(SALARY_CAP, base); const dj=(isForeign(f,key) && typeof djVal==='function') ? 1-djVal(key,'fcost') : 1; return Math.round(capped*nk*dj*(f.patrocinado?0.85:1)/100)*100; }
