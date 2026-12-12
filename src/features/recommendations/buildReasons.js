export function buildPreviewReasons(recommendation, requirements) {
  if (!recommendation?.fits && !recommendation?.recommended) return ['This server does not currently meet every requested minimum.'];
  return [
    `Available CPU: ${recommendation.availableCpu} cores for ${requirements.cpuCores} required.`,
    `Available RAM: ${recommendation.availableRam} GB for ${requirements.ramGB} GB required.`,
    `Available storage: ${recommendation.availableStorage} GB for ${requirements.storageGB} GB required.`,
    `Current workload: ${recommendation.workload}%.`,
  ];
}
