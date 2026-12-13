import { ref } from 'vue'
import { useEspera } from '../../../vue/espera'

/** Visitas que se descubren una a una. `entre`: pausa al descubrirlas todas; `tarda`: cuándo sale el total tras la última. */
export function useRevelar(cuantas: number, { entre, tarda }: { entre: number; tarda: number }) {
  const { esperar } = useEspera()
  const vistas = ref<ReadonlySet<number>>(new Set())
  const completo = ref(false)

  async function revelar(i: number): Promise<void> {
    if (vistas.value.has(i)) return
    vistas.value = new Set([...vistas.value, i])
    if (vistas.value.size < cuantas) return
    await esperar(tarda)
    completo.value = true
  }

  async function todas(): Promise<void> {
    for (let i = 0; i < cuantas; i++) {
      void revelar(i)
      await esperar(entre)
    }
  }

  return { vistas, completo, revelar, todas }
}
