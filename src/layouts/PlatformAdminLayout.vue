<script setup lang="ts">
import PMinWidthGuard from '@/components/layout/PMinWidthGuard.vue'
import PSidebar from '@/components/layout/PSidebar.vue'
import PTopbar from '@/components/layout/PTopbar.vue'
import PFooter from '@/components/layout/PFooter.vue'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { useRouter } from 'vue-router'
import { roleLabels } from '@/types'

const auth = useAuthStore()
const ui = useUiStore()
const router = useRouter()

const roleName = auth.currentRole ? roleLabels[auth.currentRole] : ''

function switchRole() {
  auth.logout()
  router.push('/login')
}

function logout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen">
    <PMinWidthGuard />
    <PSidebar
      :sections="auth.sidebarSections"
      :collapsed="ui.sidebarCollapsed"
      :user-name="auth.displayName"
      :user-initials="auth.initials"
      :user-email="auth.currentUser?.email"
      :user-role="roleName"
      :is-admin="false"
      @update:collapsed="ui.sidebarCollapsed = $event"
      @switch-role="switchRole"
      @logout="logout"
    />
    <PTopbar
      title="Parify Platform"
      :sidebar-collapsed="ui.sidebarCollapsed"
    />
    <PFooter :sidebar-collapsed="ui.sidebarCollapsed" />

    <main
      :class="[
        'pt-14 pb-16 transition-all duration-200',
        ui.sidebarCollapsed ? 'ml-16' : 'ml-64',
      ]"
    >
      <div class="p-6">
        <router-view />
      </div>
    </main>
  </div>
</template>
