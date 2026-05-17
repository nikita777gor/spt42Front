/**
 * @typedef {Object} AuthUser
 * @property {number} id
 * @property {string} lastName
 * @property {string} firstName
 * @property {string} middleName
 * @property {string} position
 * @property {string} login
 */

/**
 * @typedef {Object} LoginPayload
 * @property {string} login
 * @property {string} password
 */

/**
 * @typedef {Object} LoginResponseData
 * @property {AuthUser} user
 * @property {string} token
 */

/**
 * @typedef {Object} ApiErrorBody
 * @property {string} code
 * @property {string} message
 */

export {}
