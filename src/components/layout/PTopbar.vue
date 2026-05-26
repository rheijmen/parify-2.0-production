<script setup lang="ts">
import { ref } from 'vue'
import { Bell, Search } from 'lucide-vue-next'
import { useMockDataStore } from '@/stores/mock-data'
import { useSmartFormStore } from '@/stores/smart-form'
import PSaveIndicator from '@/components/ui/PSaveIndicator.vue'

defineProps<{
  title: string
  sidebarCollapsed?: boolean
  hideNotifications?: boolean
  showSearchButton?: boolean
}>()

const emit = defineEmits<{
  'open-search': []
}>()

const mockData = useMockDataStore()
const smartForm = useSmartFormStore()
const notifOpen = ref(false)
</script>

<template>
  <header
    :class="[
      'fixed top-0 right-0 h-14 bg-white border-b border-gray-100 z-20 flex items-center justify-between px-8 transition-all duration-200',
      sidebarCollapsed ? 'left-16' : 'left-64',
    ]"
  >
    <h1 class="text-lg font-semibold text-gray-900 tracking-tight">
      {{ title }}
    </h1>

    <div class="flex items-center gap-3">
      <!-- Save indicator + opslaan-knop. Alleen zichtbaar zodra de
           gebruiker daadwerkelijk aan een AVP werkt (gather of
           wizard); voor "lege" navigatiepagina's blijft de topbar
           rustig. Dit voldoet aan de eis dat het opslaan-mechanisme
           altijd zichtbaar is binnen de invul-flow. -->
      <PSaveIndicator v-if="smartForm.avpStarted" />

      <!-- Search button -->
      <button
        v-if="showSearchButton"
        type="button"
        class="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
        @click="emit('open-search')"
      >
        <Search :size="16" />
        <span>Zoeken</span>
        <kbd class="hidden sm:inline-block ml-2 px-1.5 py-0.5 text-[10px] font-mono bg-white border border-gray-300 rounded">⌘K</kbd>
      </button>

      <!-- Notification bell -->
      <div v-if="!hideNotifications" class="relative">
        <button
          @click="notifOpen = !notifOpen"
          class="relative p-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <Bell :size="20" class="text-gray-500" />
          <span
            v-if="mockData.unreadCount > 0"
            class="absolute -top-0.5 -right-0.5 w-5 h-5 bg-danger text-white text-[10px] font-bold rounded-full flex items-center justify-center"
          >
            {{ mockData.unreadCount }}
          </span>
        </button>

        <!-- Notification dropdown -->
        <div
          v-if="notifOpen"
          class="absolute right-0 top-full mt-2 w-96 bg-white rounded-lg border border-gray-200 shadow-lg overflow-hidden z-50"
        >
          <div class="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
            <span class="text-sm font-semibold text-gray-900">Meldingen</span>
            <button
              @click="mockData.markAllNotificationsRead()"
              class="text-xs text-primary hover:underline cursor-pointer"
            >
              Alles gelezen
            </button>
          </div>
          <div class="max-h-80 overflow-y-auto">
            <div
              v-for="notif in mockData.notifications.slice(0, 6)"
              :key="notif.id"
              :class="[
                'px-4 py-3 border-b border-gray-50 hover:bg-gray-50 cursor-pointer',
                !notif.read ? 'bg-primary-extralight' : '',
              ]"
              @click="notif.read = true; notifOpen = false"
            >
              <p class="text-sm font-medium text-gray-900">{{ notif.title }}</p>
              <p class="text-xs text-gray-500 mt-0.5 line-clamp-2">{{ notif.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>

  <!-- Click outside to close dropdowns -->
  <div
    v-if="notifOpen && !hideNotifications"
    class="fixed inset-0 z-10"
    @click="notifOpen = false"
  />
</template>
