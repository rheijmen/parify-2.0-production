<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useDemoControlStore } from '@/stores/demo-control'
import { ChevronUp, ChevronDown } from 'lucide-vue-next'

const demoStore = useDemoControlStore()
const router = useRouter()
const route = useRoute()

function onEnvironmentChange(e: Event) {
  demoStore.setEnvironment((e.target as HTMLSelectElement).value as any)
  demoStore.closeDemoBar()
}

function onRoleChange(e: Event) {
  demoStore.setRole((e.target as HTMLSelectElement).value as any)
  demoStore.closeDemoBar()
}

function onScenarioChange(e: Event) {
  demoStore.setScenario((e.target as HTMLSelectElement).value as any)
  demoStore.closeDemoBar()
}

// Initialize store with router context when component mounts
onMounted(() => {
  if (!demoStore.isInitialized) {
    demoStore.initialize(router, route)
  }
})

// Check if demo bar should show (DEV or production demo)
const showDemoBar = import.meta.env.DEV || import.meta.env.VITE_SHOW_DEMO_BAR === 'true' || true

if (!showDemoBar) {
  console.warn('[Demo Bar] Hidden (not in DEV mode)')
}
</script>

<template>
  <div v-if="showDemoBar" class="fixed top-12 right-6 z-50">
    <!-- Collapsed Pill -->
    <button
      v-if="!demoStore.isDemoBarOpen"
      @click="demoStore.toggleDemoBar"
      class="flex items-center gap-2 px-4 py-3 bg-slate-900 text-white rounded-full shadow-lg hover:bg-slate-800 transition-colors text-sm font-medium"
    >
      <span>Demo</span>
      <ChevronDown class="w-4 h-4" />
    </button>

    <!-- Expanded Panel -->
    <div
      v-else
      class="bg-white border border-slate-200 rounded-lg shadow-xl p-6 w-80"
    >
      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold text-slate-900">Demo Controls</h3>
        <button
          @click="demoStore.toggleDemoBar"
          class="p-1 hover:bg-slate-100 rounded transition-colors"
        >
          <ChevronUp class="w-5 h-5 text-slate-600" />
        </button>
      </div>

      <!-- Environment Select -->
      <div class="mb-4">
        <label class="block text-sm font-medium text-slate-700 mb-2">Environment</label>
        <select
          :value="demoStore.environment"
          @change="onEnvironmentChange"
          class="w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="customer">Customer environment</option>
          <option value="internal">TecqGroep internal</option>
        </select>
      </div>

      <!-- Role Select -->
      <div class="mb-4">
        <label class="block text-sm font-medium text-slate-700 mb-2">Role</label>
        <select
          :value="demoStore.role"
          @change="onRoleChange"
          class="w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option v-for="r in demoStore.availableRoles" :key="r" :value="r">
            {{ r }}
          </option>
        </select>
      </div>

      <!-- Scenario Select -->
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-2">Scenario</label>
        <select
          :value="demoStore.scenario"
          @change="onScenarioChange"
          class="w-full px-3 py-2 border border-slate-300 rounded-md bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option v-for="s in demoStore.availableScenarios" :key="s" :value="s">
            {{ s }}
          </option>
        </select>
      </div>
    </div>
  </div>
</template>
