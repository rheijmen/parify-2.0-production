<script setup lang="ts">
import { computed } from 'vue'
import { useMockDataStore } from '@/stores/mock-data'
import { mockUsers } from '@/mock/users'
import PButton from '@/components/ui/PButton.vue'
import PBadge from '@/components/ui/PBadge.vue'
import PCompanyTag from '@/components/ui/PCompanyTag.vue'
import PKpiCard from '@/components/dashboard/PKpiCard.vue'
import { Building2, Users, FileText, Plus, Package } from 'lucide-vue-next'

const data = useMockDataStore()

const tenantUserCount = computed(() => mockUsers.length)
const tenantAvpCount = computed(() => data.avps.length)

const maintecUsers = computed(() => mockUsers.filter(u => u.company === 'maintec').length)
const tecforceUsers = computed(() => mockUsers.filter(u => u.company === 'tecforce').length)
</script>

<template>
  <div>
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-lg font-semibold text-gray-900">Tenant Beheer</h2>
        <p class="text-sm text-gray-500 mt-0.5">Overzicht en beheer van alle tenants op het platform</p>
      </div>
      <PButton>
        <Plus :size="16" />
        Nieuwe tenant
      </PButton>
    </div>

    <!-- Stats row -->
    <div class="grid grid-cols-3 gap-4 mb-8">
      <PKpiCard title="Totaal tenants" :value="1" :icon="Building2" color="primary" />
      <PKpiCard title="Totaal gebruikers" :value="tenantUserCount" :icon="Users" color="success" />
      <PKpiCard title="Totaal AVPs" :value="tenantAvpCount" :icon="FileText" color="info" />
    </div>

    <!-- Tenant cards -->
    <div class="space-y-4">
      <!-- TecqGroep Tenant Card -->
      <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div class="p-6">
          <div class="flex items-start justify-between">
            <div class="flex items-start gap-4">
              <div class="w-12 h-12 rounded-lg bg-primary flex items-center justify-center shrink-0">
                <Building2 :size="24" class="text-white" />
              </div>
              <div>
                <h3 class="text-base font-semibold text-gray-900">TecqGroep</h3>
                <p class="text-sm text-gray-500 mt-0.5">Hoofdtenant voor Maintec en Tecforce</p>
                <div class="flex items-center gap-2 mt-2">
                  <PCompanyTag company="maintec">Maintec</PCompanyTag>
                  <PCompanyTag company="tecforce">Tecforce</PCompanyTag>
                </div>
              </div>
            </div>
            <PBadge variant="success" label="Actief" icon="active" />
          </div>

          <div class="grid grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100">
            <div>
              <p class="text-xs text-gray-500 uppercase tracking-wide font-medium">Gebruikers</p>
              <p class="text-lg font-semibold text-gray-900 mt-1">{{ tenantUserCount }}</p>
              <p class="text-xs text-gray-400 mt-0.5">{{ maintecUsers }} Maintec, {{ tecforceUsers }} Tecforce</p>
            </div>
            <div>
              <p class="text-xs text-gray-500 uppercase tracking-wide font-medium">Actieve AVPs</p>
              <p class="text-lg font-semibold text-gray-900 mt-1">{{ data.stats.activeAvps }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500 uppercase tracking-wide font-medium">Klanten</p>
              <p class="text-lg font-semibold text-gray-900 mt-1">{{ data.stats.totalCustomers }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500 uppercase tracking-wide font-medium">Aangemaakt</p>
              <p class="text-lg font-semibold text-gray-900 mt-1">jan 2025</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty state placeholder -->
      <div class="bg-white rounded-lg border-2 border-dashed border-gray-200 p-8 text-center">
        <div class="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center mx-auto mb-3">
          <Package :size="24" class="text-gray-400" />
        </div>
        <h4 class="text-sm font-medium text-gray-500">Toekomstige tenants</h4>
        <p class="text-xs text-gray-400 mt-1">Voeg nieuwe tenants toe om het platform uit te breiden.</p>
        <PButton variant="secondary" class="mt-4">
          <Plus :size="16" />
          Tenant toevoegen
        </PButton>
      </div>
    </div>
  </div>
</template>
