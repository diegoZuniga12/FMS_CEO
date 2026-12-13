import ElegirPatrocinador from '../../componentes/patrocinio/ElegirPatrocinador.vue'
import { leagueSponsors, sponsorSlotLimit } from '../../juego/economia/patrocinadores.js'
import { cur } from '../../juego/nucleo/estado.js'
import { abrirVentana } from '../../vue/ventanas'
import { toast } from '../nucleo/interfaz.js'

export function openSponsorSlot(key, i){
  if(cur().phase!=='pre' && !leagueSponsors(key)[i]){ toast('Los patrocinadores solo se pueden colocar antes de empezar la temporada.'); return; }
  if(i>=sponsorSlotLimit()){ toast('En la primera temporada solo tienes 1 hueco de patrocinio.'); return; }
  abrirVentana(ElegirPatrocinador, {clave:key, hueco:i}, {clase:'wide'});
}
