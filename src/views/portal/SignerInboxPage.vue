<!--
  SignerInboxPage — mock 3-pane inbox-view voor de magic-link-demo.

  Layout:
   - Linker rail: statische mailbox-folders.
   - Mid pane: ongelezen Susanna-mail bovenaan + 3 dummy-mails.
   - Right pane: lege placeholder tot de Susanna-mail wordt geopend;
     daarna de mail-body met magic-link.

  Gedrag:
   - Klik op de Susanna-mail toont de body en markeert hem als gelezen.
   - Klik op "Open het AVP-rapport ter ondertekening" triggert
     `enterAsSigner()` (zet viewAsSigner=true + log-event) en navigeert
     naar /portal/smart-form/report.

  De banner bovenaan maakt expliciet dat dit een demo-preview is — in
  productie zou Tonnie deze pagina nooit zien (hij ontvangt een echte
  e-mail), maar voor de chat-demo geeft dit Susanna inzicht in de
  signer-flow zonder van account te wisselen.
-->
<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Inbox, Send, FileText, Trash2, Star, Mail } from 'lucide-vue-next'
import { useSmartFormStore } from '@/stores/smart-form'

import PStepMessage from '@/components/ui/PStepMessage.vue'
import PButton from '@/components/ui/PButton.vue'

const router = useRouter()
const store = useSmartFormStore()

// ─── Mailbox-folders (statisch) ──────────────────────────────────

const folders = [
  { label: 'Inbox', icon: Inbox, count: 4, active: true },
  { label: 'Verzonden', icon: Send, count: 0, active: false },
  { label: 'Concepten', icon: FileText, count: 1, active: false },
  { label: 'Met ster', icon: Star, count: 0, active: false },
  { label: 'Prullenbak', icon: Trash2, count: 0, active: false },
]

// ─── Mails (3-5 dummies + Susanna-magic-link bovenaan) ──────────

interface MailItem {
  id: string
  from: string
  subject: string
  snippet: string
  time: string
  unread: boolean
  isMagicLink: boolean
}

const susannaTime =
  store.activityLog.find((e) => e.type === 'request-sent')?.at ??
  new Date().toISOString()

function formatTime(at: string): string {
  try {
    const d = new Date(at)
    return d.toLocaleString('nl-NL', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return at
  }
}

const mails = ref<MailItem[]>([
  {
    id: 'avp-magic',
    from: 'Susanna Linker',
    subject: 'Akkoord nodig op AVP ABC Metaal B.V.',
    snippet:
      'Susanna Linker heeft het Arbeidsvoorwaardenprofiel ingevuld via Parify…',
    time: formatTime(susannaTime),
    unread: true,
    isMagicLink: true,
  },
  {
    id: 'm-2',
    from: 'KvK',
    subject: 'Jaarrekening deponeren — herinnering',
    snippet:
      'Vergeet niet de jaarrekening 2025 voor 31 augustus 2026 te deponeren.',
    time: '31 jul 09:42',
    unread: false,
    isMagicLink: false,
  },
  {
    id: 'm-3',
    from: 'PMT — Pensioenfonds',
    subject: 'Premiebrief 2026',
    snippet: 'Vanaf 1 januari 2026 gelden de nieuwe premies voor PMT-deelnemers.',
    time: '28 jul 16:11',
    unread: false,
    isMagicLink: false,
  },
  {
    id: 'm-4',
    from: 'Belastingdienst',
    subject: 'Aangifte loonheffing juli 2026',
    snippet: 'Uw aangifte over juli is succesvol ontvangen.',
    time: '27 jul 11:03',
    unread: false,
    isMagicLink: false,
  },
  {
    id: 'm-5',
    from: 'Marit Hendriks',
    subject: 'Re: Q3-overleg planning',
    snippet:
      'Tonnie, vrijdag 15:00 lukt mij goed. Stuur jij de uitnodiging?',
    time: '26 jul 14:55',
    unread: false,
    isMagicLink: false,
  },
])

// ─── Selected mail ────────────────────────────────────────────────

const selectedId = ref<string | null>(null)
const selectedMail = ref<MailItem | null>(null)

function openMail(mail: MailItem) {
  selectedId.value = mail.id
  selectedMail.value = mail
  if (mail.unread) {
    mail.unread = false
  }
}

function openMagicLink() {
  store.enterAsSigner()
  router.push('/portal/smart-form/report')
}
</script>

<template>
  <div class="space-y-4">
    <!-- Demo-context banner — maakt duidelijk dat dit Tonnie's
         inbox is, niet die van Susanna. -->
    <PStepMessage
      tone="info"
      title="Demo-preview: Tonnie&apos;s inbox"
      description="Dit is een mock-inbox die laat zien wat de tekenaar ontvangt. Klik op de mail van Susanna en daarna op de magic-link om de signer-flow te starten."
      :dismissable="false"
    />

    <header>
      <h1 class="text-2xl font-bold text-gray-900">Inbox</h1>
      <p class="text-sm text-gray-500 mt-1">
        Tonnie van Dalen — t.van.dalen@abcmetaalbv.nl
      </p>
    </header>

    <!-- 3-pane layout -->
    <div
      class="bg-white border border-gray-200 rounded-lg overflow-hidden grid grid-cols-[200px_320px_1fr] min-h-[640px]"
    >
      <!-- Linker rail — folders -->
      <aside class="border-r border-gray-200 bg-gray-50 py-3">
        <ul class="space-y-1 px-2">
          <li
            v-for="folder in folders"
            :key="folder.label"
            :class="[
              'flex items-center justify-between gap-2 px-3 py-2 rounded-md text-sm cursor-default',
              folder.active
                ? 'bg-white text-gray-900 font-medium border border-gray-200'
                : 'text-gray-600 hover:bg-white',
            ]"
          >
            <span class="flex items-center gap-2">
              <component :is="folder.icon" :size="14" />
              {{ folder.label }}
            </span>
            <span
              v-if="folder.count > 0"
              class="text-xs text-gray-400 tabular-nums"
            >
              {{ folder.count }}
            </span>
          </li>
        </ul>
      </aside>

      <!-- Mid pane — mail-lijst -->
      <section class="border-r border-gray-200 overflow-y-auto">
        <ul class="divide-y divide-gray-100">
          <li
            v-for="mail in mails"
            :key="mail.id"
            :class="[
              'px-4 py-3 cursor-pointer hover:bg-gray-50',
              selectedId === mail.id ? 'bg-blue-50' : '',
            ]"
            @click="openMail(mail)"
          >
            <div class="flex items-center gap-2 mb-0.5">
              <span
                v-if="mail.unread"
                class="w-2 h-2 rounded-full bg-primary flex-shrink-0"
                aria-label="Ongelezen"
              />
              <span
                :class="[
                  'text-sm truncate',
                  mail.unread ? 'font-semibold text-gray-900' : 'text-gray-700',
                ]"
              >
                {{ mail.from }}
              </span>
              <span class="ml-auto text-xs text-gray-400 flex-shrink-0">
                {{ mail.time }}
              </span>
            </div>
            <div
              :class="[
                'text-sm truncate',
                mail.unread ? 'font-medium text-gray-900' : 'text-gray-700',
              ]"
            >
              {{ mail.subject }}
            </div>
            <div class="text-xs text-gray-500 truncate mt-0.5">
              {{ mail.snippet }}
            </div>
          </li>
        </ul>
      </section>

      <!-- Right pane — mail-body -->
      <section class="p-6 overflow-y-auto">
        <div
          v-if="!selectedMail"
          class="h-full flex items-center justify-center text-center text-sm text-gray-400"
        >
          <div>
            <Mail :size="36" class="mx-auto mb-3 text-gray-300" />
            Selecteer een bericht om het te lezen
          </div>
        </div>

        <article v-else>
          <header class="border-b border-gray-100 pb-4 mb-4">
            <h2 class="text-lg font-semibold text-gray-900">
              {{ selectedMail.subject }}
            </h2>
            <div class="text-xs text-gray-500 mt-1">
              <span class="font-medium text-gray-700">{{ selectedMail.from }}</span>
              <span class="mx-1">·</span>
              <span>{{ selectedMail.time }}</span>
            </div>
          </header>

          <div
            v-if="selectedMail.isMagicLink"
            class="text-sm text-gray-700 leading-relaxed space-y-3"
          >
            <p>Beste Tonnie,</p>
            <p>
              Susanna Linker heeft het Arbeidsvoorwaardenprofiel (AVP) van ABC
              Metaal B.V. via Parify ingevuld. Als tekenbevoegde van ABC Metaal
              vragen we je om dit profiel te bekijken en goed te keuren.
            </p>
            <p>
              Het AVP is in lijn met de laatste versie van het Standaard
              Uitvraag Gelijkwaardig Belonen (SUGB v2.1.0).
            </p>
            <div class="py-3">
              <PButton variant="primary" @click="openMagicLink">
                Open het AVP-rapport ter ondertekening
              </PButton>
            </div>
            <p class="text-xs text-gray-500">
              Vragen? Neem contact op met Susanna of bekijk de Parify-helpdesk.
            </p>
          </div>

          <div v-else class="text-sm text-gray-700 leading-relaxed">
            {{ selectedMail.snippet }}
          </div>
        </article>
      </section>
    </div>
  </div>
</template>
