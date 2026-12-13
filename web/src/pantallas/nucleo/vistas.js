import BaseDeDatos from '../../componentes/base-de-datos/BaseDeDatos.vue'
import InicioEnMarcha from '../../componentes/inicio/InicioEnMarcha.vue'
import InicioPretemporada from '../../componentes/inicio/InicioPretemporada.vue'
import Calendario from '../../componentes/calendario/Calendario.vue'
import Empresa from '../../componentes/empresa/Empresa.vue'
import Freestylers from '../../componentes/freestylers/Freestylers.vue'
import Historial from '../../componentes/historial/Historial.vue'
import TemporadaCerrada from '../../componentes/historial/TemporadaCerrada.vue'
import Internacional from '../../componentes/internacional/Internacional.vue'
import LigaEnMarcha from '../../componentes/liga/LigaEnMarcha.vue'
import LigaNoActiva from '../../componentes/liga/LigaNoActiva.vue'
import LigaPretemporada from '../../componentes/liga/LigaPretemporada.vue'
import Ligas from '../../componentes/liga/Ligas.vue'
import Bienvenida from '../../componentes/menu/Bienvenida.vue'
import ElegirPartida from '../../componentes/menu/ElegirPartida.vue'
import MenuInicio from '../../componentes/menu/MenuInicio.vue'
import Mundo from '../../componentes/mundo/Mundo.vue'
import Palmares from '../../componentes/palmares/Palmares.vue'
import RankingMvps from '../../componentes/palmares/RankingMvps.vue'
import Clasificatorio from '../../componentes/red-bull/Clasificatorio.vue'
import InternacionalRedBull from '../../componentes/red-bull/InternacionalRedBull.vue'
import RedBull from '../../componentes/red-bull/RedBull.vue'
import SinRedBull from '../../componentes/red-bull/SinRedBull.vue'
import { RB_INT, rbOn } from '../../juego/competiciones/red-bull.js'
import { cur, state } from '../../juego/nucleo/estado.js'

/* Qué pantalla se ve en cada momento. */
const vue=(componente, props)=>({componente, props});

function vistaMenu(){
  if(state.ui.slot) return vue(Bienvenida);
  const modo=state.ui.menuMode;
  if(modo==='db') return vue(BaseDeDatos);
  return modo==='new'||modo==='load' ? vue(ElegirPartida, {modo}) : vue(MenuInicio);
}
function vistaLiga(s, clave){
  if(!s.leagues[clave]) return vue(LigaNoActiva);
  return vue(s.phase==='pre' ? LigaPretemporada : LigaEnMarcha, {clave});
}
function vistaRedBull(s, clave){
  if(!rbOn(s)) return vue(SinRedBull);
  if(!clave) return vue(RedBull);
  return clave===RB_INT.key ? vue(InternacionalRedBull) : vue(Clasificatorio, {clave});
}
function vistaTemporada({num, key}){
  return state.seasons.some(s=>s.number===num) ? vue(TemporadaCerrada, {num, clave:key}) : vue(Historial);
}
export function vistaActual(){
  if(!state.company) return vistaMenu();
  const {name, params}=state.view, s=cur();
  switch(name){
    case 'empresa': return vue(Empresa);
    case 'mundo': return vue(Mundo);
    case 'calendar': return vue(Calendario);
    case 'leagues': return vue(Ligas);
    case 'league': return vistaLiga(s, params.key);
    case 'intl': return vue(Internacional);
    case 'redbull': return vistaRedBull(s, params.key);
    case 'freestylers': return vue(Freestylers);
    case 'history': return vue(Historial);
    case 'palmares': return vue(Palmares);
    case 'mvps': return vue(RankingMvps);
    case 'hseason': return vistaTemporada(params);
    default: return vue(s.phase==='pre' ? InicioPretemporada : InicioEnMarcha);
  }
}
