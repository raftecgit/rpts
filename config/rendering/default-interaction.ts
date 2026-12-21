import type {
  InteractionConfiguration
} from '../../models/types/InteractionTypes'

export const DEFAULT_INTERACTION_CONFIGURATION:
  Readonly<InteractionConfiguration> = Object.freeze({

    enabled: true,

    selectionEnabled: true,

    multiSelectionEnabled: true,

    hoverEnabled: true,

    highlightEnabled: true,

    clearSelectionOnEmptyClick: true,

    selectionColor: 0x22d3ee,

    hoverColor: 0xfacc15,

    clickMovementThreshold: 5,

    raycasterNear: 0,

    raycasterFar: 10000

  })
