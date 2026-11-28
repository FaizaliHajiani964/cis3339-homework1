// A small wrapper around fetch() used for every call to the Express API.

// Requests go to the same origin that served the page. In development, Vite forwards
// /api to the Express server (see vite.config.js).
const API_BASE = '/api';

// An error that keeps the HTTP status and any per-field messages the server sent back.
export class ApiError extends Error {
  constructor(message, { status = 0, fields = {} } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields ?? {};
  }
}

export async function request(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(API_BASE + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // fetch() itself failed: the server is stopped or the network is down.
    throw new ApiError('Cannot reach the server. Check that it is running, then try again.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message = data?.error ?? `The server could not complete the request (status ${response.status}).`;
    throw new ApiError(message, { status: response.status, fields: data?.fields });
  }

  return data;
}
