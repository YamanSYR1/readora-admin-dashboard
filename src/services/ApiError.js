//بياخد الأخطاء من السيرفر
export default class ApiError extends Error {
  constructor({ message = 'Something went wrong', status = 500, fieldErrors = {} } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
