<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import TasksDraftsHeader from '@/components/tasks/TasksDraftsHeader.vue'
import UiConfirmModal from '@/components/ui/UiConfirmModal.vue'
import UiPaginationControls from '@/components/ui/UiPaginationControls.vue'
import UiPlaceholderPanel from '@/components/ui/UiPlaceholderPanel.vue'
import UiSubmitButton from '@/components/ui/UiSubmitButton.vue'
import UiTaskCard from '@/components/ui/UiTaskCard.vue'
import { useDraftTasksList } from '@/composables/useDraftTasksList.js'
import TaskPageShell from '@/views/tasks/TaskPageShell.vue'

const router = useRouter()
const {
  draftCards,
  loading,
  sort,
  order,
  sortOptions,
  orderItems,
  publishDraft,
  deleteDraft,
  submittingDraftId,
  deletingDraftId,
  pagination,
  hasNextPage,
  hasPrevPage,
  nextPage,
  prevPage,
} = useDraftTasksList()

const publishConfirmOpen = ref(false)
const selectedPublishDraftId = ref(null)

const deleteConfirmOpen = ref(false)
const selectedDeleteDraftId = ref(null)

const draftActionBusy = computed(() => submittingDraftId.value !== null || deletingDraftId.value !== null)

const selectedPublishDraft = computed(
  () => draftCards.value.find((x) => x.id === selectedPublishDraftId.value) || null,
)
const publishConfirmDescription = computed(() =>
  selectedPublishDraft.value
    ? `Черновик «${selectedPublishDraft.value.title}» будет опубликован и появится в отправленных задачах.`
    : 'Черновик будет опубликован.',
)

const selectedDeleteDraft = computed(
  () => draftCards.value.find((x) => x.id === selectedDeleteDraftId.value) || null,
)
const deleteConfirmDescription = computed(() =>
  selectedDeleteDraft.value
    ? `Черновик «${selectedDeleteDraft.value.title}» будет удалён без возможности восстановления.`
    : 'Черновик будет удалён без возможности восстановления.',
)

function onEditDraft(id) {
  void router.push({ name: 'TaskDraftEdit', params: { id: String(id) } })
}

/**
 * @param {object} t
 */
function onOpenDraftDetail(t) {
  void router.push({ name: 'TaskDraftDetails', params: { id: String(t.id) } })
}

function onAskPublish(id) {
  selectedPublishDraftId.value = id
  publishConfirmOpen.value = true
}

async function onConfirmPublish() {
  if (selectedPublishDraftId.value == null) return
  const ok = await publishDraft(selectedPublishDraftId.value)
  if (ok) {
    publishConfirmOpen.value = false
    selectedPublishDraftId.value = null
  }
}

function onAskDelete(id) {
  selectedDeleteDraftId.value = id
  deleteConfirmOpen.value = true
}

async function onConfirmDelete() {
  if (selectedDeleteDraftId.value == null) return
  const ok = await deleteDraft(selectedDeleteDraftId.value)
  if (ok) {
    deleteConfirmOpen.value = false
    selectedDeleteDraftId.value = null
  }
}
</script>

<template>
  <TaskPageShell
    title="Черновики"
    description="Отложенные задачи до отправки. Черновики не попадают во входящие и отправленные."
  >
    <TasksDraftsHeader
      v-model:sort="sort"
      v-model:order="order"
      :sort-options="sortOptions"
      :order-items="orderItems"
    />

    <section v-if="loading" class="grid gap-4" aria-label="Загрузка черновиков">
      <div v-for="i in 3" :key="i" class="skeleton h-44 w-full rounded-2xl" />
    </section>

    <section v-else-if="draftCards.length" class="grid gap-4" aria-label="Список черновиков">
      <UiTaskCard
        v-for="task in draftCards"
        :key="task.id"
        :task="task"
        :assignee="task.assignee"
        :show-status="false"
        attachments-presentation="count"
        open-detail-affordance
        @open-detail="onOpenDraftDetail"
      >
        <template #actions>
          <div class="mt-1 flex flex-wrap gap-2">
            <UiSubmitButton type="button" variant="outline" size="sm" :disabled="draftActionBusy" @click="onEditDraft(task.id)">
              Редактировать
            </UiSubmitButton>
            <UiSubmitButton
              type="button"
              variant="primary"
              size="sm"
              :loading="submittingDraftId === task.id"
              :disabled="draftActionBusy"
              @click="onAskPublish(task.id)"
            >
              Опубликовать
            </UiSubmitButton>
            <UiSubmitButton
              type="button"
              variant="danger"
              size="sm"
              :loading="deletingDraftId === task.id"
              :disabled="draftActionBusy"
              @click="onAskDelete(task.id)"
            >
              Удалить
            </UiSubmitButton>
          </div>
        </template>
      </UiTaskCard>
    </section>

    <UiPlaceholderPanel
      v-else
      title="Черновиков пока нет"
      description="Сохраните задачу как черновик на странице создания — она появится в этом списке."
      label="Пустой список черновиков"
      min-height-class="min-h-[10rem]"
    />

    <UiPaginationControls
      v-if="!loading && pagination.totalPages > 1"
      :page="pagination.page"
      :total-pages="pagination.totalPages"
      :total="pagination.total"
      :has-next="hasNextPage"
      :has-prev="hasPrevPage"
      :loading="loading"
      @next="nextPage"
      @prev="prevPage"
    />

    <UiConfirmModal
      v-model="publishConfirmOpen"
      title="Опубликовать черновик?"
      :description="publishConfirmDescription"
      confirm-text="Опубликовать"
      cancel-text="Отмена"
      :loading="submittingDraftId !== null"
      @confirm="onConfirmPublish"
    />

    <UiConfirmModal
      v-model="deleteConfirmOpen"
      title="Удалить черновик?"
      :description="deleteConfirmDescription"
      confirm-text="Удалить"
      cancel-text="Отмена"
      confirm-variant="danger"
      :loading="deletingDraftId !== null"
      @confirm="onConfirmDelete"
    />
  </TaskPageShell>
</template>
