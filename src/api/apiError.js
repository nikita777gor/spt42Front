/**
 * Ошибка API в формате { ok: false, error: { code, message } } или сетевая/прочая.
 */
export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {string} [code]
   * @param {unknown} [cause]
   */
  constructor(message, code = 'UNKNOWN', cause) {
    super(message, { cause })
    this.name = 'ApiError'
    this.code = code
  }

  /**
   * @param {unknown} err
   * @returns {ApiError}
   */
  static fromUnknown(err) {
    if (err instanceof ApiError) return err
    if (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') {
      return new ApiError(err.message, 'UNKNOWN', err)
    }
    return new ApiError('Не удалось выполнить запрос', 'NETWORK')
  }
}
