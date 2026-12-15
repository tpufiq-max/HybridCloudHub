
import { useState } from 'react';

import {
    ClipboardList,
    CheckCircle,
    XCircle,
    Ban,
    Search,
    RefreshCw,
    Download,
    ShieldCheck,
    Database,
    Clock,
    Info,
    Filter
} from 'lucide-react';

import { PageHeader } from '../components/Ui.jsx';

const initialFilters = {
    search: '',
    operation: 'all',
    status: 'all',
    resource: 'all',
    date: 'all'
};

export default function ActivityLogs() {

    const [filters, setFilters] =
        useState(initialFilters);

    // Real activity records will be loaded
    // from our Supabase database.

    const activities = [];
    const apiConnected = false;

    function updateFilter(field, value) {

        setFilters(previous => ({
            ...previous,
            [field]: value
        }));

    }

    function resetFilters() {

        setFilters(initialFilters);

    }

    const filteredActivities = activities.filter(activity => {

        const query = filters.search.trim().toLowerCase();

        const searchableText = [
            activity.id,
            activity.operation,
            activity.resource_id,
            activity.resource_name,
            activity.user_name,
            activity.description
        ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

        const matchesSearch =
            searchableText.includes(query);

        const matchesOperation =
            filters.operation === 'all' ||
            activity.operation === filters.operation;

        const matchesStatus =
            filters.status === 'all' ||
            activity.status === filters.status;

        const matchesResource =
            filters.resource === 'all' ||
            activity.resource_type === filters.resource;

        let matchesDate = true;

        if (filters.date !== 'all') {

            const timestamp =
                new Date(activity.created_at).getTime();

            const days = Number(filters.date);

            const cutoff =
                Date.now() - days * 24 * 60 * 60 * 1000;

            matchesDate =
                Number.isFinite(timestamp) &&
                timestamp >= cutoff &&
                timestamp <= Date.now();

        }

        return (
            matchesSearch &&
            matchesOperation &&
            matchesStatus &&
            matchesResource &&
            matchesDate
        );

    });

    const statistics = [
        {
            label: 'Total activities',
            value: activities.length,
            icon: ClipboardList,
            color: '#60a5fa'
        },
        {
            label: 'Successful operations',
            value: activities.filter(
                item => item.status === 'success'
            ).length,
            icon: CheckCircle,
            color: '#22c55e'
        },
        {
            label: 'Failed operations',
            value: activities.filter(
                item => item.status === 'failed'
            ).length,
            icon: XCircle,
            color: '#ef4444'
        },
        {
            label: 'Cancelled operations',
            value: activities.filter(
                item => item.status === 'cancelled'
            ).length,
            icon: Ban,
            color: '#f59e0b'
        }
    ];

    const statusColors = {
        success: '#22c55e',
        failed: '#f87171',
        cancelled: '#fbbf24',
        pending: '#60a5fa'
    };

    return (

        <section>

            <PageHeader
                eyebrow="Workspace / Audit"
                title="Activity Logs"
                description="Monitor, track and audit resource operations across the cloud platform."
            />

            {/* Database integration notice */}

            {!apiConnected && (

                <div className="platform-callout platform-callout-blue">

                    <Info size={20} />

                    <div>

                        <strong>
                            Activity logging integration pending
                        </strong>

                        <p className="text-sm mt-2">

                            Activity records will be available
                            after our database and backend
                            are connected. No activity records
                            have been loaded.

                        </p>

                    </div>

                </div>

            )}

            {/* Activity statistics */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 my-5">

                {statistics.map(
                    ({ label, value, icon: Icon, color }) => (

                        <div
                            key={label}
                            className="platform-panel"
                            style={{ padding: 20 }}
                        >

                            <div className="flex justify-between items-center gap-3">

                                <span className="text-sm opacity-70">
                                    {label}
                                </span>

                                <Icon size={23} color={color} />

                            </div>

                            <div
                                style={{
                                    fontSize: 28,
                                    fontWeight: 700,
                                    marginTop: 15
                                }}
                            >

                                {apiConnected ? value : '—'}

                            </div>

                        </div>

                    )
                )}

            </div>

            {/* Activity management panel */}

            <div
                className="platform-panel"
                style={{ padding: 20 }}
            >

                <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                    <div>

                        <h2 className="text-xl font-semibold">
                            Platform activity
                        </h2>

                        <p className="text-sm opacity-70 mt-1">

                            View resource operations and their
                            execution results.

                        </p>

                    </div>

                    <div className="flex flex-wrap gap-2">

                        <button
                            className="platform-btn"
                            disabled
                            title="Database integration pending"
                        >

                            <RefreshCw size={16} />

                            Refresh

                        </button>

                        <button
                            className="platform-btn"
                            disabled
                            title="Activity export integration pending"
                        >

                            <Download size={16} />

                            Export CSV

                        </button>

                    </div>

                </div>

                {/* Search */}

                <div className="flex items-center gap-3 mb-4">

                    <Search size={20} color="#94a3b8" />

                    <input
                        className="platform-input"
                        placeholder="Search activity ID, resource ID, operation or user..."
                        aria-label="Search activity logs"
                        value={filters.search}
                        onChange={event =>
                            updateFilter('search', event.target.value)
                        }
                        style={{ width: '100%' }}
                    />

                </div>

                {/* Filters */}

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-4">

                    <label className="block text-sm">

                        Operation

                        <select
                            className="platform-input mt-2"
                            value={filters.operation}
                            onChange={event =>
                                updateFilter(
                                    'operation',
                                    event.target.value
                                )
                            }
                            style={{ width: '100%' }}
                        >

                            <option value="all">
                                All operations
                            </option>

                            <option value="create">
                                Create
                            </option>

                            <option value="start">
                                Start
                            </option>

                            <option value="stop">
                                Stop
                            </option>

                            <option value="restart">
                                Restart
                            </option>

                            <option value="delete">
                                Delete
                            </option>

                            <option value="cancel">
                                Cancel
                            </option>

                            <option value="restore">
                                Restore
                            </option>

                            <option value="update">
                                Update
                            </option>

                            <option value="attach">
                                Attach
                            </option>

                            <option value="detach">
                                Detach
                            </option>

                            <option value="deploy">
                                Deploy
                            </option>

                        </select>

                    </label>

                    <label className="block text-sm">

                        Status

                        <select
                            className="platform-input mt-2"
                            value={filters.status}
                            onChange={event =>
                                updateFilter(
                                    'status',
                                    event.target.value
                                )
                            }
                            style={{ width: '100%' }}
                        >

                            <option value="all">
                                All statuses
                            </option>

                            <option value="success">
                                Successful
                            </option>

                            <option value="failed">
                                Failed
                            </option>

                            <option value="cancelled">
                                Cancelled
                            </option>

                            <option value="pending">
                                Pending
                            </option>

                        </select>

                    </label>

                    <label className="block text-sm">

                        Resource type

                        <select
                            className="platform-input mt-2"
                            value={filters.resource}
                            onChange={event =>
                                updateFilter(
                                    'resource',
                                    event.target.value
                                )
                            }
                            style={{ width: '100%' }}
                        >

                            <option value="all">
                                All resource types
                            </option>

                            <option value="instance">
                                Virtual machine
                            </option>

                            <option value="snapshot">
                                Snapshot
                            </option>

                            <option value="volume">
                                Storage volume
                            </option>

                            <option value="key_pair">
                                SSH key pair
                            </option>

                            <option value="security_group">
                                Security group
                            </option>

                            <option value="image">
                                Machine image
                            </option>

                            <option value="server">
                                Server
                            </option>

                            <option value="deployment">
                                Deployment
                            </option>

                            <option value="user">
                                User account
                            </option>

                        </select>

                    </label>

                    <label className="block text-sm">

                        Date range

                        <select
                            className="platform-input mt-2"
                            value={filters.date}
                            onChange={event =>
                                updateFilter(
                                    'date',
                                    event.target.value
                                )
                            }
                            style={{ width: '100%' }}
                        >

                            <option value="all">
                                All dates
                            </option>

                            <option value="1">
                                Last 24 hours
                            </option>

                            <option value="7">
                                Last 7 days
                            </option>

                            <option value="30">
                                Last 30 days
                            </option>

                        </select>

                    </label>

                </div>

                <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                    <span className="text-sm opacity-70">

                        {apiConnected
                            ? `${filteredActivities.length} matching activities`
                            : 'Activity records not loaded'}

                    </span>

                    <button
                        className="platform-btn"
                        onClick={resetFilters}
                    >

                        <Filter size={16} />

                        Reset filters

                    </button>

                </div>

                {/* Activity records table */}

                <div style={{ overflowX: 'auto' }}>

                    <table
                        style={{
                            width: '100%',
                            minWidth: 1150,
                            borderCollapse: 'collapse',
                            fontSize: 13
                        }}
                    >

                        <thead>

                            <tr
                                style={{
                                    background:
                                        'rgba(148,163,184,0.08)'
                                }}
                            >

                                {[
                                    'Activity ID',
                                    'Operation',
                                    'Resource type',
                                    'Resource ID',
                                    'Resource name',
                                    'Performed by',
                                    'Status',
                                    'Timestamp',
                                    'Description'
                                ].map(heading => (

                                    <th
                                        key={heading}
                                        style={{
                                            padding: 14,
                                            textAlign: 'left'
                                        }}
                                    >

                                        {heading}

                                    </th>

                                ))}

                            </tr>

                        </thead>

                        <tbody>

                            {filteredActivities.map(activity => (

                                <tr
                                    key={activity.id}
                                    style={{
                                        borderBottom:
                                            '1px solid rgba(148,163,184,0.12)'
                                    }}
                                >

                                    <td style={{ padding: 14 }}>
                                        {activity.id}
                                    </td>

                                    <td>
                                        {activity.operation}
                                    </td>

                                    <td>
                                        {activity.resource_type}
                                    </td>

                                    <td>
                                        {activity.resource_id || '—'}
                                    </td>

                                    <td>
                                        {activity.resource_name || '—'}
                                    </td>

                                    <td>
                                        {activity.user_name || '—'}
                                    </td>

                                    <td>

                                        <span
                                            style={{
                                                color:
                                                    statusColors[activity.status] ||
                                                    '#94a3b8',
                                                fontWeight: 600
                                            }}
                                        >

                                            {activity.status}

                                        </span>

                                    </td>

                                    <td>

                                        {activity.created_at
                                            ? new Date(
                                                activity.created_at
                                            ).toLocaleString()
                                            : '—'}

                                    </td>

                                    <td>
                                        {activity.description || '—'}
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {/* Empty state */}

                {filteredActivities.length === 0 && (

                    <div
                        style={{
                            padding: '60px 20px',
                            textAlign: 'center'
                        }}
                    >

                        <div className="flex justify-center mb-4">

                            <ClipboardList
                                size={48}
                                color="#64748b"
                            />

                        </div>

                        <h3 className="text-lg font-semibold">

                            {apiConnected
                                ? 'No matching activities'
                                : 'Activity records unavailable'}

                        </h3>

                        <p className="text-sm opacity-70 mt-2">

                            {apiConnected
                                ? 'Try changing the search or filters.'
                                : 'Connect the database to view real platform activity records.'}

                        </p>

                    </div>

                )}

            </div>

            {/* Audit information cards */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <Database size={24} color="#60a5fa" />

                        <h3 className="font-semibold">
                            Database persistence
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">

                        Platform operations will be recorded
                        in Supabase with unique activity IDs,
                        resource references, operation results
                        and timestamps.

                    </p>

                </div>

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <Ban size={24} color="#f59e0b" />

                        <h3 className="font-semibold">
                            Cancellation tracking
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">

                        Confirmed configuration cancellations
                        will be recorded without creating
                        unnecessary virtual machines or
                        fabricated resource IDs.

                    </p>

                </div>

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <ShieldCheck size={24} color="#22c55e" />

                        <h3 className="font-semibold">
                            Audit access control
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">

                        Users will access their own activity
                        records. Authorized administrators
                        will have platform-wide audit access.

                        Database access policies are pending.

                    </p>

                </div>

            </div>

            {/* Audit record specification */}

            <div
                className="platform-panel mt-5"
                style={{ padding: 20 }}
            >

                <div className="flex items-center gap-3 mb-4">

                    <Clock size={23} color="#a78bfa" />

                    <h3 className="font-semibold">
                        Planned audit record structure
                    </h3>

                </div>

                <p className="text-sm opacity-70 mb-4">

                    Each recorded operation will contain
                    the following information.

                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

                    {[
                        ['Activity ID', 'Unique event identifier'],
                        ['User ID', 'Authenticated account'],
                        ['Resource ID', 'Associated cloud resource'],
                        ['Resource type', 'Infrastructure category'],
                        ['Operation', 'Requested action'],
                        ['Status', 'Operation result'],
                        ['Description', 'Safe event information'],
                        ['Timestamp', 'Database-recorded event time']
                    ].map(([label, description]) => (

                        <div
                            key={label}
                            style={{
                                padding: 15,
                                borderRadius: 8,
                                background:
                                    'rgba(148,163,184,0.06)'
                            }}
                        >

                            <strong className="text-sm">
                                {label}
                            </strong>

                            <p className="text-xs opacity-70 mt-2">
                                {description}
                            </p>

                        </div>

                    ))}

                </div>

            </div>

            {/* Security notice */}

            <div className="platform-callout mt-5">

                <ShieldCheck size={22} color="#22c55e" />

                <div>

                    <strong>
                        Audit data protection
                    </strong>

                    <p className="text-sm mt-2">

                        Activity logs must not contain
                        passwords, private SSH keys,
                        authentication tokens or other
                        sensitive credentials.

                        Audit records must be protected
                        against unauthorized modification
                        and deletion.

                    </p>

                </div>

            </div>

        </section>

    );

}
