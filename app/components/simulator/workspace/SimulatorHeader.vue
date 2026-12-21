<script setup lang="ts">
import { Box } from 'lucide-vue-next'
const config = useRuntimeConfig()
</script>

<template>
<header class="workspace-header">

      <div class="brand">

        <Box :size="28" class="brand-icon" />

        <div>

          <div class="brand-name">

            RAFTEC <span>RPTS</span>

          </div>

          <div class="brand-description">

            Real-Time Port Terminal Simulator

          </div>

        </div>

      </div>

      <div class="header-right">

        <span class="edition-label">

          DEVELOPMENT EDITION

        </span>

        <span class="version-label">

          v{{ config.public.appVersion }}

        </span>

      </div>

    </header>
</template>

<style scoped>
.workspace-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 64px;
  padding: 12px 20px;
  border-bottom: 1px solid #1e293b;
  background: #0f172a;
}

.brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-icon {
  color: #22d3ee;
}

.brand-name {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 2px;
}

.brand-name span {
  color: #22d3ee;
}

.brand-description {
  margin-top: 3px;
  color: #94a3b8;
  font-size: 11px;
  letter-spacing: 0.5px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.edition-label {
  color: #64748b;
  font-size: 10px;
  letter-spacing: 1px;
}

.version-label {
  padding: 5px 10px;
  border: 1px solid #334155;
  border-radius: 4px;
  color: #22d3ee;
  font-size: 12px;
}
</style>
