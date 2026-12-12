export function isValidIPv4(value) {
  const parts = value.trim().split('.');
  return parts.length === 4 && parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) >= 0 && Number(part) <= 255);
}

export function validateServerForm(form) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Enter a server name (at least 2 characters).';
  if (!isValidIPv4(form.ip)) errors.ip = 'Enter a valid IPv4 address.';
  if (!form.sshUser.trim()) errors.sshUser = 'Enter the SSH username.';
  if (!form.sshKeyReference.trim()) errors.sshKeyReference = 'Enter the backend-managed SSH key reference.';
  if (/-----BEGIN|PRIVATE KEY/i.test(form.sshKeyReference)) errors.sshKeyReference = 'Do not paste key material. Enter only a backend-managed key reference.';
  if (!Number.isInteger(Number(form.sshPort)) || Number(form.sshPort) < 1 || Number(form.sshPort) > 65535) errors.sshPort = 'Enter a valid port from 1 to 65535.';
  for (const field of ['cpuCores', 'ramGB', 'storageGB']) {
    if (!Number.isFinite(Number(form[field])) || Number(form[field]) <= 0) errors[field] = 'Enter a positive server specification.';
  }
  if (form.serverType === 'Cloud' && !form.region.trim()) errors.region = 'Enter the cloud region.';
  return errors;
}
