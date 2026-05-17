<script setup>
import { RouterView } from 'vue-router'

import TasksInboxHeader from '@/components/tasks/TasksInboxHeader.vue'
import TasksInboxKanban from '@/views/tasks/TasksInboxKanban.vue'
import { useTasksViewStore } from '@/stores/tasksView.js'

const tasksView = useTasksViewStore()
</script>

<template>
  <div class="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
    <TasksInboxHeader />

    <RouterView v-if="tasksView.displayMode === 'list'" />
    <TasksInboxKanban v-else />
  </div>
</template>
