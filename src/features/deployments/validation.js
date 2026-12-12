export function parseEnvironmentVariables(text) {
  const variables = {};
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  for (const line of lines) {
    const splitAt = line.indexOf('=');
    if (splitAt < 1) throw new Error(`Invalid environment variable: "${line}". Use KEY=value.`);
    const key = line.slice(0, splitAt).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) throw new Error(`Invalid environment variable name: "${key}".`);
    variables[key] = line.slice(splitAt + 1);
  }
  return variables;
}

export function isSafeGitUrl(value) {
  const gitUrl = value.trim();
  if (/^git@[\w.-]+:[^\s]+$/.test(gitUrl)) return true;
  try {
    const url = new URL(gitUrl);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validateDeploymentForm(form, archive, servers) {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = 'Enter an application name.';
  if (!form.serverId || servers.find((server) => server.id === form.serverId)?.status !== 'Online') errors.serverId = 'Select an online target server.';
  if (!Number.isInteger(Number(form.port)) || Number(form.port) < 1 || Number(form.port) > 65535) errors.port = 'Enter a port between 1 and 65535.';
  if (form.sourceType === 'git' && !isSafeGitUrl(form.gitUrl)) errors.gitUrl = 'Enter an HTTPS or SSH Git URL without embedded credentials.';
  if (form.sourceType === 'image' && !form.dockerImage.trim()) errors.dockerImage = 'Enter a Docker image name.';
  if (form.sourceType === 'upload' && !archive) errors.archive = 'Choose a project archive to upload.';
  for (const value of Object.values(form.requirements)) {
    if (!Number.isFinite(Number(value)) || Number(value) < 1) {
      errors.requirements = 'Enter positive CPU, RAM, and storage requirements.';
      break;
    }
  }
  try { parseEnvironmentVariables(form.environmentText); } catch (error) { errors.environmentText = error.message; }
  return errors;
}
