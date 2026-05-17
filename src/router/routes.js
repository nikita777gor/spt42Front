export const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { guestOnly: true },
  },
  {
    path: '/',
    redirect: { name: 'TasksAll' },
  },
  {
    path: '/tasks',
    meta: { requiresAuth: true },
    component: () => import('@/views/tasks/TasksRouteView.vue'),
    redirect: { name: 'TasksAll' },
    children: [
      {
        path: 'inbox',
        meta: { requiresAuth: true },
        component: () => import('@/views/tasks/Tasks.vue'),
        redirect: { name: 'TasksAll' },
        children: [
          {
            path: 'all',
            name: 'TasksAll',
            meta: { requiresAuth: true },
            component: () => import('@/views/tasks/TasksAll.vue'),
          },
          {
            path: 'active',
            name: 'TasksActive',
            meta: { requiresAuth: true },
            component: () => import('@/views/tasks/TasksActive.vue'),
          },
          {
            path: 'taken',
            name: 'TasksTaken',
            meta: { requiresAuth: true },
            component: () => import('@/views/tasks/TasksTaken.vue'),
          },
          {
            path: 'completed',
            name: 'TasksCompleted',
            meta: { requiresAuth: true },
            component: () => import('@/views/tasks/TasksCompleted.vue'),
          },
          {
            path: 'cancelled',
            name: 'TasksCancelled',
            meta: { requiresAuth: true },
            component: () => import('@/views/tasks/TasksCancelled.vue'),
          },
        ],
      },
      {
        path: 'sent',
        name: 'TasksSent',
        meta: { requiresAuth: true },
        component: () => import('@/views/tasks/TasksSent.vue'),
      },
      {
        path: 'sent/:id/edit',
        name: 'TaskSentEdit',
        meta: { requiresAuth: true },
        component: () => import('@/views/tasks/TaskSentEdit.vue'),
      },
      {
        path: 'sent/:id',
        name: 'TaskSentDetails',
        meta: { requiresAuth: true },
        component: () => import('@/views/tasks/TaskSentDetails.vue'),
      },
      {
        path: 'drafts',
        name: 'TasksDrafts',
        meta: { requiresAuth: true },
        component: () => import('@/views/tasks/TasksDrafts.vue'),
      },
      {
        path: 'drafts/:id/edit',
        name: 'TaskDraftEdit',
        meta: { requiresAuth: true },
        component: () => import('@/views/tasks/TaskDraftEdit.vue'),
      },
      {
        path: 'drafts/:id',
        name: 'TaskDraftDetails',
        meta: { requiresAuth: true },
        component: () => import('@/views/tasks/TaskDraftDetails.vue'),
      },
      {
        path: 'new',
        name: 'TaskNew',
        meta: { requiresAuth: true },
        component: () => import('@/views/tasks/TasksNew.vue'),
      },
      {
        path: 'inbox/task/:id',
        name: 'TaskInboxDetails',
        meta: { requiresAuth: true },
        component: () => import('@/views/tasks/TaskInboxDetails.vue'),
      },
    ],
  },
  {
    path: '/settings',
    name: 'Settings',
    meta: { requiresAuth: true },
    component: () => import('@/views/settings/Settings.vue'),
  },
  {
    path: '/notifications',
    name: 'Notifications',
    meta: { requiresAuth: true },
    component: () => import('@/views/notifications/Notifications.vue'),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'PageNotFound',
    component: () => import('@/views/errors/PageNotFound.vue'),
  },
]
