import { Bell, Check } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveData } from '../context/LiveDataContext.jsx';

export default function NotificationDropdown() {
  const { activity } = useLiveData();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button type="button" className={`platform-icon-button${open ? ' selected' : ''}`} aria-label="Notifications" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <Bell size={17} />{activity.length > 0 && <span className="platform-notification-dot" />}
      </button>
      {open && (
        <div className="platform-popover">
          <div className="popover-heading"><strong>Recent activity</strong><span>{activity.length}</span></div>
          {activity.length ? activity.slice(0, 4).map((item) => (
            <div className="popover-activity" key={item.id}><span className={`activity-mark activity-${item.tone}`} /><div><strong>{item.title}</strong><small>{item.detail}</small><time>{item.time}</time></div></div>
          )) : <div className="popover-empty"><Check size={14} />You're all caught up.</div>}
          <Link to="/monitoring" className="popover-footer" onClick={() => setOpen(false)}>View monitoring activity</Link>
        </div>
      )}
    </div>
  );
}
