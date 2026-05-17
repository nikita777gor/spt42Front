<script setup>
import { computed, useId } from 'vue'

const props = defineProps({
  label: {
    type: String,
    default: '',
  },
  error: {
    type: String,
    default: '',
  },
  /** Явный id для связи label/control; иначе генерируется. */
  controlId: {
    type: String,
    default: '',
  },
})

const autoId = useId()
const resolvedId = computed(() => props.controlId || autoId)
</script>

<template>
  <div class="form-control flex w-full min-w-0 flex-col gap-1.5">
    <div v-if="label" class="label min-h-0 w-full justify-start p-0">
      <label class="label-text block w-full text-sm font-medium leading-snug text-base-content" :for="resolvedId">{{
        label
      }}</label>
    </div>
    <div class="min-w-0 w-full">
      <slot :id="resolvedId" />
    </div>
    <p v-if="error" class="min-h-0 w-full text-sm leading-snug text-error">
      {{ error }}
    </p>
  </div>
</template>
