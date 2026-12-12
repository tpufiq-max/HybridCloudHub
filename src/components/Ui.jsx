import { Link } from 'react-router-dom';
import { AlertCircle, Check, CircleHelp, LoaderCircle, Search, X } from 'lucide-react';

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="platform-page-header">
      <div>
        {eyebrow && <div className="platform-eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="platform-page-actions">{action}</div>}
    </div>
  );
}

export function PlatformStatus({ status }) {
  const tone = ['Healthy', 'Online', 'Connected', 'Succeeded', 'Running', 'Active'].includes(status) ? 'success'
    : ['Warning', 'Pending', 'Building', 'Deploying'].includes(status) ? 'warning'
      : ['Failed', 'Offline', 'Disconnected', 'Stopped'].includes(status) ? 'danger' : 'info';
  return <span className={`platform-badge platform-badge-${tone}`} role="status">{status}</span>;
}
export const StatusBadge = PlatformStatus;

export function DashboardCard({ label, value, helper, icon: Icon, tone = 'blue', change }) {
  return (
    <article className={`platform-stat-card tone-${tone}`}>
      <div className="platform-stat-heading">
        <span>{label}</span>
        <span className="platform-stat-icon">{Icon && <Icon size={18} strokeWidth={1.8} />}</span>
      </div>
      <strong className="platform-stat-value">{value}</strong>
      <div className="platform-stat-footer">
        <span className="platform-stat-helper">{helper}</span>
        {change && <span className="platform-stat-change">{change}</span>}
      </div>
    </article>
  );
}

export function ResourceProgressBar({ label, value, displayValue, color = 'blue', unit = '%' }) {
  const numericValue = value == null || value === '' ? null : Number(value);
  const available = Number.isFinite(numericValue);
  const safeValue = available ? Math.max(0, Math.min(100, numericValue)) : 0;
  const valueText = displayValue ?? (available ? `${Math.round(safeValue)}${unit}` : 'Unavailable');
  return (
    <div className="resource-progress">
      <div className="resource-progress-heading"><span>{label}</span><strong>{valueText}</strong></div>
      <div className="resource-progress-track" role="progressbar" aria-label={label} aria-valuenow={available ? Math.round(safeValue) : undefined} aria-valuetext={valueText} aria-valuemin="0" aria-valuemax="100">
        <span className={`resource-progress-fill fill-${color}`} style={{ width: `${safeValue}%` }} />
      </div>
    </div>
  );
}

export function SearchBar({ value, onChange, placeholder = 'Search...', label = 'Search' }) {
  return (
    <label className="platform-search">
      <Search size={16} aria-hidden="true" />
      <input aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      {value && <button type="button" aria-label="Clear search" onClick={() => onChange('')}><X size={14} /></button>}
    </label>
  );
}

export function LoadingSpinner({ label = 'Loading data' }) {
  return (
    <div className="platform-loading-state" role="status" aria-label={label}>
      <span className="platform-loading-label"><LoaderCircle className="spin" size={18} />{label}</span>
      <div className="platform-loading-skeleton" aria-hidden="true">
        <div className="platform-skeleton-cards">{Array.from({ length: 4 }, (_, index) => <span className="platform-skeleton-card" key={index} />)}</div>
        <div className="platform-skeleton-panels"><span /><span /></div>
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="platform-state platform-error" role="alert">
      <AlertCircle size={21} />
      <span>{message}</span>
      {onRetry && <button className="button button-secondary" type="button" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Modal({ open, title, description, children, onClose, wide = false }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className={`platform-modal${wide ? ' modal-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header className="platform-modal-header">
          <div><h2 id="modal-title">{title}</h2>{description && <p>{description}</p>}</div>
          <button type="button" className="icon-action" aria-label="Close dialog" onClick={onClose}><X size={18} /></button>
        </header>
        {children}
      </section>
    </div>
  );
}

export function ConfirmationDialog({ open, title, description, confirmLabel = 'Confirm', onConfirm, onCancel, destructive = false, confirmDisabled = false }) {
  return (
    <Modal open={open} title={title} description={description} onClose={onCancel}>
      <div className="confirm-actions">
        <button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button>
        <button type="button" className={`button ${destructive ? 'button-danger' : 'button-primary'}`} onClick={onConfirm} disabled={confirmDisabled}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}

export function DataTable({ columns, rows, rowKey = 'id', emptyTitle = 'No results found', emptyDescription = 'Try adjusting your search or filters.' }) {
  return (
    <div className="table-responsive">
      <table className="platform-table">
        <thead><tr>{columns.map((column) => <th key={column.key} scope="col">{column.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row[rowKey] ?? index}>
              {columns.map((column) => <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <EmptyState title={emptyTitle} description={emptyDescription} icon={CircleHelp} />}
    </div>
  );
}

export function EmptyState({ title, description, action, to, icon: Icon }) {
  return (
    <div className="platform-empty">
      <span className="platform-empty-icon">{Icon ? <Icon size={20} /> : '◈'}</span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <Link className="platform-btn platform-btn-primary" to={to}>{action}</Link>}
    </div>
  );
}

export function DeploymentProgress({ status }) {
  const stages = { Pending: 8, Building: 34, Deploying: 72, Running: 100, Failed: 100, Stopped: 0 };
  const progress = stages[status];
  return (
    <div className="deployment-progress-cell">
      <PlatformStatus status={status} />
      {progress !== undefined && ['Pending', 'Building', 'Deploying'].includes(status) && <span className="deployment-progress-track" aria-label={`${status} ${progress}%`}><i style={{ width: `${progress}%` }} /></span>}
    </div>
  );
}
