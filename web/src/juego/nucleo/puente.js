/**
 * Puente entre la lógica y la pantalla.
 *
 * La lógica nunca importa pantallas: cuando necesita avisar de algo llama a `pantalla.…`.
 * Sin pantalla conectada (en las pruebas) los avisos no hacen nada.
 */
export const pantalla = {
  toast(){},
  render(){},
  closeModal(){},
  liberarFondo(){},
  achPopup(){},
  saveFailModal(){},
  goto(){},
  offerOfficialMerge(){},
  waShow(){},
  showUQ(){},
  showBankrupt(){},
  gallShow(){},
  showReplace(){},
  showTutorial(){},
}

export function conectarPantalla(funciones){ Object.assign(pantalla, funciones) }
