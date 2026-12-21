<script setup lang="ts">

import { computed } from 'vue'

interface ChartPoint {

  timestamp: number

  value: number

}

const props = withDefaults(

  defineProps<{

    title: string

    points: ChartPoint[]

    color?: string

    unit?: string

    minimumMaximum?: number

    decimals?: number

  }>(),

  {

    color: '#22d3ee',

    unit: '',

    minimumMaximum: 1,

    decimals: 1

  }

)

const WIDTH = 420

const HEIGHT = 145

const LEFT = 45

const RIGHT = 15

const TOP = 12

const BOTTOM = 25

const plotWidth = WIDTH - LEFT - RIGHT

const plotHeight = HEIGHT - TOP - BOTTOM


const validPoints = computed(() => {

  return props.points

    .filter(point =>

      Number.isFinite(point.value) &&
      Number.isFinite(point.timestamp) &&
      point.value >= 0

    )

    .sort((a, b) => a.timestamp - b.timestamp)

})


const maximum = computed(() => {

  return Math.max(

    1,

    props.minimumMaximum,

    ...validPoints.value.map(point => point.value)

  )

})


const minimumTime = computed(() => {

  return validPoints.value[0]?.timestamp ?? 0

})


const maximumTime = computed(() => {

  return validPoints.value.at(-1)?.timestamp ?? 0

})


function getX(timestamp: number): number {

  const range =
    maximumTime.value - minimumTime.value

  if (range <= 0) return LEFT

  return LEFT +

    (
      (timestamp - minimumTime.value) / range
    ) * plotWidth

}


function getY(value: number): number {

  return TOP +

    plotHeight -

    (value / maximum.value) * plotHeight

}


const linePoints = computed(() => {

  return validPoints.value.map(point =>

    `${getX(point.timestamp)},${getY(point.value)}`

  ).join(' ')

})


const areaPoints = computed(() => {

  if (validPoints.value.length < 2) return ''

  const first = validPoints.value[0]!

  const last = validPoints.value.at(-1)!

  return [

    `${getX(first.timestamp)},${TOP + plotHeight}`,

    linePoints.value,

    `${getX(last.timestamp)},${TOP + plotHeight}`

  ].join(' ')

})


const gridLines = computed(() => {

  return Array.from({ length: 5 }, (_, index) => {

    const value = maximum.value * index / 4

    return {

      value,

      y: getY(value)

    }

  })

})


const currentValue = computed(() => {

  return validPoints.value.at(-1)?.value ?? 0

})


const durationSeconds = computed(() => {

  return Math.max(

    0,

    (maximumTime.value - minimumTime.value) / 1000

  )

})

</script>

<template>

  <article class="performance-chart">

    <header>

      <span>{{ title }}</span>

      <strong :style="{ color }">

        {{ currentValue.toFixed(decimals) }}

        {{ unit }}

      </strong>

    </header>

    <svg
      :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
      role="img"
      :aria-label="`${title} performance history`"
    >

      <g
        v-for="line in gridLines"
        :key="line.value"
      >

        <line
          :x1="LEFT"
          :x2="WIDTH - RIGHT"
          :y1="line.y"
          :y2="line.y"
          stroke="#334155"
          stroke-dasharray="3 4"
        />

        <text
          :x="LEFT - 7"
          :y="line.y + 3"
          text-anchor="end"
          fill="#64748b"
          font-size="9"
        >

          {{ line.value.toFixed(decimals) }}

        </text>

      </g>

      <polygon
        v-if="areaPoints"
        :points="areaPoints"
        :fill="color"
        fill-opacity="0.12"
      />

      <polyline
        v-if="validPoints.length > 1"
        :points="linePoints"
        :stroke="color"
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
        fill="none"
      />

      <circle
        v-if="validPoints.length"
        :cx="getX(maximumTime)"
        :cy="getY(currentValue)"
        r="3"
        :fill="color"
      />

      <text
        :x="LEFT"
        :y="HEIGHT - 7"
        fill="#64748b"
        font-size="9"
      >

        {{ durationSeconds.toFixed(0) }}s ago

      </text>

      <text
        :x="WIDTH - RIGHT"
        :y="HEIGHT - 7"
        text-anchor="end"
        fill="#64748b"
        font-size="9"
      >

        Latest

      </text>

      <text
        v-if="validPoints.length === 0"
        :x="WIDTH / 2"
        :y="HEIGHT / 2"
        text-anchor="middle"
        fill="#64748b"
        font-size="12"
      >

        Waiting for performance samples...

      </text>

    </svg>

  </article>

</template>

<style scoped>

.performance-chart {
  min-width: 0;
  padding: 10px;
  border: 1px solid #334155;
  border-radius: 5px;
  background: #0f172a;
}

.performance-chart header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  color: #94a3b8;
  font-size: 11px;
}

.performance-chart strong {
  font-family: monospace;
  font-size: 15px;
}

.performance-chart svg {
  display: block;
  width: 100%;
  height: auto;
  margin-top: 8px;
}

</style>
