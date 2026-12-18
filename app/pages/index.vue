<script setup lang="ts">
const config = useRuntimeConfig()
</script>

<template>
  <main class="min-h-screen bg-slate-950 p-8">

    <header class="border-b border-slate-700 pb-5">

      <h1 class="text-3xl font-bold">
        RAFTEC
        <span class="text-sky-400">RPTS</span>
      </h1>

      <p class="mt-2 text-slate-400">
        {{ config.public.appName }}
      </p>

    </header>

    <section class="mt-8 rounded-xl border border-slate-700 bg-slate-900 p-8">

      <h2 class="text-xl font-semibold">
        Simulation Platform
      </h2>

      <p class="mt-4 text-green-400">
        ● System Online
      </p>

      <p class="mt-2 text-slate-400">
        Version {{ config.public.appVersion }}
      </p>

      <p class="mt-6 text-slate-500">
        Sprint 00 — Foundation & DevOps
      </p>

    </section>

  </main>
</template>
