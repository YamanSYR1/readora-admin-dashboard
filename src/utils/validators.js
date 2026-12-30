import { BOOK_LIMITS } from '@/constants/books';
import { toSnakeCase } from '@/utils/format';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^09\d{8}$/;
const isBlank = (value) => String(value ?? '').trim() === '';

//الفاليديتور تبع صفحة تسجيل الدخول
export function validateLogin(values) {
  const errors = {};
  const identifier = String(values?.email ?? '').trim();
  const password = String(values?.password ?? '');

  if (isBlank(identifier)) {
    errors.email = 'Email or phone number is required.';
  } else if (!EMAIL_PATTERN.test(identifier) && !PHONE_PATTERN.test(identifier)) {
    errors.email = 'Enter a valid email or phone number.';
  }

  if (isBlank(password)) {
    errors.password = 'Password is required.';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  }

  return errors;
}

//فاليديتور صفحة إنشاء أو تعديل كتاب
export function validateBook(values) {
  const errors = {};

  if (isBlank(values.name)) errors.name = 'Name is required';
  else if (values.name.trim().length > BOOK_LIMITS.nameMax)
    errors.name = `Name must be at most ${BOOK_LIMITS.nameMax} characters`;

  if (isBlank(values.author)) errors.author = 'Author is required';
  else if (values.author.trim().length > BOOK_LIMITS.authorMax)
    errors.author = `Author must be at most ${BOOK_LIMITS.authorMax} characters`;

  if (isBlank(values.quantity)) errors.quantity = 'Quantity is required';
  else if (!/^\d+$/.test(values.quantity)) errors.quantity = 'Quantity must be a whole number';
  else if (Number(values.quantity) > BOOK_LIMITS.quantityMax)
    errors.quantity = `Quantity cannot exceed ${BOOK_LIMITS.quantityMax}`;

  if (isBlank(values.price)) errors.price = 'Price is required';
  else if (!/^\d+(\.\d{1,2})?$/.test(values.price)) errors.price = 'Enter a valid price (e.g. 12.50)';
  else if (Number(values.price) <= 0) errors.price = 'Price must be greater than 0';
  else if (Number(values.price) > BOOK_LIMITS.priceMax) errors.price = 'Price is too high';

  if (isBlank(values.description)) errors.description = 'Description is required';
  else if (values.description.trim().length > BOOK_LIMITS.descriptionMax)
    errors.description = `Description must be at most ${BOOK_LIMITS.descriptionMax} characters`;

  if (isBlank(values.categoryId)) errors.categoryId = 'Please select a category';

  if (isBlank(values.evaluation)) errors.evaluation = 'Evaluation is required';
  else if (!/^\d+(\.\d{1,2})?$/.test(values.evaluation)) errors.evaluation = 'Enter a valid number';
  else if (
    Number(values.evaluation) < BOOK_LIMITS.evaluationMin ||
    Number(values.evaluation) > BOOK_LIMITS.evaluationMax
  )
    errors.evaluation = `Evaluation must be between ${BOOK_LIMITS.evaluationMin} and ${BOOK_LIMITS.evaluationMax}`;

  if (!isBlank(values.image)) {
    try {
      const parsed = new URL(values.image.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.image = 'Enter a valid image URL';
      }
    } catch {
      errors.image = 'Enter a valid image URL (e.g. https://example.com/cover.jpg)';
    }
  }

  return errors;
}
// فاليديتور صفحة إنشاء أو تعديل تصنيف
export function validateCategory({ name }) {
  const errors = {};
  if (isBlank(name)) errors.name = 'Category name is required';
  else if (name.trim().length > 60) errors.name = 'Category name must be at most 60 characters';
  return errors;
}
// فاليديتور صفحة تعديل بروفايل
export function validateProfile({ name, phone }) {
  const errors = {};

  if (name !== undefined && isBlank(name)) {
    errors.name = 'Name is required';
  }

  if (phone !== undefined) {
    const trimmedPhone = String(phone ?? '').trim();
    if (isBlank(trimmedPhone)) {
      errors.phone = 'Phone number is required';
    } else if (!PHONE_PATTERN.test(trimmedPhone)) {
      errors.phone = 'Enter a valid phone number';
    }
  }

  return errors;
}
// فاليديتور تغيير كلمة المرور
export function validatePassword({ currentPassword, password, passwordConfirmation }) {
  const errors = {};
  if (!currentPassword) errors.currentPassword = 'Current password is required';
  else if (currentPassword.length < 8) errors.currentPassword = 'Password must be at least 8 characters';

  if (!password) errors.password = 'New password is required';
  else if (password.length < 8) errors.password = 'Password must be at least 8 characters';
  else if (password === currentPassword) errors.password = 'New password must be different from the current one';

  if (!passwordConfirmation) errors.passwordConfirmation = 'Please confirm the new password';
  else if (passwordConfirmation !== password) errors.passwordConfirmation = 'Password do not match';
  return errors;
}

// بتاخد الأخطاء 422 المرسلة من السيرفر وبترجعها
export function pickServerErrors(fieldErrors, formKeys) {
  const result = {};
  if (!fieldErrors) return result;
  formKeys.forEach((key) => {
    const message = fieldErrors[key] ?? fieldErrors[toSnakeCase(key)];
    if (message) result[key] = message;
  });
  return result;
}
