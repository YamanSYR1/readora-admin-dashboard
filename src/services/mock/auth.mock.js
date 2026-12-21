import { tokenStorage } from '@/utils/storage';
import ApiError from '../ApiError';
import { db, wait } from './db';

const publicAdmin = () => ({ id: db.admin.id, name: db.admin.name, email: db.admin.email });

async function login({ email, password }) {
  await wait(500);
  if (email.trim().toLowerCase() !== db.admin.email || password !== db.admin.password) {
    throw new ApiError({
      message: 'Invalid email or password',
      status: 422,
      fieldErrors: { email: 'Invalid email or password', password: 'Invalid email or password' },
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
  if (!tokenStorage.get()) throw new ApiError({ message: 'Unauthenticated.', status: 401 });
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
