/**
 * The single error type thrown by every service (real or mock).
 *  - message:     human readable text, safe to show to the admin
 *  - status:      HTTP status (0 = network problem)
 *  - fieldErrors: { fieldName: 'message' } coming from backend validation (422)
 */
export default class ApiError extends Error {
  constructor({ message = 'Something went wrong', status = 500, fieldErrors = {} } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
