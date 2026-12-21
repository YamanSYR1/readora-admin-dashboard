import { ENDPOINTS } from '@/config/endpoints';
import { tokenStorage } from '@/utils/storage';
import { http } from '../http';
import ApiError from '../ApiError';
import { mapAdmin, unwrap } from '../mappers';

async function me() {
  return mapAdmin(unwrap(await http.get(ENDPOINTS.auth.me)));
}

async function login({ email, password }) {
  const response = await http.post(ENDPOINTS.auth.login, { body: { email, password }, auth: false });

  const token = response && (response.token ?? response.access_token ?? (response.data && response.data.token));
  if (!token) throw new ApiError({ message: 'Unexpected response from the server.', status: 500 });
  tokenStorage.set(token);

  const rawUser = response.user ?? (response.data && response.data.user);
  return { user: rawUser ? mapAdmin(rawUser) : await me() };
}

async function logout() {
  try {
    await http.post(ENDPOINTS.auth.logout);
  } finally {
    tokenStorage.clear();
  }
}

async function updateProfile({ name, email }) {
  const response = await http.put(ENDPOINTS.auth.profile, { body: { name: name.trim(), email: email.trim() } });
  return mapAdmin(unwrap(response));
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
