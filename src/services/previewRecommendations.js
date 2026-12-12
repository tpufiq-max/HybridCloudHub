export function rankPreviewServers(servers, requirements = {}) {
  const requiredCores = Math.max(1, Number(requirements.cpuCores) || 2);
  const requiredRam = Math.max(1, Number(requirements.ramGB) || 4);
  const requiredStorage = Math.max(1, Number(requirements.storageGB) || 20);

  return servers.map((server) => {
    const availableCpu = Math.max(0, Math.round(server.cpuCores * (1 - server.cpu / 100) * 10) / 10);
    const availableRam = Math.max(0, Math.round(server.ramGB * (1 - server.memory / 100)));
    const availableStorage = Math.max(0, Math.round(server.storageGB * (1 - server.disk / 100)));
    const fits = availableCpu >= requiredCores
      && availableRam >= requiredRam
      && availableStorage >= requiredStorage
      && ['Online', 'Healthy'].includes(server.status);
    const capacityScore = Math.min(100, Math.round(
      (Math.min(availableCpu / requiredCores, 2)
        + Math.min(availableRam / requiredRam, 2)
        + Math.min(availableStorage / requiredStorage, 2)) / 6 * 100,
    ));

    return {
      serverId: server.id,
      serverName: server.name,
      serverType: server.serverType,
      availableCpu,
      availableRam,
      availableStorage,
      workload: Math.round((server.cpu + server.memory + server.disk) / 3),
      score: fits ? capacityScore : 0,
      recommended: false,
      fits,
    };
  }).sort((left, right) => right.score - left.score)
    .map((item, index, ranked) => ({
      ...item,
      recommended: index === 0 && item.fits && ranked[0].score > 0,
    }));
}
