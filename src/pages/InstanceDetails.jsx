
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
    ArrowLeft,
    Server,
    Cpu,
    MemoryStick,
    HardDrive,
    Network,
    ShieldCheck,
    Terminal,
    Play,
    Square,
    RotateCw,
    RefreshCw,
    Trash2,
    Clock,
    Info,
    KeyRound,
    Camera,
    Copy,
    Activity
} from 'lucide-react';

import { PageHeader } from '../components/Ui.jsx';

const tabs = [
    { name: 'Overview', icon: Server },
    { name: 'Networking', icon: Network },
    { name: 'Storage', icon: HardDrive },
    { name: 'Security', icon: ShieldCheck },
    { name: 'Activity', icon: Activity }
];

function InformationPanel({ title, icon: Icon, items }) {

    return (

        <div
            className="platform-panel"
            style={{ padding: 20 }}
        >

            <div className="flex items-center gap-3 mb-5">

                <Icon size={22} color="#60a5fa" />

                <h3 className="font-semibold">
                    {title}
                </h3>

            </div>

            {items.map(([label, value]) => (

                <div
                    key={label}
                    className="flex justify-between items-center gap-4"
                    style={{
                        padding: '13px 0',
                        borderBottom:
                            '1px solid rgba(148,163,184,0.12)'
                    }}
                >

                    <span className="text-sm opacity-70">
                        {label}
                    </span>

                    <strong
                        className="text-sm"
                        style={{
                            textAlign: 'right',
                            overflowWrap: 'anywhere'
                        }}
                    >
                        {value ?? '—'}
                    </strong>

                </div>

            ))}

        </div>

    );

}

export default function InstanceDetails() {

    const navigate = useNavigate();
    const { instanceId } = useParams();

    const [activeTab, setActiveTab] =
        useState('Overview');

    // Real instance data will be loaded
    // after database and compute API integration.

    const instance = null;
    const apiConnected = false;

    const actions = [
        { label: 'Start', icon: Play },
        { label: 'Stop', icon: Square },
        { label: 'Restart', icon: RotateCw },
        { label: 'Connect', icon: Terminal },
        { label: 'Refresh', icon: RefreshCw },
        { label: 'Delete', icon: Trash2 }
    ];

    return (

        <section>

            {/* Back navigation */}

            <button
                className="platform-btn mb-4"
                onClick={() =>
                    navigate('/virtual-machines/instances')
                }
            >

                <ArrowLeft size={16} />

                Back to Instances

            </button>

            <PageHeader
                eyebrow="Infrastructure / Virtual Machines"
                title={instance?.name || 'Instance Details'}
                description="View virtual machine specifications, network configuration and lifecycle operations."
            />

            {/* API integration notice */}

            {!apiConnected && (

                <div className="platform-callout platform-callout-blue">

                    <Info size={20} />

                    <div>

                        <strong>
                            Compute API integration pending
                        </strong>

                        <p className="text-sm mt-2">

                            This page is ready to display instance
                            information after the database and
                            compute backend are connected.

                            No virtual machine record has been loaded.

                        </p>

                    </div>

                </div>

            )}

            {/* Instance header */}

            <div
                className="platform-panel my-5"
                style={{ padding: 20 }}
            >

                <div className="flex flex-wrap justify-between items-center gap-4">

                    <div className="flex items-center gap-4">

                        <div
                            style={{
                                padding: 15,
                                borderRadius: 12,
                                background: 'rgba(59,130,246,0.12)'
                            }}
                        >

                            <Server size={32} color="#60a5fa" />

                        </div>

                        <div>

                            <h2 className="text-xl font-semibold">

                                {instance?.name || 'Instance unavailable'}

                            </h2>

                            <p
                                className="text-sm opacity-70 mt-2"
                                style={{ overflowWrap: 'anywhere' }}
                            >

                                Requested ID: {instanceId || 'Not selected'}

                            </p>

                        </div>

                    </div>

                    <span
                        style={{
                            padding: '7px 12px',
                            borderRadius: 20,
                            background: 'rgba(148,163,184,0.12)',
                            color: '#94a3b8',
                            fontSize: 12
                        }}
                    >

                        {instance?.status || 'State unavailable'}

                    </span>

                </div>

                {/* Lifecycle controls */}

                <div className="flex flex-wrap gap-2 mt-5">

                    {actions.map(({ label, icon: Icon }) => (

                        <button
                            key={label}
                            className="platform-btn"
                            disabled
                            title="Compute API integration pending"
                            style={{
                                color:
                                    label === 'Delete'
                                        ? '#f87171'
                                        : undefined
                            }}
                        >

                            <Icon size={16} />

                            {label}

                        </button>

                    ))}

                </div>

            </div>

            {/* Resource specification cards */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">

                {[
                    {
                        label: 'Virtual CPUs',
                        value: instance?.vcpus,
                        icon: Cpu,
                        color: '#60a5fa'
                    },
                    {
                        label: 'Memory',
                        value: instance?.ram_mib
                            ? `${instance.ram_mib / 1024} GiB`
                            : null,
                        icon: MemoryStick,
                        color: '#a78bfa'
                    },
                    {
                        label: 'Root storage',
                        value: instance?.disk_gib
                            ? `${instance.disk_gib} GiB`
                            : null,
                        icon: HardDrive,
                        color: '#f59e0b'
                    },
                    {
                        label: 'Private IP',
                        value: instance?.private_ip,
                        icon: Network,
                        color: '#22c55e'
                    }
                ].map(({ label, value, icon: Icon, color }) => (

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
                                fontSize: 25,
                                fontWeight: 700,
                                marginTop: 15,
                                overflowWrap: 'anywhere'
                            }}
                        >

                            {value ?? '—'}

                        </div>

                    </div>

                ))}

            </div>

            {/* Information tabs */}

            <div
                className="platform-panel mb-5"
                style={{ padding: 12 }}
            >

                <div className="flex flex-wrap gap-2">

                    {tabs.map(({ name, icon: Icon }) => (

                        <button
                            key={name}
                            className="platform-btn"
                            aria-pressed={activeTab === name}
                            onClick={() => setActiveTab(name)}
                            style={{
                                background:
                                    activeTab === name
                                        ? 'rgba(59,130,246,0.15)'
                                        : 'transparent',
                                color:
                                    activeTab === name
                                        ? '#60a5fa'
                                        : undefined,
                                borderBottom:
                                    activeTab === name
                                        ? '2px solid #60a5fa'
                                        : '2px solid transparent'
                            }}
                        >

                            <Icon size={17} />

                            {name}

                        </button>

                    ))}

                </div>

            </div>

            {/* Overview tab */}

            {activeTab === 'Overview' && (

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                    <InformationPanel
                        title="Instance information"
                        icon={Server}
                        items={[
                            ['Instance name', instance?.name],
                            ['Instance ID', instance?.id],
                            ['Power state', instance?.status],
                            ['Instance type', instance?.instance_type],
                            ['Operating system', instance?.image_name],
                            ['Architecture', instance?.architecture],
                            ['Created at', instance?.created_at],
                            ['Owner', instance?.owner_name]
                        ]}
                    />

                    <InformationPanel
                        title="Compute configuration"
                        icon={Cpu}
                        items={[
                            ['Virtual CPUs', instance?.vcpus],
                            [
                                'Memory',
                                instance?.ram_mib
                                    ? `${instance.ram_mib} MiB`
                                    : null
                            ],
                            [
                                'Root disk',
                                instance?.disk_gib
                                    ? `${instance.disk_gib} GiB`
                                    : null
                            ],
                            ['Hypervisor', 'KVM / QEMU'],
                            ['Management layer', 'Libvirt'],
                            ['Compute host', 'Kali Linux'],
                            ['Host verification', 'Pending'],
                            ['Uptime', instance?.uptime]
                        ]}
                    />

                </div>

            )}

            {/* Networking tab */}

            {activeTab === 'Networking' && (

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                    <InformationPanel
                        title="Network configuration"
                        icon={Network}
                        items={[
                            ['Private IP', instance?.private_ip],
                            ['Public IP', instance?.public_ip],
                            ['MAC address', instance?.mac_address],
                            ['Network name', instance?.network_name],
                            ['Subnet', instance?.subnet],
                            ['Gateway', instance?.gateway],
                            ['Network state', instance?.network_state]
                        ]}
                    />

                    <div
                        className="platform-panel"
                        style={{ padding: 20 }}
                    >

                        <div className="flex items-center gap-3 mb-4">

                            <Network size={22} color="#60a5fa" />

                            <h3 className="font-semibold">
                                Network connectivity
                            </h3>

                        </div>

                        <div className="platform-callout">

                            <Info size={18} />

                            <div>

                                <strong>
                                    Private cloud networking
                                </strong>

                                <p className="text-sm mt-2">

                                    Virtual machines use private network
                                    connectivity. External access depends
                                    on the host network, routing and
                                    firewall configuration.

                                </p>

                            </div>

                        </div>

                        <p className="text-sm opacity-70 mt-4">

                            A private IP address does not automatically
                            make an instance accessible from the
                            public internet.

                        </p>

                    </div>

                </div>

            )}

            {/* Storage tab */}

            {activeTab === 'Storage' && (

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                    <InformationPanel
                        title="Root storage"
                        icon={HardDrive}
                        items={[
                            ['Volume ID', instance?.root_volume_id],
                            ['Volume type', 'Root disk'],
                            [
                                'Virtual capacity',
                                instance?.disk_gib
                                    ? `${instance.disk_gib} GiB`
                                    : null
                            ],
                            ['Disk format', 'QCOW2'],
                            ['Allocation model', 'Thin provisioned'],
                            ['Storage usage', instance?.storage_usage],
                            ['Attachment state', instance?.disk_status]
                        ]}
                    />

                    <div
                        className="platform-panel"
                        style={{ padding: 20 }}
                    >

                        <div className="flex items-center gap-3 mb-4">

                            <Camera size={22} color="#a78bfa" />

                            <h3 className="font-semibold">
                                Storage and recovery
                            </h3>

                        </div>

                        <p className="text-sm opacity-70 mb-5">

                            Manage virtual machine storage and
                            recovery points using the dedicated
                            infrastructure pages.

                        </p>

                        <div className="flex flex-wrap gap-3">

                            <button
                                className="platform-btn"
                                onClick={() =>
                                    navigate('/virtual-machines/volumes')
                                }
                            >

                                <HardDrive size={16} />

                                Storage Volumes

                            </button>

                            <button
                                className="platform-btn"
                                onClick={() =>
                                    navigate('/virtual-machines/snapshots')
                                }
                            >

                                <Camera size={16} />

                                Snapshots

                            </button>

                        </div>

                    </div>

                </div>

            )}

            {/* Security tab */}

            {activeTab === 'Security' && (

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                    <InformationPanel
                        title="Access configuration"
                        icon={ShieldCheck}
                        items={[
                            ['SSH key pair', instance?.key_pair_name],
                            ['SSH username', instance?.ssh_username],
                            ['SSH port', instance?.ssh_port],
                            ['Security group', instance?.security_group],
                            ['Allowed SSH source', instance?.ssh_source],
                            ['Firewall verification', 'Pending']
                        ]}
                    />

                    <div
                        className="platform-panel"
                        style={{ padding: 20 }}
                    >

                        <div className="flex items-center gap-3 mb-4">

                            <ShieldCheck size={22} color="#22c55e" />

                            <h3 className="font-semibold">
                                Security management
                            </h3>

                        </div>

                        <p className="text-sm opacity-70 mb-5">

                            SSH keys and security groups define
                            the intended access configuration.
                            Actual enforcement requires backend
                            integration.

                        </p>

                        <div className="flex flex-wrap gap-3">

                            <button
                                className="platform-btn"
                                onClick={() =>
                                    navigate('/virtual-machines/key-pairs')
                                }
                            >

                                <KeyRound size={16} />

                                Key Pairs

                            </button>

                            <button
                                className="platform-btn"
                                onClick={() =>
                                    navigate('/virtual-machines/security-groups')
                                }
                            >

                                <ShieldCheck size={16} />

                                Security Groups

                            </button>

                        </div>

                    </div>

                </div>

            )}

            {/* Activity tab */}

            {activeTab === 'Activity' && (

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-5">

                        <Activity size={22} color="#60a5fa" />

                        <h3 className="font-semibold">
                            Instance activity history
                        </h3>

                    </div>

                    <div style={{ overflowX: 'auto' }}>

                        <table
                            style={{
                                width: '100%',
                                minWidth: 650,
                                borderCollapse: 'collapse',
                                fontSize: 13
                            }}
                        >

                            <thead>

                                <tr
                                    style={{
                                        background: 'rgba(148,163,184,0.08)'
                                    }}
                                >

                                    {[
                                        'Activity ID',
                                        'Operation',
                                        'Performed by',
                                        'Status',
                                        'Timestamp'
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

                                <tr>

                                    <td
                                        colSpan={5}
                                        style={{
                                            padding: '45px 20px',
                                            textAlign: 'center'
                                        }}
                                    >

                                        <div className="flex justify-center mb-4">

                                            <Clock size={40} color="#64748b" />

                                        </div>

                                        <h3 className="font-semibold">
                                            Activity records unavailable
                                        </h3>

                                        <p className="text-sm opacity-70 mt-2">

                                            Instance operations will appear
                                            here after activity logging
                                            is integrated with the database.

                                        </p>

                                    </td>

                                </tr>

                            </tbody>

                        </table>

                    </div>

                </div>

            )}

            {/* SSH connection panel */}

            <div
                className="platform-panel mt-5"
                style={{ padding: 20 }}
            >

                <div className="flex justify-between items-center gap-3 mb-4">

                    <div className="flex items-center gap-3">

                        <Terminal size={24} color="#22c55e" />

                        <h3 className="font-semibold">
                            SSH connection
                        </h3>

                    </div>

                    <button
                        className="platform-btn"
                        disabled
                        title="Instance connection details unavailable"
                    >

                        <Copy size={16} />

                        Copy command

                    </button>

                </div>

                <p className="text-sm opacity-70 mb-4">

                    Connect to your virtual machine using
                    your SSH private key and verified instance
                    network information.

                </p>

                <pre
                    style={{
                        padding: 16,
                        borderRadius: 8,
                        background: '#080f1c',
                        color: '#94a3b8',
                        fontSize: 13,
                        overflowX: 'auto'
                    }}
                >

                    Waiting for instance connection details...

                </pre>

                <p className="text-xs opacity-70 mt-4">

                    Keep your private SSH key on your local
                    computer. Never upload the private key
                    to the application database.

                </p>

            </div>

        </section>

    );

}
