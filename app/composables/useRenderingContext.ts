import {

  provide,

  inject,

  type InjectionKey

} from 'vue'

import {

  useRendering,

  type RenderingContext

} from './useRendering'


export const RenderingContextKey:
  InjectionKey<RenderingContext> =
    Symbol('RPTSRenderingContext')


export function provideRenderingContext():
  RenderingContext {

  const rendering = useRendering()

  provide(RenderingContextKey, rendering)

  return rendering

}


export function useRenderingContext():
  RenderingContext {

  const rendering = inject(RenderingContextKey)

  if (!rendering) {

    throw new Error(

      'Rendering context has not been provided.'

    )

  }

  return rendering

}
