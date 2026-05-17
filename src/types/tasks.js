/**
 * @typedef {'PENDING' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED'} TaskStatus
 */

/**
 * @typedef {Object} TaskStatusChangePayload
 * @property {TaskStatus} status
 */

/**
 * @typedef {'date' | 'priority' | 'deadline'} TaskSortField
 */

/**
 * @typedef {'asc' | 'desc'} SortOrder
 */

/**
 * @typedef {Object} CreateTaskPayload
 * @property {number} assigneeId
 * @property {string} title
 * @property {string} description
 * @property {number} priority
 * @property {string} [deadline] ISO 8601
 */

/**
 * @typedef {Partial<CreateTaskPayload> & {
 *  deadline?: string | null,
 *  status?: 'PENDING',
 *  publish?: boolean
 * }} UpdateDraftPayload
 */

/**
 * PATCH /tasks/:id — опубликованная задача (частичное обновление на усмотрение бэкенда).
 * @typedef {Partial<CreateTaskPayload> & {
 *  deadline?: string | null,
 *  publish?: boolean
 * }} UpdateSentTaskPayload
 */

/**
 * @typedef {Object} TaskEntity
 * @property {number} id
 * @property {number} assigneeId
 * @property {string} title
 * @property {string} description
 * @property {number} priority
 * @property {string} [deadline]
 * @property {TaskStatus} status
 */

/**
 * @typedef {TaskEntity & {
 *  isSent: boolean,
 *  creatorId: number,
 *  attachments?: TaskAttachment[],
 *  attachmentCount?: number,
 *  startedAt?: string,
 *  finishedAt?: string,
 *  createdAt: string,
 *  updatedAt: string
 * }} TaskDraftEntity
 */

/**
 * @typedef {Object} TaskDraftQuery
 * @property {number} [page]
 * @property {number} [limit]
 * @property {TaskSortField} [sort]
 * @property {SortOrder} [order]
 * @property {TaskStatus[]} [statuses]
 * @property {TaskStatus} [status]
 */

/**
 * @typedef {TaskDraftQuery} CreatedTasksQuery
 */

/**
 * @typedef {TaskDraftQuery} InboxTasksQuery
 */

/**
 * @typedef {TaskEntity & {
 *  isSent: true,
 *  sentAt?: string | null,
 *  creatorId: number,
 *  assigneeId: number,
 *  assignee?: import('@/types/auth.js').AuthUser | null,
 *  attachments?: TaskAttachment[],
 *  attachmentCount?: number,
 *  startedAt?: string | null,
 *  finishedAt?: string | null,
 *  createdAt: string,
 *  updatedAt: string
 * }} CreatedTaskEntity
 */

/**
 * Входящая задача: отправитель в поле `sender` (профиль UserDto).
 *
 * @typedef {TaskEntity & {
 *  isSent: boolean,
 *  sentAt?: string | null,
 *  creatorId: number,
 *  assigneeId: number,
 *  assignee?: import('@/types/auth.js').AuthUser | null,
 *  sender?: import('@/types/auth.js').AuthUser | null,
 *  attachments?: TaskAttachment[],
 *  attachmentCount?: number,
 *  startedAt?: string | null,
 *  finishedAt?: string | null,
 *  createdAt: string,
 *  updatedAt: string
 * }} InboxTaskEntity
 */

export {}

/**
 * @typedef {Object} PaginationMeta
 * @property {number} page
 * @property {number} limit
 * @property {number} total
 * @property {number} totalPages
 * @property {boolean} hasNextPage
 * @property {boolean} hasPrevPage
 */

/**
 * @typedef {Object} TaskAttachment
 * @property {number} id
 * @property {number} taskId
 * @property {number} uploadedByUserId
 * @property {string} originalName
 * @property {string} mimeType
 * @property {number} size
 * @property {string} createdAt
 * @property {string} updatedAt
 */
