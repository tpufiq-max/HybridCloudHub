export const BACKEND_UNAVAILABLE_MESSAGE = 'Backend unavailable. Check that FastAPI is running and VITE_API_BASE_URL is correct.';
export const SERVER_TEST_BACKEND_UNAVAILABLE_MESSAGE = 'Backend unavailable. Server connection could not be verified.';

export function isBackendUnavailable(error) {
  const status = error?.response?.status;
  if ([502, 503, 504].includes(status)) return true;
  if (error?.response || error?.code === 'ERR_CANCELED') return false;
  return ['ERR_NETWORK', 'ECONNABORTED', 'ECONNREFUSED', 'ETIMEDOUT'].includes(error?.code)
    || /^(Network Error|Failed to fetch)$/i.test(String(error?.message || ''));
}

export function getDeploymentStatus(response) {
  const status = response?.deployment?.status ?? response?.status;
  return typeof status === 'string' ? status.trim() : '';
}

export function requireServerConnectionSuccess(response) {
  if (response?.success !== true) {
    throw new Error(response?.message || 'The backend did not confirm the server connection test.');
  }
  return response;
}

export function requireBackendAcknowledgement(response, operation) {
  if (response?.success === false) {
    throw new Error(response.message || `The backend rejected the ${operation}.`);
  }
  if (response?.success !== true && !getDeploymentStatus(response)) {
    throw new Error(`The backend did not confirm the ${operation}.`);
  }
  return response;
}
