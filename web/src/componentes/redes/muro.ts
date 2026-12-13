import { computed, ref } from 'vue'
import { rint } from '../../juego/datos/generador-freestylers.js'
import { twImgFor } from '../../juego/redes/textos.js'
import type { Tuit } from '../../tipos'
import { useEspera } from '../../vue/espera'

// foto y minutos se deciden al publicarlo y se quedan en la partida: al volver a verlo, sale igual
function preparar(t: Tuit): void {
  t.img = twImgFor(t)
  t.min ||= rint(1, 59)
}

/** Los tuits que ya se ven, con el último arriba. */
export function useMuro(tuits: Tuit[]) {
  const publicados = ref(0)
  const muro = computed(() => tuits.slice(0, publicados.value).map((de, n) => ({ n, de })).reverse())
  function publicarHasta(cuantos: number): void {
    tuits.slice(publicados.value, cuantos).forEach(preparar)
    publicados.value = Math.min(cuantos, tuits.length)
  }
  return { muro, publicados, publicarHasta }
}

/** Ritmo de una tanda de tuits: cuándo sale el primero, cada cuánto los demás y lo que se espera si no hay ninguno. */
interface Ritmo { primero: number; cada: number; fin: number }

const ARRANQUE = 400
const ULTIMOS: Ritmo = { primero: 300, cada: 450, fin: 500 }

/**
 * Enseña las fichas una a una y, tras cada una, los tuits que la comentan (`at`).
 * Si ya se había visto, sale todo de golpe.
 */
export function useRevelado(de: { fichas: number; tuits: Tuit[]; pausa: number; yaVisto: boolean }) {
  const { esperar, cortar } = useEspera()
  const { muro, publicados, publicarHasta } = useMuro(de.tuits)
  const vistas = ref(0)
  const completo = ref(false)

  async function tanda(cuantos: number, { primero, cada, fin }: Ritmo): Promise<void> {
    for (let i = 0; i < cuantos; i++) {
      await esperar(i ? cada : primero)
      publicarHasta(publicados.value + 1)
    }
    await esperar(cuantos ? fin - primero + cada : fin)
  }

  function comentarios(ficha: number): number {
    const pendientes = de.tuits.slice(publicados.value)
    const corte = pendientes.findIndex((t) => !(t.at <= ficha))
    return corte < 0 ? pendientes.length : corte
  }

  async function contar(): Promise<void> {
    await esperar(ARRANQUE)
    for (let i = 0; i < de.fichas; i++) {
      vistas.value = i + 1
      await tanda(comentarios(i), { primero: 350, cada: 420, fin: de.pausa })
    }
    await tanda(de.tuits.length - publicados.value, ULTIMOS)
    completo.value = true
  }

  function revelarTodo(): void {
    cortar()
    vistas.value = de.fichas
    publicarHasta(de.tuits.length)
    completo.value = true
  }

  if (de.yaVisto) revelarTodo()
  else void contar()

  return { muro, vistas, completo, revelarTodo }
}
