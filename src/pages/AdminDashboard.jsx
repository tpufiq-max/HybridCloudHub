import {
    useState,
    useEffect,
    useCallback
} from 'react';

import { useNavigate } from 'react-router-dom';

import {
    ShieldCheck,
    Users,
    Server,
    Play,
    Square,
    Camera,
    XCircle,
    Cpu,
    MemoryStick,
    HardDrive,
    Database,
    Network,
    Layers,
    Activity,
    RefreshCw,
    Search,
    Info,
    Lock,
    ClipboardList,
    ArrowRight
} from 'lucide-react';

import { PageHeader } from '../components/Ui.jsx';

import { useAuth } from '../context/AuthContext.jsx';

import {
    getAdminDashboardData
} from '../services/adminService.js';

const tabs = [
    'Overview',
    'Users',
    'Instances',
    'System Health',
    'Access Control'
];

const hostResources = [
    {
        label: 'CPU utilization',
        icon: Cpu,
        color: '#60a5fa'
    },
    {
        label: 'Memory utilization',
        icon: MemoryStick,
        color: '#a78bfa'
    },
    {
        label: 'Storage utilization',
        icon: HardDrive,
        color: '#22c55e'
    },
    {
        label: 'Virtual machine capacity',
        icon: Server,
        color: '#f59e0b'
    }
];

function formatDate(value) {

    return value
        ? new Date(value).toLocaleString()
        : '—';

}

function EmptyState({ icon: Icon, title, description }) {

    return (

        <div
            style={{
                padding: '55px 20px',
                textAlign: 'center'
            }}
        >

            <div className="flex justify-center mb-4">
                <Icon size={46} color="#64748b" />
            </div>

            <h3 className="text-lg font-semibold">
                {title}
            </h3>

            <p className="text-sm opacity-70 mt-2">
                {description}
            </p>

        </div>

    );

}

function DataTable({ headings, children }) {

    return (

        <div style={{ overflowX: 'auto' }}>

            <table
                style={{
                    width: '100%',
                    minWidth: 850,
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

                        {headings.map(heading => (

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
                    {children}
                </tbody>

            </table>

        </div>

    );

}

function StatusText({ value }) {

    const colors = {
        admin: '#22c55e',
        user: '#60a5fa',
        running: '#22c55e',
        stopped: '#f59e0b',
        failed: '#ef4444',
        pending: '#38bdf8',
        provisioning: '#38bdf8',
        success: '#22c55e',
        cancelled: '#94a3b8'
    };

    return (

        <span
            style={{
                color: colors[value] || '#94a3b8',
                fontWeight: 600,
                fontSize: 12,
                textTransform: 'capitalize'
            }}
        >

            {value || 'Unknown'}

        </span>

    );

}

export default function AdminDashboard() {

    const navigate = useNavigate();

    const {
        user,
        profile,
        isAdmin,
        profileLoading,
        profileError
    } = useAuth();

    const [activeTab, setActiveTab] =
        useState('Overview');

    const [search, setSearch] =
        useState('');

    const [roleFilter, setRoleFilter] =
        useState('all');

    const [instanceFilter, setInstanceFilter] =
        useState('all');

    const [dashboardData, setDashboardData] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState('');

    const [refreshVersion, setRefreshVersion] =
        useState(0);

    const adminVerified = Boolean(
        user &&
        profile &&
        profile.id === user.id &&
        isAdmin &&
        !profileLoading &&
        !profileError
    );

    const refresh = useCallback(() => {

        setRefreshVersion(previous => previous + 1);

    }, []);

    // Retrieve actual Supabase records.

    useEffect(() => {

        let cancelled = false;

        setDashboardData(null);
        setError('');

        if (!adminVerified) {

            setLoading(false);

            return;

        }

        setLoading(true);

        async function loadDashboard() {

            try {

                const result =
                    await getAdminDashboardData();

                if (!cancelled) {

                    setDashboardData(result);

                }

            } catch (requestError) {

                if (!cancelled) {

                    setDashboardData(null);

                    setError(
                        requestError?.message ||
                        'Unable to retrieve administrator records.'
                    );

                }

            } finally {

                if (!cancelled) {

                    setLoading(false);

                }

            }

        }

        loadDashboard();

        return () => {

            cancelled = true;

        };

    }, [
        adminVerified,
        user?.id,
        refreshVersion
    ]);

    const databaseConnected = Boolean(
        adminVerified &&
        dashboardData?.databaseConnected &&
        !error &&
        !loading
    );

    const users = databaseConnected
        ? dashboardData.users
        : [];

    const instances = databaseConnected
        ? dashboardData.instances
        : [];

    const activities = databaseConnected
        ? dashboardData.activities
        : [];

    const counts = databaseConnected
        ? dashboardData.statistics
        : {};

    const statistics = [
        {
            label: 'Registered users',
            value: counts.totalUsers,
            icon: Users,
            color: '#60a5fa'
        },
        {
            label: 'Total instances',
            value: counts.totalInstances,
            icon: Server,
            color: '#a78bfa'
        },
        {
            label: 'Running instances',
            value: counts.runningInstances,
            icon: Play,
            color: '#22c55e'
        },
        {
            label: 'Stopped instances',
            value: counts.stoppedInstances,
            icon: Square,
            color: '#f59e0b'
        },
        {
            label: 'Total snapshots',
            value: counts.totalSnapshots,
            icon: Camera,
            color: '#38bdf8'
        },
        {
            label: 'Failed operations',
            value: counts.failedOperations,
            icon: XCircle,
            color: '#ef4444'
        },
        {
            label: 'Storage volumes',
            value: counts.totalVolumes,
            icon: HardDrive,
            color: '#a78bfa'
        },
        {
            label: 'Registered servers',
            value: counts.totalServers,
            icon: Database,
            color: '#60a5fa'
        }
    ];

    const filteredUsers = users.filter(item => {

        const query = search.trim().toLowerCase();

        const matchesSearch = [
            item.id,
            item.name,
            item.role
        ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(query);

        const matchesRole =
            roleFilter === 'all' ||
            item.role === roleFilter;

        return matchesSearch && matchesRole;

    });

    const filteredInstances = instances.filter(item => {

        const query = search.trim().toLowerCase();

        const matchesSearch = [
            item.id,
            item.name,
            item.owner_id,
            item.private_ip
        ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase()
            .includes(query);

        const matchesState =
            instanceFilter === 'all' ||
            item.state === instanceFilter;

        return matchesSearch && matchesState;

    });

    function changeTab(tab) {

        setActiveTab(tab);
        setSearch('');
        setRoleFilter('all');
        setInstanceFilter('all');

    }

    function RefreshButton({ label = 'Refresh' }) {

        return (

            <button
                type="button"
                className="platform-btn"
                disabled={loading || !adminVerified}
                onClick={refresh}
            >

                <RefreshCw size={16} />

                {loading ? 'Loading...' : label}

            </button>

        );

    }

    function SystemHealth() {

        const services = [
            {
                name: 'Kali Linux compute host',
                description: 'Physical infrastructure host',
                icon: Server,
                status: 'Not verified'
            },
            {
                name: 'KVM / QEMU',
                description: 'Virtualization engine',
                icon: Cpu,
                status: 'Not verified'
            },
            {
                name: 'Libvirt',
                description: 'Virtual machine management',
                icon: Layers,
                status: 'Not verified'
            },
            {
                name: 'FastAPI backend',
                description: 'Cloud management API',
                icon: Network,
                status: 'Integration pending'
            },
            {
                name: 'Supabase database',
                description: 'Cloud resource persistence',
                icon: Database,
                status: databaseConnected
                    ? 'Query successful'
                    : 'Not verified'
            },
            {
                name: 'Authentication',
                description: 'Administrator identity and role',
                icon: ShieldCheck,
                status: databaseConnected
                    ? 'Verified'
                    : 'Not verified'
            },
            {
                name: 'Activity logging',
                description: 'Database audit records',
                icon: ClipboardList,
                status: databaseConnected
                    ? 'Read access verified'
                    : 'Not verified'
            }
        ];

        return (

            <div
                className="platform-panel"
                style={{ padding: 20 }}
            >

                <div className="flex justify-between items-center gap-3 mb-5">

                    <div>

                        <h2 className="text-lg font-semibold">
                            System health
                        </h2>

                        <p className="text-sm opacity-70 mt-1">
                            Database and infrastructure availability
                        </p>

                    </div>

                    <RefreshButton />

                </div>

                {services.map(
                    ({ name, description, icon: Icon, status }) => (

                        <div
                            key={name}
                            className="flex flex-wrap justify-between items-center gap-3"
                            style={{
                                padding: '16px 0',
                                borderBottom:
                                    '1px solid rgba(148,163,184,0.12)'
                            }}
                        >

                            <div className="flex items-center gap-3">

                                <Icon size={22} color="#94a3b8" />

                                <div>

                                    <strong className="text-sm">
                                        {name}
                                    </strong>

                                    <p className="text-xs opacity-70 mt-1">
                                        {description}
                                    </p>

                                </div>

                            </div>

                            <span
                                style={{
                                    color: [
                                        'Verified',
                                        'Query successful',
                                        'Read access verified'
                                    ].includes(status)
                                        ? '#22c55e'
                                        : '#94a3b8',
                                    fontSize: 12
                                }}
                            >

                                {status}

                            </span>

                        </div>

                    )
                )}

            </div>

        );

    }

    const cellStyle = {
        padding: 14,
        borderBottom:
            '1px solid rgba(148,163,184,0.12)'
    };

    if (!adminVerified) {

        return (

            <EmptyState
                icon={Lock}
                title="Administrator access required"
                description="Your administrator permissions could not be verified."
            />

        );

    }

    return (

        <section>

            <PageHeader
                eyebrow="Administration / Overview"
                title="Admin Dashboard"
                description="Monitor registered users, database resources and platform operations."
            />

            {/* Database connection status */}

            <div className="platform-panel mb-5"
                style={{ padding: 18 }}
            >

                <div className="flex flex-wrap justify-between items-center gap-3">

                    <div className="flex items-center gap-3">

                        <Database
                            size={26}
                            color={
                                databaseConnected
                                    ? '#22c55e'
                                    : '#94a3b8'
                            }
                        />

                        <div>

                            <strong
                                style={{
                                    color: error
                                        ? '#ef4444'
                                        : databaseConnected
                                            ? '#22c55e'
                                            : '#94a3b8'
                                }}
                            >

                                {loading
                                    ? 'Connecting to Supabase...'
                                    : error
                                        ? 'Database query failed'
                                        : databaseConnected
                                            ? 'Supabase database connected'
                                            : 'Database unavailable'}

                            </strong>

                            <p className="text-xs opacity-70 mt-2">

                                {databaseConnected
                                    ? `Last refreshed: ${formatDate(
                                        dashboardData.fetchedAt
                                    )}`
                                    : 'Retrieving administrator records'}

                            </p>

                        </div>

                    </div>

                    <RefreshButton label="Refresh database" />

                </div>

                {error && (

                    <div
                        role="alert"
                        className="mt-4"
                        style={{
                            padding: 12,
                            borderRadius: 7,
                            color: '#f87171',
                            background:
                                'rgba(239,68,68,0.10)'
                        }}
                    >

                        {error}

                    </div>

                )}

            </div>

            {/* Dashboard tabs */}

            <div
                className="platform-panel my-5"
                style={{ padding: 10 }}
            >

                <div className="flex flex-wrap gap-2">

                    {tabs.map(tab => (

                        <button
                            key={tab}
                            type="button"
                            onClick={() => changeTab(tab)}
                            style={{
                                padding: '11px 17px',
                                borderRadius: 7,
                                fontSize: 13,
                                fontWeight: 600,
                                cursor: 'pointer',
                                color: activeTab === tab
                                    ? '#60a5fa'
                                    : '#94a3b8',
                                background: activeTab === tab
                                    ? 'rgba(59,130,246,0.15)'
                                    : 'transparent',
                                border: activeTab === tab
                                    ? '1px solid rgba(59,130,246,0.25)'
                                    : '1px solid transparent'
                            }}
                        >

                            {tab}

                        </button>

                    ))}

                </div>

            </div>

            {/* OVERVIEW */}

            {activeTab === 'Overview' && (

                <>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">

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

                                        <Icon size={24} color={color} />

                                    </div>

                                    <div
                                        style={{
                                            fontSize: 30,
                                            fontWeight: 700,
                                            marginTop: 15
                                        }}
                                    >

                                        {databaseConnected
                                            ? value ?? '—'
                                            : '—'}

                                    </div>

                                    <p className="text-xs opacity-60 mt-2">
                                        Supabase database records
                                    </p>

                                </div>

                            )
                        )}

                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

                        <div
                            className="platform-panel"
                            style={{ padding: 20 }}
                        >

                            <div className="flex items-center gap-3 mb-5">

                                <Cpu size={24} color="#60a5fa" />

                                <h2 className="text-lg font-semibold">
                                    Compute host capacity
                                </h2>

                            </div>

                            {hostResources.map(
                                ({ label, icon: Icon, color }) => (

                                    <div key={label} className="mb-6">

                                        <div className="flex justify-between items-center gap-3 mb-3">

                                            <div className="flex items-center gap-2">

                                                <Icon size={18} color={color} />

                                                <span className="text-sm">
                                                    {label}
                                                </span>

                                            </div>

                                            <span className="text-xs opacity-60">
                                                Unavailable
                                            </span>

                                        </div>

                                        <div
                                            style={{
                                                height: 8,
                                                borderRadius: 10,
                                                background:
                                                    'rgba(148,163,184,0.15)'
                                            }}
                                        />

                                    </div>

                                )
                            )}

                            <div className="platform-callout platform-callout-blue">

                                <Info size={20} />

                                <p className="text-sm">
                                    Live compute utilization requires
                                    Kali backend integration.
                                    Database counts do not represent
                                    physical host utilization.
                                </p>

                            </div>

                        </div>

                        <SystemHealth />

                    </div>

                    {/* Administration modules */}

                    <div
                        className="platform-panel mt-5"
                        style={{ padding: 20 }}
                    >

                        <h2 className="text-lg font-semibold mb-4">
                            Administration modules
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">

                            {[
                                {
                                    label: 'User management',
                                    description: 'View registered profiles',
                                    icon: Users,
                                    action: () => changeTab('Users')
                                },
                                {
                                    label: 'Instance management',
                                    description: 'View stored VM records',
                                    icon: Server,
                                    action: () => changeTab('Instances')
                                },
                                {
                                    label: 'Activity logs',
                                    description: 'Open audit module',
                                    icon: ClipboardList,
                                    action: () => navigate('/activity-logs')
                                },
                                {
                                    label: 'Access control',
                                    description: 'Review permissions',
                                    icon: Lock,
                                    action: () => changeTab('Access Control')
                                }
                            ].map(
                                ({ label, description, icon: Icon, action }) => (

                                    <button
                                        key={label}
                                        type="button"
                                        onClick={action}
                                        style={{
                                            textAlign: 'left',
                                            padding: 16,
                                            borderRadius: 8,
                                            cursor: 'pointer',
                                            background:
                                                'rgba(148,163,184,0.06)',
                                            border:
                                                '1px solid rgba(148,163,184,0.12)'
                                        }}
                                    >

                                        <Icon size={25} color="#60a5fa" />

                                        <h3 className="font-semibold mt-3">
                                            {label}
                                        </h3>

                                        <p className="text-xs opacity-70 mt-2">
                                            {description}
                                        </p>

                                        <div className="flex items-center gap-2 mt-4 text-sm">

                                            Open module

                                            <ArrowRight size={15} />

                                        </div>

                                    </button>

                                )
                            )}

                        </div>

                    </div>

                    {/* Recent database activity */}

                    <div
                        className="platform-panel mt-5"
                        style={{ padding: 20 }}
                    >

                        <h2 className="text-lg font-semibold mb-4">
                            Recent activity
                        </h2>

                        <DataTable
                            headings={[
                                'Activity ID',
                                'Operation',
                                'Resource',
                                'Status',
                                'Timestamp'
                            ]}
                        >

                            {activities.slice(0, 5).map(item => (

                                <tr key={item.id}>

                                    <td style={cellStyle}>{item.id}</td>

                                    <td style={cellStyle}>{item.operation}</td>

                                    <td style={cellStyle}>
                                        {item.resource_name || item.resource_type}
                                    </td>

                                    <td style={cellStyle}>
                                        <StatusText value={item.status} />
                                    </td>

                                    <td style={cellStyle}>
                                        {formatDate(item.created_at)}
                                    </td>

                                </tr>

                            ))}

                        </DataTable>

                        {activities.length === 0 && (

                            <EmptyState
                                icon={ClipboardList}
                                title={
                                    databaseConnected
                                        ? 'No activity records yet'
                                        : 'Activity records unavailable'
                                }
                                description={
                                    databaseConnected
                                        ? 'No operation events have been stored.'
                                        : 'Waiting for a successful database query.'
                                }
                            />

                        )}

                    </div>

                </>

            )}

            {/* USERS */}

            {activeTab === 'Users' && (

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                        <div>

                            <h2 className="text-lg font-semibold">
                                User management
                            </h2>

                            <p className="text-sm opacity-70 mt-1">
                                Actual registered profiles and database roles
                            </p>

                        </div>

                        <RefreshButton label="Refresh users" />

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">

                        <div className="flex items-center gap-3">

                            <Search size={19} color="#94a3b8" />

                            <input
                                className="platform-input"
                                placeholder="Search user ID, name or role..."
                                aria-label="Search users"
                                value={search}
                                onChange={event =>
                                    setSearch(event.target.value)
                                }
                                style={{ width: '100%' }}
                            />

                        </div>

                        <select
                            className="platform-input"
                            aria-label="Filter users by role"
                            value={roleFilter}
                            onChange={event =>
                                setRoleFilter(event.target.value)
                            }
                        >

                            <option value="all">All roles</option>
                            <option value="user">Normal user</option>
                            <option value="admin">Administrator</option>

                        </select>

                    </div>

                    <p className="text-xs opacity-70 mb-4">

                        Showing {filteredUsers.length} matching profiles
                        from the latest {users.length} loaded records.
                        Total profiles: {counts.totalUsers ?? '—'}.

                    </p>

                    <DataTable
                        headings={[
                            'User ID',
                            'Name',
                            'Role',
                            'Created',
                            'Updated',
                            'Actions'
                        ]}
                    >

                        {filteredUsers.map(item => (

                            <tr key={item.id}>

                                <td style={cellStyle}>{item.id}</td>

                                <td style={cellStyle}>
                                    {item.name || '—'}
                                </td>

                                <td style={cellStyle}>
                                    <StatusText value={item.role} />
                                </td>

                                <td style={cellStyle}>
                                    {formatDate(item.created_at)}
                                </td>

                                <td style={cellStyle}>
                                    {formatDate(item.updated_at)}
                                </td>

                                <td style={cellStyle}>

                                    <button
                                        className="platform-btn"
                                        disabled
                                        title="Secure role management API pending"
                                    >

                                        Manage role

                                    </button>

                                </td>

                            </tr>

                        ))}

                    </DataTable>

                    {filteredUsers.length === 0 && (

                        <EmptyState
                            icon={Users}
                            title={
                                databaseConnected
                                    ? 'No matching users'
                                    : 'User records unavailable'
                            }
                            description={
                                databaseConnected
                                    ? 'Try changing the search or role filter.'
                                    : 'Waiting for a successful database query.'
                            }
                        />

                    )}

                    <div className="platform-callout mt-5">

                        <Lock size={20} />

                        <p className="text-sm">

                            Authentication emails and account status
                            require a secure backend endpoint.
                            Administrator role changes are disabled.

                        </p>

                    </div>

                </div>

            )}

            {/* INSTANCES */}

            {activeTab === 'Instances' && (

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                        <div>

                            <h2 className="text-lg font-semibold">
                                Platform-wide instances
                            </h2>

                            <p className="text-sm opacity-70 mt-1">
                                Actual non-deleted Supabase instance records
                            </p>

                        </div>

                        <RefreshButton label="Refresh instances" />

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">

                        <div className="flex items-center gap-3">

                            <Search size={19} color="#94a3b8" />

                            <input
                                className="platform-input"
                                placeholder="Search instance ID, name, owner or IP..."
                                aria-label="Search instances"
                                value={search}
                                onChange={event =>
                                    setSearch(event.target.value)
                                }
                                style={{ width: '100%' }}
                            />

                        </div>

                        <select
                            className="platform-input"
                            aria-label="Filter instances by state"
                            value={instanceFilter}
                            onChange={event =>
                                setInstanceFilter(event.target.value)
                            }
                        >

                            {[
                                'all',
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

                                <option key={state} value={state}>

                                    {state === 'all'
                                        ? 'All states'
                                        : state}

                                </option>

                            ))}

                        </select>

                    </div>

                    <p className="text-xs opacity-70 mb-4">

                        Showing {filteredInstances.length} matching instances
                        from the latest {instances.length} loaded records.
                        Total instances: {counts.totalInstances ?? '—'}.

                    </p>

                    <DataTable
                        headings={[
                            'Instance ID',
                            'Name',
                            'Owner ID',
                            'State',
                            'Type',
                            'Private IP',
                            'Created',
                            'Actions'
                        ]}
                    >

                        {filteredInstances.map(item => (

                            <tr key={item.id}>

                                <td style={cellStyle}>{item.id}</td>

                                <td style={cellStyle}>{item.name}</td>

                                <td style={cellStyle}>{item.owner_id}</td>

                                <td style={cellStyle}>
                                    <StatusText value={item.state} />
                                </td>

                                <td style={cellStyle}>
                                    {item.instance_type}
                                </td>

                                <td style={cellStyle}>
                                    {item.private_ip || '—'}
                                </td>

                                <td style={cellStyle}>
                                    {formatDate(item.created_at)}
                                </td>

                                <td style={cellStyle}>

                                    <button
                                        className="platform-btn"
                                        disabled
                                        title="Instance details integration pending"
                                    >

                                        View details

                                    </button>

                                </td>

                            </tr>

                        ))}

                    </DataTable>

                    {filteredInstances.length === 0 && (

                        <EmptyState
                            icon={Server}
                            title={
                                databaseConnected
                                    ? instances.length === 0
                                        ? 'No instances created yet'
                                        : 'No matching instances'
                                    : 'Instance records unavailable'
                            }
                            description={
                                databaseConnected
                                    ? 'Only actual stored VM records will appear here.'
                                    : 'Waiting for a successful database query.'
                            }
                        />

                    )}

                    <div className="platform-callout platform-callout-blue mt-5">

                        <Info size={20} />

                        <p className="text-sm">

                            Instance states are retrieved from Supabase.
                            Live Libvirt synchronization and VM creation
                            are pending backend integration.

                        </p>

                    </div>

                </div>

            )}

            {/* SYSTEM HEALTH */}

            {activeTab === 'System Health' && (

                <>

                    <SystemHealth />

                    <div
                        className="platform-panel mt-5"
                        style={{ padding: 20 }}
                    >

                        <div className="flex items-center gap-3 mb-4">

                            <Activity size={24} color="#22c55e" />

                            <h2 className="text-lg font-semibold">
                                Infrastructure architecture
                            </h2>

                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">

                            {[
                                {
                                    title: 'Frontend',
                                    description: 'React management interface',
                                    icon: Layers
                                },
                                {
                                    title: 'Database',
                                    description: 'Supabase PostgreSQL and authentication',
                                    icon: Database
                                },
                                {
                                    title: 'Management API',
                                    description: 'FastAPI cloud orchestration',
                                    icon: Network
                                },
                                {
                                    title: 'Compute host',
                                    description: 'Kali Linux, KVM, QEMU and Libvirt',
                                    icon: Server
                                }
                            ].map(
                                ({ title, description, icon: Icon }) => (

                                    <div
                                        key={title}
                                        style={{
                                            padding: 18,
                                            borderRadius: 8,
                                            background:
                                                'rgba(148,163,184,0.06)'
                                        }}
                                    >

                                        <Icon size={26} color="#60a5fa" />

                                        <h3 className="font-semibold mt-3">
                                            {title}
                                        </h3>

                                        <p className="text-xs opacity-70 mt-2">
                                            {description}
                                        </p>

                                    </div>

                                )
                            )}

                        </div>

                    </div>

                </>

            )}

            {/* ACCESS CONTROL */}

            {activeTab === 'Access Control' && (

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-4">

                        <ShieldCheck size={25} color="#22c55e" />

                        <h2 className="text-lg font-semibold">
                            Role-based access control
                        </h2>

                    </div>

                    <p className="text-sm opacity-70 mb-5">

                        Current database read policies and
                        planned backend permissions.

                    </p>

                    <DataTable
                        headings={[
                            'Permission',
                            'Normal user',
                            'Administrator',
                            'Implementation'
                        ]}
                    >

                        {[
                            [
                                'View own profile',
                                'Allowed',
                                'Allowed',
                                'Database policy configured'
                            ],
                            [
                                'View all user profiles',
                                'Restricted',
                                'Allowed',
                                'Database policy configured'
                            ],
                            [
                                'View own instances',
                                'Allowed',
                                'Allowed',
                                'Database policy configured'
                            ],
                            [
                                'View all instances',
                                'Restricted',
                                'Allowed',
                                'Database policy configured'
                            ],
                            [
                                'View own activity logs',
                                'Allowed',
                                'Allowed',
                                'Database policy configured'
                            ],
                            [
                                'View all activity logs',
                                'Restricted',
                                'Allowed',
                                'Database policy configured'
                            ],
                            [
                                'Open Admin Dashboard',
                                'Restricted',
                                'Allowed',
                                'Frontend verified'
                            ],
                            [
                                'Create and manage own VMs',
                                'Planned',
                                'Planned',
                                'Backend pending'
                            ],
                            [
                                'Manage user roles',
                                'Restricted',
                                'Planned',
                                'Backend pending'
                            ],
                            [
                                'View physical host capacity',
                                'Restricted',
                                'Planned',
                                'Backend pending'
                            ]
                        ].map(
                            ([permission, normal, admin, status]) => (

                                <tr key={permission}>

                                    <td style={cellStyle}>
                                        {permission}
                                    </td>

                                    <td style={cellStyle}>
                                        {normal}
                                    </td>

                                    <td style={cellStyle}>
                                        {admin}
                                    </td>

                                    <td style={cellStyle}>
                                        {status}
                                    </td>

                                </tr>

                            )
                        )}

                    </DataTable>

                </div>

            )}

            {/* Security notice */}

            <div className="platform-callout mt-5">

                <Lock size={22} color="#f59e0b" />

                <div>

                    <strong>Administrative security</strong>

                    <p className="text-sm mt-2">

                        Database queries use the authenticated
                        Supabase session and Row Level Security.
                        Privileged compute operations require
                        separate backend authorization.

                    </p>

                </div>

            </div>

        </section>

    );

}