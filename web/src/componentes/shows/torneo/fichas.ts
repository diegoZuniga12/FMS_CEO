import { nextTick, ref, type Ref } from 'vue'
import { ritmo } from '../espectaculo'
import type { Colocado, Hueco } from './cuadro'

/** Un participante colocado en el cuadro. */
export interface Ficha extends Colocado {
  n: number
  /** Lo que tarda en aparecer o en moverse. */
  aparece?: number
  mueve?: number
  replica?: boolean
}

const MOVER = 800
const MOVER_Y_PARAR = 850

/** Las fichas que hay sobre el cuadro y cómo se mueven. */
export function useFichas(lienzo: Ref<HTMLElement | undefined>, esperar: (ms: number) => Promise<void>) {
  const fichas = ref<Ficha[]>([])
  let ultima = 0

  function poner(colocado: Colocado, aparece?: number): number {
    const n = ++ultima
    fichas.value = [...fichas.value, { ...colocado, n, aparece }]
    return n
  }

  function cambiar(n: number, cambio: (f: Ficha) => Partial<Ficha>): void {
    fichas.value = fichas.value.map((f) => (f.n === n ? { ...f, ...cambio(f) } : f))
  }

  /** La que está en un hueco. */
  const en = (hueco: Hueco): number => fichas.value.filter((f) => f.hueco === hueco).at(-1)!.n
  const marcar = (n: number, clase: string): void => cambiar(n, (f) => ({ clases: [...f.clases, clase] }))
  const desmarcar = (n: number, ...fuera: string[]): void => cambiar(n, (f) => ({ clases: f.clases.filter((c) => !fuera.includes(c)) }))

  /** Deja de aparecer: se queda quieta en su sitio. */
  const asentar = (n: number): void => cambiar(n, (f) => ({ aparece: undefined, clases: f.clases.filter((c) => c !== 'rev' && c !== 'r') }))

  /** Copia a alguien en su hueco y la lleva hasta otro. */
  async function mover(id: string, desde: Hueco, hasta: Hueco, clases: string[] = []): Promise<void> {
    const n = poner({ id, hueco: desde, clases: ['moving', ...clases] })
    await nextTick()
    lienzo.value!.getBoundingClientRect() // el navegador tiene que haberla visto en el primer sitio para animar el viaje
    const k = ritmo()
    cambiar(n, () => ({ hueco: hasta, mueve: MOVER * k }))
    await esperar(MOVER_Y_PARAR * k)
    desmarcar(n, 'moving')
  }

  function colocarTodas(colocados: Colocado[]): void {
    fichas.value = colocados.map((c) => ({ ...c, n: ++ultima }))
  }

  return { fichas, poner, cambiar, en, marcar, desmarcar, asentar, mover, colocarTodas }
}
