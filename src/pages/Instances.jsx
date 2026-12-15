
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    Server,
    Plus,
    Search,
    RefreshCw,
    Play,
    Square,
    RotateCw,
    Terminal,
    Trash2,
    Cpu,
    HardDrive,
    Activity,
    Database,
    AlertCircle,
    Loader2,
    Clock,
    CheckCircle,
    ArrowRight
} from 'lucide-react';

import { PageHeader } from '../components/Ui.jsx';
import { getInstances } from '../services/instanceService.js';

function formatDate(value) {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return date.toLocaleString();
}

function formatState(state) {
    if (!state) return 'Unknown';

    return state.charAt(0).toUpperCase() + state.slice(1);
}

function StateBadge({ state }) {
    const colors = {
        pending: '#d97706',
        provisioning: '#2563eb',
        running: '#16a34a',
        stopped: '#64748b',
        failed: '#dc2626',
        unknown: '#64748b'
    };

    const color = colors[state] || '#64748b';

    return (
        <span
            style={{
                color,
                border: `1px solid ${color}`,
                borderRadius: 20,
                padding: '4px 10px',
                fontSize: 12,
                fontWeight: 600,
                whiteSpace: 'nowrap'
            }}
        >
            {formatState(state)}
        </span>
    );
}

function StatCard({ icon: Icon, title, value, color }) {
    return (
        <div className="platform-panel platform-form-panel">
            <div className="flex items-center justify-between gap-2">
                <span className="text-sm opacity-70">
                    {title}
                </span>

                <Icon
                    size={20}
                    style={{ color }}
                />
            </div>

            <div
                className="text-3xl font-semibold mt-3"
                style={{ color }}
            >
                {value}
            </div>
        </div>
    );
}

export default function Instances() {
    const navigate = useNavigate();

    const [instances, setInstances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [connected, setConnected] = useState(false);
    const [lastRefresh, setLastRefresh] = useState(null);

    const [search, setSearch] = useState('');
    const [stateFilter, setStateFilter] = useState('all');
    const [refreshVersion, setRefreshVersion] = useState(0);

    const refresh = useCallback(() => {
        setRefreshVersion(previous => previous + 1);
    }, []);

    useEffect(() => {
        let cancelled = false;

        async function loadInstances() {
            setLoading(true);
            setConnected(false);
            setError('');
            setInstances([]);

            try {
                const records = await getInstances();

                if (cancelled) return;

                setInstances(records);
                setConnected(true);
                setLastRefresh(new Date());

            } catch (err) {
                if (cancelled) return;

                setError(
                    err?.message ||
                    'Unable to retrieve instance records.'
                );

                setConnected(false);

            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadInstances();

        return () => {
            cancelled = true;
        };

    }, [refreshVersion]);

    const databaseReady = connected && !loading && !error;

    const total = instances.length;

    const pending = instances.filter(
        item => item.state === 'pending'
    ).length;

    const running = instances.filter(
        item => item.state === 'running'
    ).length;

    const stopped = instances.filter(
        item => item.state === 'stopped'
    ).length;

    const failed = instances.filter(
        item => item.state === 'failed'
    ).length;

    const totalCpu = instances.reduce(
        (sum, item) => sum + Number(item.vcpus || 0),
        0
    );

    const totalMemory = instances.reduce(
        (sum, item) => sum + Number(item.ram_mib || 0),
        0
    ) / 1024;

    const totalStorage = instances.reduce(
        (sum, item) => sum + Number(item.disk_gib || 0),
        0
    );

    const query = search.trim().toLowerCase();

    const filteredInstances = instances.filter(item => {
        const matchesSearch = [
            item.name,
            item.id,
            item.instance_type,
            item.image_id,
            item.private_ip
        ].some(value =>
            String(value || '')
                .toLowerCase()
                .includes(query)
        );

        const matchesState =
            stateFilter === 'all' ||
            item.state === stateFilter;

        return matchesSearch && matchesState;
    });

    return (
        <section>
            <PageHeader
                eyebrow="Infrastructure / Virtual Machines"
                title="Instances"
                description="View and manage your saved virtual machine requests."
            />

            {/* Database connection status */}

            <div
                className="platform-callout platform-callout-blue"
                role="status"
                style={{
                    marginBottom: 16,
                    border: databaseReady
                        ? '1px solid #22c55e'
                        : undefined
                }}
            >
                {loading ? (
                    <Loader2
                        size={20}
                        className="animate-spin"
                    />
                ) : databaseReady ? (
                    <CheckCircle
                        size={20}
                        style={{ color: '#22c55e' }}
                    />
                ) : (
                    <AlertCircle size={20} />
                )}

                <div>
                    <strong>
                        {loading
                            ? 'Connecting to Supabase...'
                            : databaseReady
                                ? 'Supabase database connected'
                                : 'Database connection unavailable'}
                    </strong>

                    <p>
                        {databaseReady
                            ? 'Displaying actual instance records from your database.'
                            : 'Instance records require an authenticated database connection.'}
                    </p>

                    {databaseReady && lastRefresh && (
                        <small>
                            Last refreshed: {lastRefresh.toLocaleString()}
                        </small>
                    )}
                </div>
            </div>

            {/* Backend status */}

            <div
                className="platform-callout"
                style={{ marginBottom: 16 }}
            >
                <Clock size={18} />

                <div>
                    <strong>
                        Compute provisioning pending
                    </strong>

                    <p>
                        Instance requests are stored in Supabase.
                        Actual VM creation and lifecycle operations
                        require backend integration.
                    </p>
                </div>
            </div>

            {/* Error handling */}

            {error && (
                <div
                    className="platform-callout"
                    role="alert"
                    style={{
                        marginBottom: 16,
                        border: '1px solid #ef4444',
                        color: '#ef4444'
                    }}
                >
                    <AlertCircle size={20} />

                    <div>
                        <strong>Unable to load instances</strong>

                        <p className="break-words">
                            {error}
                        </p>

                        <button
                            type="button"
                            className="platform-btn mt-2"
                            onClick={refresh}
                            disabled={loading}
                        >
                            Retry
                        </button>
                    </div>
                </div>
            )}

            {/* Instance statistics */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-4">

                <StatCard
                    icon={Server}
                    title="Total instances"
                    value={databaseReady ? total : '—'}
                    color="#3b82f6"
                />

                <StatCard
                    icon={Clock}
                    title="Pending"
                    value={databaseReady ? pending : '—'}
                    color="#d97706"
                />

                <StatCard
                    icon={Activity}
                    title="Running"
                    value={databaseReady ? running : '—'}
                    color="#16a34a"
                />

                <StatCard
                    icon={Square}
                    title="Stopped"
                    value={databaseReady ? stopped : '—'}
                    color="#64748b"
                />

                <StatCard
                    icon={AlertCircle}
                    title="Failed"
                    value={databaseReady ? failed : '—'}
                    color="#dc2626"
                />

            </div>

            {/* Instance list */}

            <div className="platform-panel platform-form-panel">

                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">

                    <div>
                        <h2 className="text-lg font-semibold">
                            Your instances
                        </h2>

                        <p className="text-sm opacity-70">
                            {databaseReady
                                ? `${filteredInstances.length} of ${total} instance records`
                                : 'Waiting for database records'}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">

                        <button
                            type="button"
                            className="platform-btn"
                            onClick={refresh}
                            disabled={loading}
                        >
                            <RefreshCw
                                size={16}
                                className={
                                    loading
                                        ? 'animate-spin'
                                        : ''
                                }
                            />

                            Refresh
                        </button>

                        <button
                            type="button"
                            className="platform-btn platform-btn-primary"
                            onClick={() =>
                                navigate('/virtual-machines/launch')
                            }
                        >
                            <Plus size={16} />

                            Launch instance
                        </button>

                    </div>

                </div>

                {/* Search and filters */}

                <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_200px] gap-3 mb-4">

                    <label className="platform-field">
                        <span>
                            <Search
                                size={14}
                                style={{
                                    display: 'inline',
                                    marginRight: 6
                                }}
                            />

                            Search instances
                        </span>

                        <input
                            className="platform-input"
                            placeholder="Search by name, ID or type..."
                            value={search}
                            onChange={e =>
                                setSearch(e.target.value)
                            }
                        />
                    </label>

                    <label className="platform-field">
                        <span>Instance state</span>

                        <select
                            className="platform-select"
                            value={stateFilter}
                            onChange={e =>
                                setStateFilter(e.target.value)
                            }
                        >
                            <option value="all">
                                All states
                            </option>

                            {[
                                'pending',
                                'provisioning',
                                'running',
                                'stopping',
                                'stopped',
                                'starting',
                                'restarting',
                                'deleting',
                                'failed',
                                'unknown'
                            ].map(state => (
                                <option
                                    key={state}
                                    value={state}
                                >
                                    {formatState(state)}
                                </option>
                            ))}
                        </select>
                    </label>

                </div>

                {/* Lifecycle controls */}

                <div className="flex flex-wrap gap-2 mb-4">

                    <button
                        type="button"
                        className="platform-btn"
                        disabled
                        title="Backend integration required"
                    >
                        <Play size={14} />
                        Start
                    </button>

                    <button
                        type="button"
                        className="platform-btn"
                        disabled
                        title="Backend integration required"
                    >
                        <Square size={14} />
                        Stop
                    </button>

                    <button
                        type="button"
                        className="platform-btn"
                        disabled
                        title="Backend integration required"
                    >
                        <RotateCw size={14} />
                        Restart
                    </button>

                    <button
                        type="button"
                        className="platform-btn"
                        disabled
                        title="Backend integration required"
                    >
                        <Terminal size={14} />
                        Connect
                    </button>

                    <button
                        type="button"
                        className="platform-btn"
                        disabled
                        title="Deletion is not integrated yet"
                    >
                        <Trash2 size={14} />
                        Delete
                    </button>

                </div>

                {/* Actual database records */}

                <div style={{ overflowX: 'auto' }}>

                    <table
                        style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            textAlign: 'left',
                            fontSize: 13
                        }}
                    >
                        <thead>
                            <tr
                                style={{
                                    borderBottom:
                                        '1px solid rgba(128,128,128,0.25)'
                                }}
                            >
                                {[
                                    'Name',
                                    'Instance ID',
                                    'State',
                                    'Type',
                                    'vCPU',
                                    'RAM',
                                    'Storage',
                                    'Private IP',
                                    'Created at',
                                    'Actions'
                                ].map(heading => (
                                    <th
                                        key={heading}
                                        style={{
                                            padding: '12px',
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>

                            {databaseReady &&
                                filteredInstances.map(instance => (
                                    <tr
                                        key={instance.id}
                                        style={{
                                            borderBottom:
                                                '1px solid rgba(128,128,128,0.15)'
                                        }}
                                    >
                                        <td style={{ padding: 12 }}>
                                            <div className="flex items-center gap-2">

                                                <Server
                                                    size={16}
                                                    style={{
                                                        color: '#3b82f6',
                                                        flexShrink: 0
                                                    }}
                                                />

                                                <button
                                                    type="button"
                                                    className="font-semibold text-left"
                                                    style={{
                                                        color: '#3b82f6'
                                                    }}
                                                    onClick={() =>
                                                        navigate(
                                                            `/virtual-machines/instances/${instance.id}`
                                                        )
                                                    }
                                                >
                                                    {instance.name}
                                                </button>

                                            </div>
                                        </td>

                                        <td
                                            style={{
                                                padding: 12,
                                                minWidth: 170,
                                                maxWidth: 220,
                                                overflowWrap: 'anywhere',
                                                fontFamily: 'monospace',
                                                fontSize: 11
                                            }}
                                        >
                                            {instance.id}
                                        </td>

                                        <td style={{ padding: 12 }}>
                                            <StateBadge
                                                state={instance.state}
                                            />
                                        </td>

                                        <td style={{ padding: 12 }}>
                                            {instance.instance_type}
                                        </td>

                                        <td style={{ padding: 12 }}>
                                            {instance.vcpus}
                                        </td>

                                        <td
                                            style={{
                                                padding: 12,
                                                whiteSpace: 'nowrap'
                                            }}
                                        >
                                            {Number(instance.ram_mib) / 1024} GiB
                                        </td>

                                        <td
                                            style={{
                                                padding: 12,
                                                whiteSpace: 'nowrap'
                                            }}
                                        >
                                            {instance.disk_gib} GiB
                                        </td>

                                        <td style={{ padding: 12 }}>
                                            {instance.private_ip || 'Not assigned'}
                                        </td>

                                        <td
                                            style={{
                                                padding: 12,
                                                minWidth: 150
                                            }}
                                        >
                                            {formatDate(instance.created_at)}
                                        </td>

                                        <td style={{ padding: 12 }}>
                                            <button
                                                type="button"
                                                className="platform-btn"
                                                onClick={() =>
                                                    navigate(
                                                        `/virtual-machines/instances/${instance.id}`
                                                    )
                                                }
                                            >
                                                Details
                                                <ArrowRight size={14} />
                                            </button>
                                        </td>

                                    </tr>
                                ))}

                            {loading && (
                                <tr>
                                    <td
                                        colSpan={10}
                                        style={{
                                            textAlign: 'center',
                                            padding: 40
                                        }}
                                    >
                                        Loading instance records...
                                    </td>
                                </tr>
                            )}

                            {!loading && !databaseReady && (
                                <tr>
                                    <td
                                        colSpan={10}
                                        style={{
                                            textAlign: 'center',
                                            padding: 40
                                        }}
                                    >
                                        Database records unavailable.
                                    </td>
                                </tr>
                            )}

                            {databaseReady &&
                                filteredInstances.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={10}
                                            style={{
                                                textAlign: 'center',
                                                padding: 40
                                            }}
                                        >
                                            <Server
                                                size={36}
                                                style={{
                                                    margin: '0 auto 12px',
                                                    opacity: 0.5
                                                }}
                                            />

                                            <h3 className="font-semibold">
                                                {total === 0
                                                    ? 'No instances yet'
                                                    : 'No matching instances'}
                                            </h3>

                                            <p className="text-sm opacity-70 mt-2">
                                                {total === 0
                                                    ? 'Launch your first instance request.'
                                                    : 'Try changing your search or filter.'}
                                            </p>

                                            {total === 0 && (
                                                <button
                                                    type="button"
                                                    className="platform-btn platform-btn-primary mt-4"
                                                    onClick={() =>
                                                        navigate(
                                                            '/virtual-machines/launch'
                                                        )
                                                    }
                                                >
                                                    <Plus size={16} />
                                                    Launch instance
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                )}

                        </tbody>
                    </table>

                </div>

            </div>

            {/* Resource summaries */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">

                <div className="platform-panel platform-form-panel">

                    <div className="flex items-center gap-2">
                        <Cpu
                            size={20}
                            style={{ color: '#3b82f6' }}
                        />

                        <h2 className="font-semibold">
                            Requested compute
                        </h2>
                    </div>

                    <dl className="space-y-3 mt-4 text-sm">
                        <div>
                            <dt className="opacity-70">
                                Total requested vCPU
                            </dt>

                            <dd className="text-xl font-semibold">
                                {databaseReady ? totalCpu : '—'}
                            </dd>
                        </div>

                        <div>
                            <dt className="opacity-70">
                                Total requested memory
                            </dt>

                            <dd className="text-xl font-semibold">
                                {databaseReady
                                    ? `${totalMemory} GiB`
                                    : '—'}
                            </dd>
                        </div>
                    </dl>

                    <p className="text-xs opacity-70 mt-3">
                        Requested resources, not live host usage.
                    </p>

                </div>

                <div className="platform-panel platform-form-panel">

                    <div className="flex items-center gap-2">
                        <HardDrive
                            size={20}
                            style={{ color: '#8b5cf6' }}
                        />

                        <h2 className="font-semibold">
                            Requested storage
                        </h2>
                    </div>

                    <dl className="space-y-3 mt-4 text-sm">

                        <div>
                            <dt className="opacity-70">
                                Total requested root storage
                            </dt>

                            <dd className="text-xl font-semibold">
                                {databaseReady
                                    ? `${totalStorage} GiB`
                                    : '—'}
                            </dd>
                        </div>

                        <div>
                            <dt className="opacity-70">
                                Disk format
                            </dt>

                            <dd>QCOW2 — planned</dd>
                        </div>

                    </dl>

                    <p className="text-xs opacity-70 mt-3">
                        Physical storage allocation is pending.
                    </p>

                </div>

                <div className="platform-panel platform-form-panel">

                    <div className="flex items-center gap-2">
                        <Database
                            size={20}
                            style={{ color: '#22c55e' }}
                        />

                        <h2 className="font-semibold">
                            Database and compute
                        </h2>
                    </div>

                    <dl className="space-y-3 mt-4 text-sm">

                        <div>
                            <dt className="opacity-70">
                                Database
                            </dt>

                            <dd
                                style={{
                                    color: databaseReady
                                        ? '#22c55e'
                                        : '#d97706'
                                }}
                            >
                                {databaseReady
                                    ? 'Connected'
                                    : 'Not verified'}
                            </dd>
                        </div>

                        <div>
                            <dt className="opacity-70">
                                Compute technology
                            </dt>

                            <dd>KVM / QEMU / Libvirt</dd>
                        </div>

                        <div>
                            <dt className="opacity-70">
                                Compute integration
                            </dt>

                            <dd style={{ color: '#d97706' }}>
                                Pending
                            </dd>
                        </div>

                    </dl>

                </div>

            </div>

        </section>
    );
}
