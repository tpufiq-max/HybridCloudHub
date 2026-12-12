import { HardDrive, MemoryStick, Server, Trash2, Wifi } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PlatformStatus, ResourceProgressBar } from './Ui.jsx';

export default function ServerCard({ server, status = server.status, verifiedThisSession = false, onDelete, onTestConnection }) {
  const availableStorage = Number.isFinite(server.disk)
    ? Math.max(0, Math.round(server.storageGB * (1 - server.disk / 100)))
    : null;
  return (
    <article className="platform-panel server-card">
      <div className="server-card-heading">
        <span className="server-card-icon"><Server size={18} /></span>
        <div className="server-card-title"><Link to={`/servers/${server.id}`}><strong>{server.name}</strong></Link><small>{server.id} · {server.region}</small></div>
        <PlatformStatus status={status} />
      </div>
      {status === 'Disconnected' && <p className="server-verification-note">Server information saved. Connection has not been verified.</p>}
      {verifiedThisSession && <p className="server-verification-note server-verification-note-success">FastAPI verified this connection during the current session. Inventory status is unchanged.</p>}
      <div className="server-card-type"><span>{server.serverType}</span><span>{server.provider}</span><span>{server.os}</span></div>
      <div className="server-card-resources">
        <ResourceProgressBar label="CPU" value={server.cpu} displayValue={server.cpu == null ? 'Unavailable' : undefined} color={server.cpu > 80 ? 'amber' : 'blue'} />
        <ResourceProgressBar label="RAM" value={server.memory} displayValue={server.memory == null ? 'Unavailable' : undefined} color="purple" />
        <ResourceProgressBar label="Storage" value={server.disk} displayValue={server.disk == null ? 'Unavailable' : undefined} color="green" />
      </div>
      <div className="server-card-specs">
        <span><MemoryStick size={13} />{server.cpuCores} vCPU · {server.ramGB} GB RAM</span>
        <span><HardDrive size={13} />{availableStorage == null ? 'Usage unavailable' : `${availableStorage} GB free`} of {server.storageGB} GB</span>
      </div>
      <div className="server-card-footer">
        <span className="server-card-ip">{server.ip}</span>
        <div className="inline-actions"><Link className="platform-btn platform-btn-sm" to={`/servers/${server.id}`}>Details</Link><Link className="platform-btn platform-btn-sm" to={`/servers/${server.id}/edit`}>Edit</Link><button type="button" className="platform-btn platform-btn-sm" onClick={() => onTestConnection(server)}><Wifi size={13} />Test</button><button type="button" className="platform-icon-button danger-icon" aria-label={`Remove ${server.name}`} onClick={() => onDelete(server)}><Trash2 size={14} /></button></div>
      </div>
    </article>
  );
}
