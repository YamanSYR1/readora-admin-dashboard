import { env } from '@/config/env';
import { tokenStorage } from '@/utils/storage';
import ApiError from './ApiError';

/**
 * The ONLY place that talks to `fetch`.
 * Authentication (Bearer token) and error parsing are handled here.
 * If your backend uses cookies/sessions instead of tokens, change it here only.
 */

let unauthorizedHandler = null;

/** AuthContext registers a callback here to be notified when the token expires (HTTP 401). */
export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

function buildUrl(path, params) {
  const url = `${env.apiUrl.replace(/\/$/, '')}${path}`;
  if (!params) return url;

  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.append(key, String(value));
  });
  const queryString = query.toString();
  return queryString ? `${url}?${queryString}` : url;
}

async function parseBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** Laravel style: { errors: { field: ['msg1', 'msg2'] } }  ->  { field: 'msg1' } */
function normalizeFieldErrors(errors) {
  if (!errors || typeof errors !== 'object') return {};
  return Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => [field, Array.isArray(messages) ? messages[0] : messages]),
  );
}

async function request(method, path, { params, body, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  const token = tokenStorage.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (body instanceof FormData) {
    payload = body; // the browser sets the multipart Content-Type by itself
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(buildUrl(path, params), { method, headers, body: payload });
  } catch {
    throw new ApiError({ message: 'Cannot reach the server. Check your connection and try again.', status: 0 });
  }

  const data = await parseBody(response);

  if (!response.ok) {
    if (response.status === 401 && auth && token && unauthorizedHandler) unauthorizedHandler();
    throw new ApiError({
      message: (data && data.message) || `Request failed (${response.status})`,
      status: response.status,
      fieldErrors: normalizeFieldErrors(data && data.errors),
    });
  }

  return data;
}

export const http = {
  get: (path, options) => request('GET', path, options),
  post: (path, options) => request('POST', path, options),
  put: (path, options) => request('PUT', path, options),
  patch: (path, options) => request('PATCH', path, options),
  delete: (path, options) => request('DELETE', path, options),
};
