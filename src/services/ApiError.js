/**
 * الخطأ الذي يتم رميه عند حدوث خطأ في الباك ايند
 *  - message: رسالة الخطأ
 *  - status: حالة HTTP للخطأ (مثل 401 او 422 او 500)
 *  - fieldErrors: تفاصيل الخطأ من الباك ايند (مثل حقل البريد الالكتروني غير صالح)
 */
export default class ApiError extends Error {
  constructor({ message = 'Something went wrong', status = 500, fieldErrors = {} } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}
