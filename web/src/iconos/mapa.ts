import type { IconDefinition } from '@fortawesome/fontawesome-common-types'
import {
  faArrowTrendDown, faArrowsRotate, faBell, faBolt, faBriefcase, faBullhorn, faBurst, faChampagneGlasses, faChartSimple,
  faCheckToSlot, faCircle, faCircleCheck, faCircleQuestion, faCircleUp, faClapperboard, faCloudBolt, faComment, faCrow, faCrown,
  faDiceFive, faDisplay, faDroplet, faEarthAmericas, faExplosion, faEye, faFaceAngry, faFaceDizzy, faFaceFrownOpen,
  faFaceGrinBeamSweat, faFaceGrinWink, faFaceMehBlank, faFaceSmileWink, faFeatherPointed, faFileLines, faFire, faFloppyDisk,
  faForwardStep, faGear, faGlasses, faGlobe, faHandFist, faHandshake, faHandsPraying, faHeadSideMask, faHeadphones, faHeart,
  faHeartCrack, faHourglassHalf, faHouse, faInfinity, faLandmark, faLightbulb, faLocationDot, faLock, faLockOpen, faMagnifyingGlass, faMedal,
  faMicrophone, faMicrophoneLines, faMobileScreen, faMoneyBillWave, faMusic, faNewspaper, faPalette, faPen, faPenToSquare, faPhone,
  faPhoneSlash, faPlane, faPlay, faPlus, faPowerOff, faQuestion, faRepeat, faRing, faSackDollar, faSatelliteDish, faScaleBalanced,
  faShoePrints, faSkull, faStar, faThumbsDown, faThumbsUp, faTicket, faTrashCan, faTriangleExclamation, faTrophy, faTv, faUmbrellaBeach,
  faUserSecret, faVideo, faVirus, faWandMagicSparkles, faCar, faUsers, faDumbbell,
} from '@fortawesome/free-solid-svg-icons'

/** Color con significado; sin tono, el icono toma el color del texto que lo rodea. */
export type Tono = 'fuego' | 'oro' | 'rojo' | 'ambar' | 'verde'
export type Icono = readonly [IconDefinition, Tono?]

/** Emoji del juego → icono. Las claves van sin el selector de variación (U+FE0F). */
export const ICONOS: Readonly<Record<string, Icono>> = {
  // ánimo y hype
  '🔥': [faFire, 'fuego'], '❤': [faHeart, 'rojo'], '💔': [faHeartCrack, 'rojo'], '👍': [faThumbsUp, 'verde'], '👎': [faThumbsDown, 'rojo'],
  '🤷': [faCircleQuestion], '💢': [faBurst, 'rojo'], '💥': [faExplosion, 'fuego'], '🎉': [faChampagneGlasses, 'oro'], '💪': [faDumbbell], '🙏': [faHandsPraying], '🛐': [faHandsPraying],
  '😠': [faFaceAngry, 'rojo'], '😡': [faFaceAngry, 'rojo'], '🤬': [faFaceAngry, 'rojo'], '😤': [faFaceAngry, 'ambar'], '😶': [faFaceMehBlank], '😅': [faFaceGrinBeamSweat],
  '😉': [faFaceSmileWink], '😕': [faFaceFrownOpen], '🤯': [faFaceDizzy], '😎': [faGlasses], '🍑': [faFaceGrinWink], '👀': [faEye], '💀': [faSkull, 'rojo'],
  // premios
  '🏆': [faTrophy, 'oro'], '🏅': [faMedal, 'oro'], '👑': [faCrown, 'oro'], '⭐': [faStar, 'oro'], '🌟': [faStar, 'oro'], '💍': [faRing, 'oro'],
  // batallas y staff
  '⚔': [faHandFist, 'rojo'], '🎤': [faMicrophoneLines], '🎙': [faMicrophone], '🎧': [faHeadphones], '⚖': [faScaleBalanced], '🎶': [faMusic], '🎵': [faMusic],
  '🦵': [faShoePrints], '💦': [faDroplet], '🐓': [faFeatherPointed, 'ambar'], '🦅': [faCrow],
  // estados
  '⬆': [faCircleUp, 'verde'], '📉': [faArrowTrendDown, 'rojo'], '📊': [faChartSimple], '🟢': [faCircle, 'verde'], '🔴': [faCircle, 'rojo'], '✅': [faCircleCheck, 'verde'],
  '⚠': [faTriangleExclamation, 'ambar'], '⚡': [faBolt, 'ambar'], '🚨': [faBell, 'rojo'], '⏳': [faHourglassHalf, 'ambar'], '🔒': [faLock], '🔓': [faLockOpen], '♾': [faInfinity], '❓': [faQuestion], '🆕': [faWandMagicSparkles, 'oro'],
  // lugares
  '📍': [faLocationDot, 'rojo'], '🌎': [faEarthAmericas], '🌐': [faGlobe], '🌴': [faUmbrellaBeach], '🏠': [faHouse], '🏛': [faLandmark], '🏟': [faUsers], '✈': [faPlane],
  // medios y redes
  '📺': [faTv], '📣': [faBullhorn], '📰': [faNewspaper], '🎬': [faClapperboard], '📼': [faVideo], '📡': [faSatelliteDish], '💬': [faComment], '📱': [faMobileScreen], '📞': [faPhone], '📵': [faPhoneSlash], '📴': [faPowerOff],
  // dinero y gestión
  '💰': [faSackDollar, 'oro'], '💸': [faMoneyBillWave], '🤝': [faHandshake, 'ambar'], '💼': [faBriefcase], '🎟': [faTicket], '🗳': [faCheckToSlot], '🕵': [faUserSecret], '🚔': [faCar], '😷': [faHeadSideMask], '🦠': [faVirus, 'verde'],
  // acciones
  '➕': [faPlus], '✏': [faPen], '📝': [faPenToSquare], '🗑': [faTrashCan], '💾': [faFloppyDisk], '🔁': [faRepeat], '🔄': [faArrowsRotate], '🔍': [faMagnifyingGlass], '⚙': [faGear], '🖥': [faDisplay],
  '⏭': [faForwardStep], '▶': [faPlay], '🎲': [faDiceFive], '🃏': [faDiceFive], '🎨': [faPalette], '📄': [faFileLines], '💡': [faLightbulb], '🌩': [faCloudBolt],
}
