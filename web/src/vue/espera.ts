import { onUnmounted } from 'vue'

/**
 * Para contar algo por pasos: `await esperar(800)` y lo siguiente.
 * Al desmontar el componente, o con `cortar()`, lo que estuviera esperando ya no sigue nunca.
 */
export function useEspera(): { esperar: (ms: number) => Promise<void>; cortar: () => void } {
  let turno = 0
  const cortar = (): void => { turno++ }
  const esperar = (ms: number): Promise<void> => {
    const mio = turno
    return new Promise((seguir) => setTimeout(() => { if (mio === turno) seguir() }, ms))
  }
  onUnmounted(cortar)
  return { esperar, cortar }
}
