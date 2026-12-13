import { abrirVentana } from '../../vue/ventanas'
import VentanaCompetencia from './VentanaCompetencia.vue'
import VentanaOrganizacion from './VentanaOrganizacion.vue'

export const verCompetencia = (id: string): void => abrirVentana(VentanaCompetencia, { id }, { clase: 'mu' })
export const verOrganizacion = (id: string): void => abrirVentana(VentanaOrganizacion, { id }, { clase: 'mu' })
