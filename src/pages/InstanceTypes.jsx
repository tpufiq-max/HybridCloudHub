
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    Cpu,
    MemoryStick,
    HardDrive,
    Search,
    Plus,
    Zap,
    Server,
    Activity,
    Info
} from 'lucide-react';

import { PageHeader } from '../components/Ui.jsx';

const instanceTypes = [
    {
        id: 'mc.micro',
        category: 'Lightweight',
        vcpus: 1,
        ram: 1,
        storage: '8 / 12 / 16 GiB',
        architecture: 'x86_64',
        color: '#60a5fa',
        icon: Zap,
        description:
            'Suitable for learning, testing and lightweight applications.',
        workloads: [
            'Linux practice',
            'Development testing',
            'Lightweight web applications'
        ]
    },
    {
        id: 'mc.small',
        category: 'General purpose',
        vcpus: 2,
        ram: 2,
        storage: '8 / 12 / 16 GiB',
        architecture: 'x86_64',
        color: '#22c55e',
        icon: Server,
        description:
            'Balanced compute and memory for general-purpose workloads.',
        workloads: [
            'Web servers',
            'REST API hosting',
            'Small applications'
        ]
    },
    {
        id: 'mc.medium',
        category: 'Compute',
        vcpus: 4,
        ram: 4,
        storage: '8 / 12 / 16 GiB',
        architecture: 'x86_64',
        color: '#a78bfa',
        icon: Activity,
        description:
            'Additional compute resources for demanding applications.',
        workloads: [
            'Application servers',
            'Parallel processing',
            'Larger development environments'
        ]
    }
];

export default function InstanceTypes() {
    const navigate = useNavigate();

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('all');

    const filtered = instanceTypes.filter(type => {
        const matchesSearch = [
            type.id,
            type.category,
            type.description,
            ...type.workloads
        ].some(value =>
            value.toLowerCase().includes(
                search.toLowerCase()
            )
        );

        const matchesCategory =
            category === 'all' ||
            type.category === category;

        return matchesSearch && matchesCategory;
    });

    const launchInstance = type => {
        navigate(
            `/virtual-machines/launch?type=${encodeURIComponent(type.id)}`
        );
    };

    return (
        <section>

            <PageHeader
                eyebrow="Infrastructure / Virtual Machines"
                title="Instance Types"
                description="Compare compute configurations and choose resources for your workload."
            />

            {/* Backend information */}

            <div
                className="platform-callout platform-callout-blue"
                role="status"
            >
                These are configured MyCloud instance types.
                Actual resource availability will be verified
                by the compute backend before provisioning.
            </div>

            {/* Summary cards */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-5">

                {[
                    {
                        label: 'Configured instance types',
                        value: '3',
                        icon: Server,
                        color: '#60a5fa'
                    },
                    {
                        label: 'Maximum vCPU per type',
                        value: '4 vCPU',
                        icon: Cpu,
                        color: '#22c55e'
                    },
                    {
                        label: 'Maximum RAM per type',
                        value: '4 GiB',
                        icon: MemoryStick,
                        color: '#a78bfa'
                    }
                ].map(({ label, value, icon: Icon, color }) => (

                    <div
                        key={label}
                        className="platform-panel"
                        style={{ padding: 20 }}
                    >

                        <div className="flex items-center justify-between">

                            <span className="text-sm opacity-70">
                                {label}
                            </span>

                            <Icon size={22} color={color} />

                        </div>

                        <div
                            style={{
                                fontSize: 28,
                                fontWeight: 700,
                                marginTop: 12
                            }}
                        >
                            {value}
                        </div>

                    </div>

                ))}

            </div>

            {/* Search and filter */}

            <div
                className="platform-panel mb-5"
                style={{ padding: 20 }}
            >

                <div className="flex flex-wrap items-center gap-3">

                    <div
                        className="flex items-center gap-3"
                        style={{
                            flex: 1,
                            minWidth: 220
                        }}
                    >

                        <Search size={18} />

                        <input
                            className="platform-input"
                            placeholder="Search instance types or workloads"
                            aria-label="Search instance types"
                            value={search}
                            onChange={e =>
                                setSearch(e.target.value)
                            }
                            style={{ width: '100%' }}
                        />

                    </div>

                    <select
                        className="platform-select"
                        aria-label="Filter instance categories"
                        value={category}
                        onChange={e =>
                            setCategory(e.target.value)
                        }
                    >
                        <option value="all">
                            All categories
                        </option>

                        <option value="Lightweight">
                            Lightweight
                        </option>

                        <option value="General purpose">
                            General purpose
                        </option>

                        <option value="Compute">
                            Compute
                        </option>

                    </select>

                </div>

            </div>

            {/* Instance type cards */}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {filtered.map(type => {

                    const Icon = type.icon;

                    return (

                        <div
                            key={type.id}
                            className="platform-panel"
                            style={{
                                padding: 22,
                                display: 'flex',
                                flexDirection: 'column',
                                borderTop: `3px solid ${type.color}`
                            }}
                        >

                            {/* Instance identity */}

                            <div className="flex items-center gap-3">

                                <div
                                    style={{
                                        width: 52,
                                        height: 52,
                                        borderRadius: 12,
                                        background: `${type.color}18`,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                    }}
                                >

                                    <Icon
                                        size={27}
                                        color={type.color}
                                    />

                                </div>

                                <div>

                                    <h2 className="text-xl font-semibold">
                                        {type.id}
                                    </h2>

                                    <span
                                        style={{
                                            color: type.color,
                                            fontSize: 12
                                        }}
                                    >
                                        {type.category}
                                    </span>

                                </div>

                            </div>

                            <p
                                className="text-sm opacity-70 my-5"
                                style={{ minHeight: 48 }}
                            >
                                {type.description}
                            </p>

                            {/* CPU and RAM */}

                            <div className="grid grid-cols-2 gap-3 mb-5">

                                <div
                                    style={{
                                        background: 'rgba(148,163,184,0.07)',
                                        borderRadius: 8,
                                        padding: 14
                                    }}
                                >

                                    <Cpu
                                        size={19}
                                        color={type.color}
                                    />

                                    <div
                                        style={{
                                            fontSize: 25,
                                            fontWeight: 700,
                                            marginTop: 8
                                        }}
                                    >
                                        {type.vcpus}
                                    </div>

                                    <small className="opacity-70">
                                        vCPU
                                    </small>

                                </div>

                                <div
                                    style={{
                                        background: 'rgba(148,163,184,0.07)',
                                        borderRadius: 8,
                                        padding: 14
                                    }}
                                >

                                    <MemoryStick
                                        size={19}
                                        color={type.color}
                                    />

                                    <div
                                        style={{
                                            fontSize: 25,
                                            fontWeight: 700,
                                            marginTop: 8
                                        }}
                                    >
                                        {type.ram} GiB
                                    </div>

                                    <small className="opacity-70">
                                        Memory
                                    </small>

                                </div>

                            </div>

                            {/* Technical specifications */}

                            <div
                                style={{
                                    borderTop:
                                        '1px solid rgba(148,163,184,0.15)',
                                    borderBottom:
                                        '1px solid rgba(148,163,184,0.15)',
                                    padding: '12px 0'
                                }}
                            >

                                {Object.entries({
                                    Storage: type.storage,
                                    Architecture: type.architecture,
                                    Hypervisor: 'KVM / QEMU',
                                    'Disk format': 'QCOW2'
                                }).map(([label, value]) => (

                                    <div
                                        key={label}
                                        className="flex justify-between items-center gap-2"
                                        style={{ padding: '8px 0' }}
                                    >

                                        <span className="text-sm opacity-70">
                                            {label}
                                        </span>

                                        <span className="text-sm font-medium">
                                            {value}
                                        </span>

                                    </div>

                                ))}

                            </div>

                            {/* Recommended workloads */}

                            <div className="my-5">

                                <h3 className="font-semibold text-sm mb-3">
                                    Recommended workloads
                                </h3>

                                {type.workloads.map(workload => (

                                    <div
                                        key={workload}
                                        className="flex items-center gap-2 mb-2"
                                    >

                                        <span
                                            style={{
                                                width: 6,
                                                height: 6,
                                                borderRadius: '50%',
                                                background: type.color
                                            }}
                                        />

                                        <span className="text-sm opacity-80">
                                            {workload}
                                        </span>

                                    </div>

                                ))}

                            </div>

                            {/* Launch action */}

                            <div style={{ marginTop: 'auto' }}>

                                <button
                                    type="button"
                                    className="platform-btn platform-btn-primary"
                                    style={{
                                        width: '100%',
                                        justifyContent: 'center'
                                    }}
                                    onClick={() =>
                                        launchInstance(type)
                                    }
                                >

                                    <Plus size={16} />
                                    Launch with this type

                                </button>

                                <p
                                    className="text-xs opacity-60 mt-3"
                                    style={{ textAlign: 'center' }}
                                >
                                    Host capacity verification pending
                                </p>

                            </div>

                        </div>

                    );

                })}

            </div>

            {/* Empty search state */}

            {filtered.length === 0 && (

                <div
                    className="platform-panel"
                    style={{
                        textAlign: 'center',
                        padding: 50
                    }}
                >

                    <div className="flex justify-center mb-4">
                        <Cpu size={48} color="#64748b" />
                    </div>

                    <h3 className="text-lg font-semibold">
                        No instance types found
                    </h3>

                    <p className="text-sm opacity-70 mt-2">
                        Try another search or category.
                    </p>

                    <button
                        type="button"
                        className="platform-btn mt-4"
                        onClick={() => {
                            setSearch('');
                            setCategory('all');
                        }}
                    >
                        Clear filters
                    </button>

                </div>

            )}

            {/* Instance type comparison */}

            <div
                className="platform-panel mt-5"
                style={{ padding: 20 }}
            >

                <div className="flex items-center gap-3 mb-5">

                    <Cpu size={22} color="#60a5fa" />

                    <h2 className="text-lg font-semibold">
                        Instance type comparison
                    </h2>

                </div>

                <div style={{ overflowX: 'auto' }}>

                    <table
                        style={{
                            width: '100%',
                            minWidth: 550,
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
                                    'Instance type',
                                    'Category',
                                    'vCPU',
                                    'RAM',
                                    'Storage options'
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

                            {instanceTypes.map(type => (

                                <tr key={type.id}>

                                    {[
                                        type.id,
                                        type.category,
                                        type.vcpus,
                                        `${type.ram} GiB`,
                                        type.storage
                                    ].map((value, index) => (

                                        <td
                                            key={index}
                                            style={{
                                                padding: 14,
                                                borderBottom:
                                                    '1px solid rgba(148,163,184,0.15)'
                                            }}
                                        >
                                            {value}
                                        </td>

                                    ))}

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* Additional information */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <Info size={22} color="#60a5fa" />

                        <h3 className="font-semibold">
                            Choosing an instance type
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">
                        Choose a configuration based on your
                        application's CPU and memory requirements.
                        Smaller instances consume fewer host resources.
                    </p>

                </div>

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <HardDrive size={22} color="#a78bfa" />

                        <h3 className="font-semibold">
                            Resource allocation
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">
                        The compute backend must validate available
                        CPU, RAM and disk capacity before creating
                        any virtual machine.
                    </p>

                </div>

            </div>

        </section>
    );
}
