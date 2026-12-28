import { tokenStorage } from '@/utils/storage';
import ApiError from '../ApiError';
import { db, wait } from './db';

const publicAdmin = () => ({
  id: db.admin.id,
  name: db.admin.name,
  email: db.admin.email,
  phone: db.admin.phone,
  role: db.admin.role,
});

async function login({ email, login: loginInput, password }) {
  await wait(400);
  const identifier = String(email ?? loginInput ?? '').trim().toLowerCase();

  const account = db.accounts.find(
    (item) => item.email.toLowerCase() === identifier || item.phone === identifier,
  );

  if (!account || password !== account.password) {
    throw new ApiError({
      message: 'Invalid email/phone number or password',
      status: 401,
    });
  }

  if (String(account.role ?? '').trim().toLowerCase() !== 'admin') {
    tokenStorage.clear();
    throw new ApiError({
      message: 'Access denied, admin access only.',
      status: 403,
    });
  }

  tokenStorage.set('mock-token');
  return { user: publicAdmin() };
}

async function logout() {
  await wait(150);
  tokenStorage.clear();
}

async function me() {
  await wait(200);
  if (!tokenStorage.get()) {
    throw new ApiError({ message: 'Unauthenticated.', status: 401 });
  }
  return publicAdmin();
}

async function updateProfile({ name, email }) {
  await wait();
  db.admin.name = name.trim();
  db.admin.email = email.trim().toLowerCase();
  return publicAdmin();
}

async function updatePassword({ currentPassword, password }) {
  await wait();
  if (currentPassword !== db.admin.password) {
    throw new ApiError({
      message: 'The current password is incorrect.',
      status: 422,
      fieldErrors: { current_password: 'The current password is incorrect.' },
    });
  }
  db.admin.password = password;
}

export const authMock = { login, logout, me, updateProfile, updatePassword };