import { assertOkData } from '@/api/apiEnvelope.js'
import { ApiError } from '@/api/apiError.js'
import { parseAxiosApiError } from '@/api/parseAxiosApiError.js'
import { http } from '@/api/http.js'

/**
 * @typedef {import('@/types/tasks.js').CreateTaskPayload} CreateTaskPayload
 * @typedef {import('@/types/tasks.js').TaskDraftQuery} TaskDraftQuery
 * @typedef {import('@/types/tasks.js').CreatedTasksQuery} CreatedTasksQuery
 * @typedef {import('@/types/tasks.js').InboxTasksQuery} InboxTasksQuery
 * @typedef {import('@/types/tasks.js').TaskEntity} TaskEntity
 * @typedef {import('@/types/tasks.js').TaskDraftEntity} TaskDraftEntity
 * @typedef {import('@/types/tasks.js').CreatedTaskEntity} CreatedTaskEntity
 * @typedef {import('@/types/tasks.js').InboxTaskEntity} InboxTaskEntity
 * @typedef {import('@/types/tasks.js').PaginationMeta} PaginationMeta
 * @typedef {import('@/types/tasks.js').UpdateDraftPayload} UpdateDraftPayload
 * @typedef {import('@/types/tasks.js').UpdateSentTaskPayload} UpdateSentTaskPayload
 * @typedef {import('@/types/tasks.js').TaskStatusChangePayload} TaskStatusChangePayload
 */

/**
 * @param {CreateTaskPayload} payload
 * @returns {Promise<{ task: TaskEntity, envelope: unknown }>} envelope — сырое тело ответа (для тостов / dev).
 */
export async function createTask(payload) {
  try {
    const { data } = await http.post('/tasks', payload)
    const task = assertOkData(data)
    return { task, envelope: data }
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Создаёт черновик задачи (`isSent=false` на сервере).
 * Для черновика допустим только статус PENDING (можно не передавать status вовсе).
 *
 * @param {CreateTaskPayload} payload
 * @returns {Promise<{ task: TaskDraftEntity, envelope: unknown }>}
 */
export async function createTaskDraft(payload) {
  try {
    const { data } = await http.post('/tasks/drafts', payload)
    const task = assertOkData(data)
    return { task, envelope: data }
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Список черновиков текущего пользователя.
 *
 * @param {TaskDraftQuery} [params]
 * @returns {Promise<{ items: TaskDraftEntity[], meta: PaginationMeta }>}
 */
export async function getMyDraftTasks(params = {}) {
  try {
    const { data } = await http.get('/tasks/drafts', {
      params: toListQueryParams(params),
    })
    return assertOkPaginatedData(data)
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Единый PATCH-метод редактирования/публикации черновика.
 * publish=true переводит draft в опубликованную задачу (isSent=true).
 *
 * @param {number | string} id
 * @param {UpdateDraftPayload} payload
 * @returns {Promise<{ task: TaskDraftEntity, envelope: unknown }>}
 */
export async function updateDraft(id, payload) {
  try {
    const { data } = await http.patch(`/tasks/drafts/${String(id)}`, payload)
    const task = assertOkData(data)
    return { task, envelope: data }
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Список отправленных пользователем задач (backend: /tasks/created, isSent=true).
 *
 * @param {CreatedTasksQuery} [params]
 * @returns {Promise<{ items: CreatedTaskEntity[], meta: PaginationMeta }>}
 */
export async function getCreatedTasks(params = {}) {
  try {
    const { data } = await http.get('/tasks/created', {
      params: toListQueryParams(params),
    })
    return assertOkPaginatedData(data)
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Список входящих задач исполнителя (backend: /tasks/inbox).
 *
 * @param {InboxTasksQuery} [params]
 * @returns {Promise<{ items: InboxTaskEntity[], meta: PaginationMeta }>}
 */
export async function getInboxTasks(params = {}) {
  try {
    const { data } = await http.get('/tasks/inbox', {
      params: toListQueryParams(params),
    })
    return assertOkPaginatedData(data)
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Смена статуса исполнителем (`PATCH /tasks/:id/status`).
 *
 * @param {number | string} id
 * @param {TaskStatusChangePayload} payload
 * @returns {Promise<{ task: InboxTaskEntity, envelope: unknown }>}
 */
export async function updateTaskStatus(id, payload) {
  try {
    const { data } = await http.patch(`/tasks/${String(id)}/status`, payload)
    const task = assertOkData(data)
    return { task, envelope: data }
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Удаление задачи создателем (`DELETE /tasks/:id`).
 * Для черновика (`isSent=false`) доступно тому же создателю, если так задано на backend.
 *
 * @param {number | string} id
 * @returns {Promise<{ deleted: boolean }>}
 */
export async function deleteTask(id) {
  try {
    const { data } = await http.delete(`/tasks/${String(id)}`)
    return assertOkData(data)
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Находит отправленную задачу текущего пользователя в списке `/tasks/created`
 * (отдельного GET по id на backend нет).
 *
 * @param {number | string} id
 * @returns {Promise<CreatedTaskEntity | null>}
 */
export async function findCreatedTaskById(id) {
  const num = Number(id)
  if (!Number.isFinite(num) || num <= 0) return null
  let page = 1
  while (true) {
    const { items, meta } = await getCreatedTasks({ page, limit: 50 })
    const found = items.find((t) => t.id === num) ?? null
    if (found) return found
    if (!meta.hasNextPage) return null
    page += 1
  }
}

/**
 * Редактирование задачи создателем (`PATCH /tasks/:id`).
 *
 * @param {number | string} id
 * @param {UpdateSentTaskPayload} payload
 * @returns {Promise<{ task: CreatedTaskEntity, envelope: unknown }>}
 */
export async function updateTask(id, payload) {
  try {
    const { data } = await http.patch(`/tasks/${String(id)}`, payload)
    const task = assertOkData(data)
    return { task, envelope: data }
  } catch (err) {
    throw parseAxiosApiError(err)
  }
}

/**
 * Находит черновик текущего пользователя по id через постраничный список `/tasks/drafts`.
 *
 * @param {number | string} id
 * @returns {Promise<TaskDraftEntity | null>}
 */
export async function findDraftTaskById(id) {
  const num = Number(id)
  if (!Number.isFinite(num) || num <= 0) return null
  let page = 1
  while (true) {
    const { items, meta } = await getMyDraftTasks({ page, limit: 50 })
    const found = items.find((t) => t.id === num) ?? null
    if (found) return found
    if (!meta.hasNextPage) return null
    page += 1
  }
}

/**
 * Находит входящую задачу текущего пользователя по id через постраничный список `/tasks/inbox`.
 *
 * @param {number | string} id
 * @returns {Promise<InboxTaskEntity | null>}
 */
export async function findInboxTaskById(id) {
  const num = Number(id)
  if (!Number.isFinite(num) || num <= 0) return null
  let page = 1
  while (true) {
    const { items, meta } = await getInboxTasks({ page, limit: 50 })
    const found = items.find((t) => t.id === num) ?? null
    if (found) return found
    if (!meta.hasNextPage) return null
    page += 1
  }
}

/**
 * @param {TaskDraftQuery} params
 */
function toListQueryParams(params) {
  const q = {}
  if (params.page) q.page = Number(params.page)
  if (params.limit) q.limit = Number(params.limit)
  if (params.sort) q.sort = params.sort
  if (params.order) q.order = params.order
  if (Array.isArray(params.statuses) && params.statuses.length > 0) {
    q.statuses = params.statuses.join(',')
  } else if (params.status) {
    q.status = params.status
  }
  return q
}

/**
 * @template T
 * @param {unknown} body
 * @returns {{ items: T[], meta: PaginationMeta }}
 */
function assertOkPaginatedData(body) {
  if (!body || typeof body !== 'object' || !('ok' in body)) {
    throw new ApiError('Некорректный ответ сервера', 'INVALID_RESPONSE')
  }

  const envelope = /** @type {{ ok: boolean; data?: unknown; meta?: unknown; error?: { code?: string; message?: string } }} */ (
    body
  )
  if (envelope.ok !== true) {
    assertOkData(body)
    throw new ApiError('Некорректный ответ списка', 'INVALID_RESPONSE')
  }

  if (!Array.isArray(envelope.data)) {
    throw new ApiError('Некорректный ответ списка', 'INVALID_RESPONSE')
  }

  const meta = normalizeMeta(envelope.meta, envelope.data.length)
  return {
    items: /** @type {T[]} */ (envelope.data),
    meta,
  }
}

/**
 * @param {unknown} raw
 * @param {number} listLength
 * @returns {PaginationMeta}
 */
function normalizeMeta(raw, listLength) {
  const m = /** @type {Partial<PaginationMeta> | null} */ (raw && typeof raw === 'object' ? raw : null)
  if (!m) return defaultMeta(listLength)
  const page = Number.isFinite(m.page) && m.page > 0 ? Number(m.page) : 1
  const limit = Number.isFinite(m.limit) && m.limit > 0 ? Number(m.limit) : Math.max(1, listLength || 10)
  const total = Number.isFinite(m.total) && m.total >= 0 ? Number(m.total) : listLength
  const totalPages = Number.isFinite(m.totalPages) && m.totalPages > 0 ? Number(m.totalPages) : Math.max(1, Math.ceil(total / limit))
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: Boolean(m.hasNextPage ?? page < totalPages),
    hasPrevPage: Boolean(m.hasPrevPage ?? page > 1),
  }
}

/**
 * @param {number} [total]
 * @returns {PaginationMeta}
 */
function defaultMeta(total = 0) {
  return {
    page: 1,
    limit: 10,
    total,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  }
}
