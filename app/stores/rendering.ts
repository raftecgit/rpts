import { defineStore } from 'pinia'

import type {
  RenderingState
} from '../../models/types/RenderingTypes'

import type {
  RenderingControllerState,
  RenderingControllerEvent,
  RenderingControllerError
} from '../../models/types/RenderingControllerTypes'

import type {
  PerformanceSnapshot
} from '../../models/types/PerformanceTypes'


const MAX_RENDERING_EVENTS = 200


export interface RenderingLogEntry {

  id: number
  timestamp: number
  type: string
  message: string
  level: 'INFO' | 'WARNING' | 'ERROR'

}


export interface RenderingStoreState {

  snapshot: RenderingControllerState | null

  performance: PerformanceSnapshot | null

  events: RenderingLogEntry[]

  error: RenderingControllerError | null

  eventSequence: number

}


export const useRenderingStore = defineStore('rendering', {

  state: (): RenderingStoreState => ({

    snapshot: null,

    performance: null,

    events: [],

    error: null,

    eventSequence: 0

  }),


  getters: {

    lifecycleState: (state): RenderingState => {

      return state.snapshot?.state ?? 'CREATED'

    },


    initialized: (state): boolean => {

      return state.snapshot?.initialized ?? false

    },


    running: (state): boolean => {

      return state.snapshot?.running ?? false

    },


    viewport: state => {

      return state.snapshot?.viewport ?? null

    },


    camera: state => {

      return state.snapshot?.camera ?? null

    },


    lighting: state => {

      return state.snapshot?.lighting ?? null

    },


    controls: state => {

      return state.snapshot?.controls ?? null

    },


    groundVisible: (state): boolean => {

      return state.snapshot?.environment.ground?.visible
        ?? false

    },


    gridVisible: (state): boolean => {

      return state.snapshot?.environment.grid?.visible
        ?? false

    },


    axesVisible: (state): boolean => {

      return state.snapshot?.environment.axes?.visible
        ?? false

    },


    selectedIds: (state): string[] => {

      return state.snapshot?.interaction?.selectedIds
        ?? []

    },


    selectedCount(): number {

      return this.selectedIds.length

    },


    hoveredId: (state): string | null => {

      return state.snapshot?.interaction?.hoveredId
        ?? null

    },


    fps: (state): number => {

      return state.performance?.frame.currentFps ?? 0

    },


    averageFps: (state): number => {

      return state.performance?.frame.averageFps ?? 0

    },


    frameTimeMs: (state): number => {

      return state.performance?.frame.frameTimeMs ?? 0

    },


    drawCalls: (state): number => {

      return state.performance?.renderer.drawCalls ?? 0

    },


    triangles: (state): number => {

      return state.performance?.renderer.triangles ?? 0

    },


    sceneObjects: (state): number => {

      return state.performance?.scene.totalObjects ?? 0

    },


    registeredObjects: (state): number => {

      return state.performance?.scene.registeredObjects
        ?? 0

    },


    cachedMaterials: (state): number => {

      return state.performance?.resources.cachedMaterials
        ?? 0

    },


    cachedGeometries: (state): number => {

      return state.performance?.resources.cachedGeometries
        ?? 0

    },


    geometryBufferMiB: (state): number => {

      return state.performance?.resources.geometryBufferMiB
        ?? 0

    },


    performanceClassification: state => {

      return state.performance?.classification
        ?? 'UNKNOWN'

    },


    hasError: (state): boolean => {

      return state.error !== null

    },


    eventCount: (state): number => {

      return state.events.length

    }

  },


  actions: {

    updateSnapshot(snapshot: RenderingControllerState): void {

      this.snapshot = snapshot

      this.performance = snapshot.performance

      this.error = snapshot.error

    },


    updatePerformance(snapshot: PerformanceSnapshot): void {

      this.performance = snapshot

    },


    setError(error: RenderingControllerError): void {

      this.error = { ...error }

    },


    clearError(): void {

      this.error = null

    },


    addEvent(
      type: string,
      message: string,
      level: RenderingLogEntry['level'] = 'INFO',
      timestamp = Date.now()
    ): void {

      this.eventSequence++

      this.events.push({

        id: this.eventSequence,

        timestamp,

        type,

        message,

        level

      })

      if (this.events.length > MAX_RENDERING_EVENTS) {

        this.events.splice(

          0,

          this.events.length - MAX_RENDERING_EVENTS

        )

      }

    },


    handleControllerEvent(
      event: RenderingControllerEvent
    ): void {

      switch (event.type) {

        case 'PERFORMANCE_UPDATED':

          this.updatePerformance(
            event.data as PerformanceSnapshot
          )

          return


        case 'STATE_CHANGED':

          this.addEvent(

            event.type,

            `Rendering state: ${event.state}`,

            'INFO',

            event.timestamp

          )

          return


        case 'INITIALIZED':

          this.addEvent(

            event.type,

            'Rendering framework initialized.',

            'INFO',

            event.timestamp

          )

          return


        case 'STARTED':

          this.addEvent(

            event.type,

            'Rendering started.',

            'INFO',

            event.timestamp

          )

          return


        case 'PAUSED':

          this.addEvent(

            event.type,

            'Rendering paused.',

            'INFO',

            event.timestamp

          )

          return


        case 'RESUMED':

          this.addEvent(

            event.type,

            'Rendering resumed.',

            'INFO',

            event.timestamp

          )

          return


        case 'STOPPED':

          this.addEvent(

            event.type,

            'Rendering stopped.',

            'INFO',

            event.timestamp

          )

          return


        case 'CAMERA_CHANGED':

          this.addEvent(

            event.type,

            'Camera configuration changed.',

            'INFO',

            event.timestamp

          )

          return


        case 'LIGHTING_CHANGED':

          this.addEvent(

            event.type,

            'Lighting configuration changed.',

            'INFO',

            event.timestamp

          )

          return


        case 'ENVIRONMENT_CHANGED':

          this.addEvent(

            event.type,

            'Environment configuration changed.',

            'INFO',

            event.timestamp

          )

          return


        case 'SELECTION_CHANGED':

          this.addEvent(

            event.type,

            'Object selection changed.',

            'INFO',

            event.timestamp

          )

          return


        case 'ERROR': {

          const error =
            event.data as RenderingControllerError

          this.setError(error)

          this.addEvent(

            event.type,

            error.message,

            'ERROR',

            event.timestamp

          )

          return

        }


        case 'DISPOSED':

          this.addEvent(

            event.type,

            'Rendering resources disposed.',

            'INFO',

            event.timestamp

          )

          return


        case 'HOVER_CHANGED':
        case 'RESIZED':

          // High-frequency events are not logged.

          return

      }

    },


    clearEvents(): void {

      this.events = []

    },


    resetRendering(): void {

      this.$reset()

    }

  }

})
