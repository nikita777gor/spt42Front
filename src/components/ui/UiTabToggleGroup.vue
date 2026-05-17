<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

import UiPillGroup from '@/components/ui/UiPillGroup.vue'

/**
 * Универсальная группа переключателей в одном «pill»-треке.
 * Для сегментов и табов в приложении используйте этот компонент (и прочие `Ui*`), не дублируйте разметку.
 *
 * - `navigation` + `activeKey` — RouterLink по полю `to` у каждого элемента.
 * - иначе — кнопки и `v-model` по `value` элемента.
 *
 * - `appearance="text"` — видимые подписи, широкий трек.
 * - `appearance="icon"` — круглые кнопки; контент через слот `#item="{ item }"`.
 *
 * @typedef {{ value?: string | symbol, key?: string | symbol, label: string, ariaLabel?: string, to?: import('vue-router').RouteLocationRaw, title?: string }} TabToggleItem
 */

const props = defineProps({
  items: {
    type: Array,
    required: true,
  },
  ariaLabel: {
    type: String,
    required: true,
  },
  appearance: {
    type: String,
    default: 'text',
    validator: (v) => ['text', 'icon'].includes(v),
  },
  navigation: {
    type: Boolean,
    default: false,
  },
  activeKey: {
    type: [String, Symbol],
    default: undefined,
  },
  trackClass: {
    type: String,
    default: '',
  },
  gap: {
    type: Boolean,
    default: undefined,
  },
})

const model = defineModel({
  type: [String, Symbol],
  required: false,
})

const normalizedItems = computed(() =>
  props.items.map((raw) => {
    const o = /** @type {TabToggleItem} */ (raw)
    const value = o.value ?? o.key
    return {
      value,
      label: o.label,
      ariaLabel: o.ariaLabel ?? o.label,
      to: o.to,
      title: o.title,
    }
  }),
)

const pillLayout = computed(() => (props.appearance === 'text' ? 'block' : 'inline'))

const useGap = computed(() => props.gap ?? props.appearance === 'icon')

const resolvedTrackClass = computed(() => {
  if (props.trackClass) return props.trackClass
  return props.appearance === 'text' ? 'lg:max-w-5xl' : ''
})

function isActive(item) {
  if (props.navigation) {
    return props.activeKey === item.value
  }
  return model.value === item.value
}

function textClass(active) {
  return [
    'min-w-0 flex-1 cursor-pointer truncate rounded-full px-3 py-2.5 text-center text-sm font-medium transition-all duration-200 sm:min-w-[6.75rem] sm:px-3',
    active
      ? 'bg-primary text-primary-content shadow-md ring-1 ring-primary/40'
      : 'text-base-content/70 hover:bg-base-100/80 hover:text-base-content',
  ]
}

function iconClass(active) {
  return [
    'inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 transition-all duration-200',
    active
      ? 'bg-primary text-primary-content shadow-md ring-1 ring-primary/40'
      : 'bg-transparent text-base-content/70 hover:bg-base-100/80 hover:text-base-content',
  ]
}

function itemClass(active) {
  return props.appearance === 'text' ? textClass(active) : iconClass(active)
}

function onButtonClick(item) {
  model.value = item.value
}
</script>

<template>
  <UiPillGroup
    role="tablist"
    :aria-label="ariaLabel"
    :layout="pillLayout"
    :root-class="resolvedTrackClass"
    :gap="useGap"
  >
    <template v-for="item in normalizedItems" :key="String(item.value)">
      <RouterLink
        v-if="navigation && item.to != null"
        :to="item.to"
        role="tab"
        :aria-label="item.ariaLabel"
        :aria-selected="isActive(item)"
        :class="itemClass(isActive(item))"
        :title="item.title"
      >
        <template v-if="appearance === 'icon'">
          <span class="sr-only">{{ item.label }}</span>
          <slot name="item" :item="item" />
        </template>
        <template v-else>
          {{ item.label }}
        </template>
      </RouterLink>

      <button
        v-else
        type="button"
        role="tab"
        :aria-label="item.ariaLabel"
        :aria-selected="isActive(item)"
        :title="item.title ?? item.ariaLabel"
        :class="itemClass(isActive(item))"
        @click="onButtonClick(item)"
      >
        <template v-if="appearance === 'icon'">
          <span class="sr-only">{{ item.label }}</span>
          <slot name="item" :item="item" />
        </template>
        <template v-else>
          {{ item.label }}
        </template>
      </button>
    </template>
  </UiPillGroup>
</template>
