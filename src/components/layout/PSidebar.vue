<script setup lang="ts">
import { ref } from 'vue'
import type { SidebarSection } from '@/types'
import { useRoute } from 'vue-router'
import { PanelLeftClose, PanelLeftOpen, LogOut, Settings, Building2, ChevronUp, X } from 'lucide-vue-next'

const props = defineProps<{
  sections: SidebarSection[]
  collapsed: boolean
  userName?: string
  userInitials?: string
  userEmail?: string
  userRole?: string
  isAdmin?: boolean
}>()

const emit = defineEmits<{
  'update:collapsed': [value: boolean]
  'logout': []
  'dismiss-child': [parentRoute: string, childRoute: string]
  'item-action': [action: string]
  'open-profile': []
}>()

const route = useRoute()
const avatarMenuOpen = ref(false)

function toggle() {
  emit('update:collapsed', !props.collapsed)
}

function isActive(itemRoute: string): boolean {
  return route.path === itemRoute || route.path.startsWith(itemRoute + '/')
}

function isChildActive(childRoute: string): boolean {
  return route.path === childRoute
}
</script>

<template>
  <aside
    :class="[
      'fixed top-0 left-0 h-full bg-white border-r border-gray-200 z-30 flex flex-col transition-all duration-200 ease-in-out',
      collapsed ? 'w-16' : 'w-64',
    ]"
  >
    <!-- Logo: full Parify logo wanneer open, alleen het 'P'-favicon
         wanneer collapsed. Geen toggle in deze rij — die staat als
         losse rij hieronder zodat het logo de volle breedte krijgt. -->
    <div class="flex items-center h-14 px-3 border-b border-gray-100">
      <div v-if="!collapsed" class="flex items-center flex-1 min-w-0">
        <img src="/PARIFY_logo_SVG.svg" alt="Parify" class="h-10" />
      </div>
      <div v-else class="flex-1 flex justify-center">
        <img src="/favicon.svg" alt="Parify" class="h-8 w-8 rounded" />
      </div>
    </div>

    <!-- Toggle als eigen rij direct onder het logo. Zo blijft hij
         altijd op dezelfde plek staan, ongeacht open/collapsed. -->
    <div
      :class="[
        'flex border-b border-gray-100 px-2 py-2',
        collapsed ? 'justify-center' : 'justify-end',
      ]"
    >
      <button
        @click="toggle"
        class="p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
        :title="collapsed ? 'Menu uitklappen' : 'Menu inklappen'"
        :aria-label="collapsed ? 'Menu uitklappen' : 'Menu inklappen'"
      >
        <PanelLeftOpen v-if="collapsed" :size="20" />
        <PanelLeftClose v-else :size="20" />
      </button>
    </div>

    <!-- Navigation sections -->
    <nav class="flex-1 py-3 overflow-y-auto">
      <template v-for="(section, sIdx) in sections" :key="section.title">
        <!-- Section-titles ("Overzicht", "Documenten") zijn bewust
             weggelaten: ze voegen geen navigatie-waarde toe en
             vergroten de visuele ruis. De groepering blijft zichtbaar
             via een subtiele scheidingslijn tussen secties. -->
        <div :class="sIdx > 0 ? 'border-t border-gray-100 pt-3 mt-3' : ''">
          <ul class="space-y-0.5 px-2">
            <li v-for="item in section.items" :key="item.route" class="relative group">
              <!-- Action item (button that emits event) -->
              <button
                v-if="item.action"
                type="button"
                :class="[
                  'w-full flex items-center gap-3 rounded-lg transition-colors',
                  collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2',
                  'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                ]"
                @click="emit('item-action', item.action)"
              >
                <span class="relative shrink-0 flex items-center">
                  <component :is="item.icon" :size="20" />
                </span>
                <span v-if="!collapsed" class="text-sm font-medium truncate">
                  {{ item.label }}
                </span>
              </button>
              <!-- Navigation item (router-link) -->
              <router-link
                v-else
                :to="item.route"
                :title="item.tooltip"
                :class="[
                  'flex items-center gap-3 rounded-lg transition-colors',
                  collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2',
                  isActive(item.route)
                    ? 'bg-primary text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                ]"
              >
                <!-- Icoon met optioneel een groen status-rondje
                     rechtsboven; wrapper is nodig zodat we de dot
                     absoluut kunnen positioneren zonder layout-shift
                     in de flex-rij. -->
                <span class="relative shrink-0 flex items-center">
                  <component :is="item.icon" :size="20" />
                  <span
                    v-if="item.dotBadge && item.dotBadge > 0"
                    class="absolute -top-1 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-success text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white"
                    :aria-label="`${item.dotBadge} in behandeling`"
                  >
                    {{ item.dotBadge }}
                  </span>
                </span>

                <span v-if="!collapsed" class="text-sm font-medium truncate">
                  {{ item.label }}
                </span>
                <span
                  v-if="item.badge && !collapsed"
                  :class="[
                    'ml-auto text-xs px-1.5 py-0.5 rounded-full',
                    isActive(item.route)
                      ? 'bg-white/20 text-white'
                      : 'bg-gray-100 text-gray-500',
                  ]"
                >
                  {{ item.badge }}
                </span>
              </router-link>
              <!-- Tooltip bij collapsed -->
              <div
                v-if="collapsed"
                class="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1.5 bg-gray-900 text-white text-xs rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50"
              >
                {{ item.label }}
              </div>

              <!-- Sub-items (children) — alleen zichtbaar als parent actief is en sidebar niet collapsed -->
              <ul
                v-if="item.children && item.children.length > 0 && isActive(item.route) && !collapsed"
                class="mt-1 ml-7 space-y-0.5"
              >
                <li v-for="child in item.children" :key="child.route" class="relative group/child">
                  <router-link
                    :to="child.route"
                    :class="[
                      'flex items-center justify-between gap-2 px-3 py-1.5 rounded-md text-sm transition-colors',
                      isChildActive(child.route)
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                    ]"
                  >
                    <span class="truncate">{{ child.label }}</span>
                    <button
                      v-if="child.dismissable"
                      type="button"
                      class="p-0.5 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors"
                      @click.prevent.stop="emit('dismiss-child', item.route, child.route)"
                    >
                      <X :size="12" />
                    </button>
                  </router-link>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </template>
    </nav>

    <!-- Avatar + Menu at bottom -->
    <div class="border-t border-gray-100 p-2 relative">
      <button
        @click="avatarMenuOpen = !avatarMenuOpen"
        :class="[
          'w-full flex items-center gap-3 rounded-lg transition-colors cursor-pointer',
          collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2',
          avatarMenuOpen ? 'bg-gray-100' : 'hover:bg-gray-100',
        ]"
      >
        <div class="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-semibold shrink-0">
          {{ userInitials || 'U' }}
        </div>
        <template v-if="!collapsed">
          <div class="flex-1 text-left min-w-0">
            <div class="text-sm font-medium text-gray-900 truncate">{{ userName || 'Gebruiker' }}</div>
            <div class="text-xs text-gray-500 truncate">{{ userRole || '' }}</div>
          </div>
          <ChevronUp :size="14" class="text-gray-400 shrink-0" />
        </template>
      </button>

      <!-- Tooltip when collapsed -->
      <div
        v-if="collapsed && !avatarMenuOpen"
        class="absolute left-full bottom-2 ml-2 px-2.5 py-1.5 bg-gray-900 text-white text-xs rounded-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50"
      >
        {{ userName }}
      </div>

      <!-- Popover menu (opens upward) -->
      <div
        v-if="avatarMenuOpen"
        :class="[
          'absolute bottom-full mb-2 bg-white rounded-lg border border-gray-200 shadow-lg overflow-hidden z-50',
          collapsed ? 'left-2 w-56' : 'left-2 right-2',
        ]"
      >
        <!-- User info -->
        <div class="px-4 py-3 border-b border-gray-100">
          <div class="text-sm font-medium text-gray-900">{{ userName }}</div>
          <div class="text-xs text-gray-500">{{ userEmail }}</div>
          <div class="text-xs text-gray-500 mt-0.5">Rol: {{ userRole }}</div>
        </div>
        <!-- Mijn profiel -->
        <button
          class="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer border-b border-gray-100"
          @click="emit('open-profile'); avatarMenuOpen = false"
        >
          <Settings :size="16" class="text-gray-400" />
          Mijn profiel
        </button>
        <!-- Admin items -->
        <template v-if="isAdmin">
          <router-link
            to="/portal/contactpersonen"
            class="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
            @click="avatarMenuOpen = false"
          >
            <Settings :size="16" class="text-gray-400" />
            Contactpersonen beheren
          </router-link>
          <router-link
            to="/portal/bedrijfsgegevens"
            class="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 border-b border-gray-100"
            @click="avatarMenuOpen = false"
          >
            <Building2 :size="16" class="text-gray-400" />
            Bedrijfsgegevens
          </router-link>
        </template>
        <!-- Always visible -->
        <button
          class="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer border-t border-gray-100"
          @click="emit('logout'); avatarMenuOpen = false"
        >
          <LogOut :size="16" class="text-gray-400" />
          Uitloggen
        </button>
      </div>

      <!-- Click outside to close -->
      <div
        v-if="avatarMenuOpen"
        class="fixed inset-0 z-40"
        @click="avatarMenuOpen = false"
      />
    </div>
  </aside>
</template>
