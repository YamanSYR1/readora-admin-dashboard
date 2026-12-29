import { ENDPOINTS } from '@/config/endpoints';
import { tokenStorage } from '@/utils/storage';
import { http } from '../http';
import ApiError from '../ApiError';
import { mapAdmin, unwrap } from '../mappers';

async function me() {
  return mapAdmin(unwrap(await http.get(ENDPOINTS.auth.me)));
}

async function login({ email, password }) {
  const response = await http.post(ENDPOINTS.auth.login, {
    body: { login: email.trim(), password },
    auth: false,
  });

  const token =
    response && (response.token ?? response.access_token ?? (response.data && response.data.token));
  if (!token) {
    throw new ApiError({ message: 'Unexpected response from the server.', status: 500 });
  }

  const rawUser = response.user ?? (response.data && response.data.user);

  if (rawUser) {
    const role = String(rawUser.role ?? '').trim().toLowerCase();
    if (role !== 'admin') {
      tokenStorage.clear();
      throw new ApiError({
        message: 'Access denied, admin access only.',
        status: 403,
      });
    }

    tokenStorage.set(token);
    return { user: mapAdmin(rawUser) };
  }

  tokenStorage.set(token);
  const user = await me();
  if (String(user?.role ?? '').trim().toLowerCase() !== 'admin') {
    tokenStorage.clear();
    throw new ApiError({
      message: 'Access denied. Only administrator accounts can sign in.',
      status: 403,
    });
  }

  return { user };
}

async function logout() {
  try {
    await http.post(ENDPOINTS.auth.logout);
  } finally {
    tokenStorage.clear();
  }
}

async function updateProfile({ name, phone }) {
  const body = {};
  if (name !== undefined) body.name = name.trim();
  if (phone !== undefined) body.phone = phone.trim();

  const response = await http.put(ENDPOINTS.auth.profile, { body });

  const raw = response?.user ?? (response ? unwrap(response) : null);
  if (raw && typeof raw === 'object' && ('name' in raw || 'phone' in raw)) {
    return mapAdmin(raw);
  }
  return me();
}

async function updatePassword({ currentPassword, password, passwordConfirmation }) {
  await http.put(ENDPOINTS.auth.password, {
    body: {
      current_password: currentPassword,
      password,
      password_confirmation: passwordConfirmation,
    },
  });
}

export const authApi = { login, logout, me, updateProfile, updatePassword };