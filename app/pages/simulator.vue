<script setup lang="ts">

import SimulatorWorkspace
  from '../components/simulator/workspace/SimulatorWorkspace.vue'

useHead({

  title: 'RPTS | Port Terminal Simulator',

  meta: [

    {

      name: 'description',

      content:
        'RAFTEC Real-Time Port Terminal Simulator'

    }

  ]

})

</script>

<template>

  <SimulatorWorkspace />

</template>
