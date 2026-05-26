<script setup lang="ts">
defineProps<{
  sidebarCollapsed?: boolean
}>()
</script>

<template>
  <!-- Colored bar strips above footer -->
  <div
    :class="[
      'fixed bottom-0 right-0 z-20 transition-all duration-200',
      sidebarCollapsed ? 'left-16' : 'left-64',
    ]"
  >
    <!-- Orange outer strip -->
    <div class="h-1.5 bg-[#ff8902]" />
    <!-- Red middle strip -->
    <div class="h-1.5 bg-[#e63c31]" />
    <!-- Blue footer -->
    <footer class="h-12 bg-primary flex items-center justify-between px-8">
      <span class="text-xs font-light text-white/70">Parify v2.0.0</span>

      <div class="flex items-center gap-8">
        <span class="text-xs font-light text-white/70">&copy; 2026 Powered by TecqGroep</span>
        <div class="flex items-center gap-6">
          <a href="https://tecqgroep.com/" target="_blank" rel="noopener noreferrer" class="hover:opacity-80 transition-opacity">
            <img src="/tecqgroep-logo.png" alt="TecqGroep" class="h-[26px]" />
          </a>
          <a href="https://maintec.nl/" target="_blank" rel="noopener noreferrer" class="hover:opacity-80 transition-opacity">
            <img src="/maintec-logo.png" alt="Maintec" class="h-[18px]" />
          </a>
          <a href="https://tecforce.nl/" target="_blank" rel="noopener noreferrer" class="hover:opacity-80 transition-opacity">
            <img src="/tecforce-logo.png" alt="Tecforce" class="h-[28px]" />
          </a>
        </div>
      </div>
    </footer>
  </div>
</template>
