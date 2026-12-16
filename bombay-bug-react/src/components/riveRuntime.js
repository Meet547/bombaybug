import { RuntimeLoader, Rive, Layout, Fit, Alignment } from '@rive-app/canvas'
import runtimeUrl from '@rive-app/canvas/rive.wasm?url'
import fallbackUrl from '@rive-app/canvas/rive_fallback.wasm?url'

RuntimeLoader.setWasmUrl(runtimeUrl)
RuntimeLoader.setWasmFallbackUrl(fallbackUrl)

const fits = { cover: Fit.Cover, contain: Fit.Contain, fill: Fit.Fill }
const alignments = { center: Alignment.Center, topCenter: Alignment.TopCenter, bottomCenter: Alignment.BottomCenter }

export function loadThumbnail({ src, canvas, stateMachine, artboard, fit, alignment, onLoad }) {
  return new Rive({
    src,
    canvas,
    stateMachine,
    artboard,
    autoplay: true,
    layout: new Layout({ fit: fits[fit] || Fit.Cover, alignment: alignments[alignment] || Alignment.Center }),
    onLoad,
  })
}
