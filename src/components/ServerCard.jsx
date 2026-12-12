import { HardDrive, MemoryStick, Server, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PlatformStatus, ResourceProgressBar } from './Ui.jsx';

export default function ServerCard({ server, onDelete }) {
  const availableStorage = Math.max(0, Math.round(server.storageGB * (1 - server.disk / 100)));
  return (
    <article className="platform-panel server-card">
      <div className="server-card-heading">
        <span className="server-card-icon"><Server size={18} /></span>
        <div className="server-card-title"><Link to={`/servers/${server.id}`}><strong>{server.name}</strong></Link><small>{server.id} · {server.region}</small></div>
        <PlatformStatus status={server.status} />
      </div>
      <div className="server-card-type"><span>{server.serverType}</span><span>{server.provider}</span><span>{server.os}</span></div>
      <div className="server-card-resources">
        <ResourceProgressBar label="CPU" value={server.cpu} color={server.cpu > 80 ? 'amber' : 'blue'} />
        <ResourceProgressBar label="RAM" value={server.memory} color="purple" />
        <ResourceProgressBar label="Storage" value={server.disk} color="green" />
      </div>
      <div className="server-card-specs">
        <span><MemoryStick size={13} />{server.cpuCores} vCPU · {server.ramGB} GB RAM</span>
        <span><HardDrive size={13} />{availableStorage} GB free of {server.storageGB} GB</span>
      </div>
      <div className="server-card-footer">
        <span className="server-card-ip">{server.ip}</span>
        <div className="inline-actions"><Link className="platform-btn platform-btn-sm" to={`/servers/${server.id}`}>Details</Link><button type="button" className="platform-icon-button danger-icon" aria-label={`Remove ${server.name}`} onClick={() => onDelete(server)}><Trash2 size={14} /></button></div>
      </div>
    </article>
  );
}
