import axios from 'axios'

import { ApiError } from '@/api/apiError.js'

/**
 * Строит подробный JSON для dev-режима (toast/debug), используя `ApiError.cause`.
 *
 * @param {unknown} err
 * @returns {string}
 */
export function buildDevApiErrorDetail(err) {
  if (!import.meta.env.DEV) return ''

  const e = err instanceof ApiError ? err : ApiError.fromUnknown(err)
  const cause = e.cause

  if (axios.isAxiosError(cause) && cause.response?.data) {
    return JSON.stringify(cause.response.data, null, 2)
  }

  return JSON.stringify(
    {
      code: e.code,
      message: e.message,
    },
    null,
    2,
  )
}
