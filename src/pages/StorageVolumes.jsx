
import { useState } from 'react';

import {
    HardDrive,
    Database,
    Plus,
    Search,
    RefreshCw,
    Trash2,
    Link2,
    Unlink,
    PieChart,
    X,
    Info,
    CheckCircle,
    ShieldCheck,
    Server
} from 'lucide-react';

import { PageHeader } from '../components/Ui.jsx';

const initialForm = {
    name: '',
    description: '',
    size: '8'
};

const storageOptions = [
    {
        size: '8',
        title: 'Basic storage',
        description: 'Suitable for lightweight applications.'
    },
    {
        size: '12',
        title: 'Standard storage',
        description: 'Suitable for general application data.'
    },
    {
        size: '16',
        title: 'Extended storage',
        description: 'Suitable for larger application workloads.'
    }
];

export default function StorageVolumes() {

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('all');
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState('');
    const [confirmCancel, setConfirmCancel] =
        useState(false);

    // Real storage records will be loaded later.

    const volumes = [];
    const apiConnected = false;

    const filtered = volumes.filter(volume => {

        const matchesSearch =
            volume.name.toLowerCase().includes(
                search.toLowerCase()
            ) ||
            volume.id.toLowerCase().includes(
                search.toLowerCase()
            );

        const matchesStatus =
            status === 'all' ||
            volume.status === status;

        return matchesSearch && matchesStatus;

    });

    function openModal() {

        setForm(initialForm);
        setPreview(null);
        setError('');
        setConfirmCancel(false);
        setShowModal(true);

    }

    function closeModal() {

        setShowModal(false);
        setForm(initialForm);
        setPreview(null);
        setError('');
        setConfirmCancel(false);

    }

    function update(field, value) {

        setForm(previous => ({
            ...previous,
            [field]: value
        }));

        setPreview(null);
        setError('');

    }

    function reviewConfiguration(event) {

        event.preventDefault();

        setError('');
        setPreview(null);

        if (
            !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,62}$/
                .test(form.name)
        ) {

            setError(
                'Enter a valid volume name using letters, numbers, hyphens or underscores.'
            );

            return;

        }

        if (!['8', '12', '16'].includes(form.size)) {

            setError('Select a supported storage size.');

            return;

        }

        setPreview({
            name: form.name,
            description: form.description.trim(),
            size_gib: Number(form.size),
            format: 'qcow2',
            allocation: 'thin',
            volume_type: 'data'
        });

    }

    return (

        <section>

            <PageHeader
                eyebrow="Infrastructure / Virtual Machines"
                title="Storage Volumes"
                description="Manage virtual disks and persistent block storage for virtual machines."
            />

            <div className="platform-callout platform-callout-blue">

                Storage configuration is available in preview
                mode. Database integration and independent
                volume operations are pending.

            </div>

            {/* Storage summary cards */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 my-5">

                {[
                    {
                        label: 'Total volumes',
                        icon: HardDrive,
                        color: '#60a5fa'
                    },
                    {
                        label: 'Attached volumes',
                        icon: Link2,
                        color: '#22c55e'
                    },
                    {
                        label: 'Available volumes',
                        icon: Database,
                        color: '#a78bfa'
                    },
                    {
                        label: 'Allocated storage',
                        icon: PieChart,
                        color: '#f59e0b'
                    }
                ].map(({ label, icon: Icon, color }) => (

                    <div
                        key={label}
                        className="platform-panel"
                        style={{ padding: 20 }}
                    >

                        <div className="flex justify-between items-center gap-2">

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
                            —
                        </div>

                    </div>

                ))}

            </div>

            {/* Storage management dashboard */}

            <div
                className="platform-panel"
                style={{ padding: 20 }}
            >

                <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                    <div>

                        <h2 className="text-xl font-semibold">
                            Storage Volumes
                        </h2>

                        <p className="text-sm opacity-70 mt-1">
                            View and manage virtual machine disks.
                        </p>

                    </div>

                    <div className="flex flex-wrap gap-2">

                        <button
                            className="platform-btn"
                            disabled
                            title="Storage API integration pending"
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>

                        <button
                            className="platform-btn"
                            disabled
                            title="Volume attachment integration pending"
                        >
                            <Link2 size={16} />
                            Attach
                        </button>

                        <button
                            className="platform-btn"
                            disabled
                            title="Volume detachment integration pending"
                        >
                            <Unlink size={16} />
                            Detach
                        </button>

                        <button
                            className="platform-btn"
                            disabled
                            title="Volume deletion integration pending"
                        >
                            <Trash2 size={16} />
                            Delete
                        </button>

                        <button
                            className="platform-btn platform-btn-primary"
                            onClick={openModal}
                        >
                            <Plus size={16} />
                            Create volume
                        </button>

                    </div>

                </div>

                {/* Search and status filters */}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">

                    <div className="md:col-span-2 flex items-center gap-3">

                        <Search size={18} />

                        <input
                            className="platform-input"
                            placeholder="Search by volume name or ID..."
                            aria-label="Search storage volumes"
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                            style={{ width: '100%' }}
                        />

                    </div>

                    <select
                        className="platform-input"
                        aria-label="Filter volume status"
                        value={status}
                        onChange={event =>
                            setStatus(event.target.value)
                        }
                        style={{ width: '100%' }}
                    >

                        <option value="all">
                            All statuses
                        </option>

                        <option value="available">
                            Available
                        </option>

                        <option value="attached">
                            Attached
                        </option>

                        <option value="creating">
                            Creating
                        </option>

                        <option value="error">
                            Error
                        </option>

                    </select>

                </div>

                {/* Storage records table */}

                <div style={{ overflowX: 'auto' }}>

                    <table
                        style={{
                            width: '100%',
                            minWidth: 900,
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
                                    'Volume name',
                                    'Volume ID',
                                    'Size',
                                    'Format',
                                    'Type',
                                    'Status',
                                    'Attached instance',
                                    'Created at',
                                    'Actions'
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

                            {filtered.map(volume => (

                                <tr
                                    key={volume.id}
                                    style={{
                                        borderBottom:
                                            '1px solid rgba(148,163,184,0.12)'
                                    }}
                                >

                                    <td style={{ padding: 14 }}>
                                        {volume.name}
                                    </td>

                                    <td>{volume.id}</td>

                                    <td>{volume.size_gib} GiB</td>

                                    <td>{volume.format}</td>

                                    <td>{volume.type}</td>

                                    <td>{volume.status}</td>

                                    <td>
                                        {volume.instanceName || 'Not attached'}
                                    </td>

                                    <td>{volume.createdAt}</td>

                                    <td>
                                        <button disabled>
                                            Manage
                                        </button>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {/* Empty state */}

                {filtered.length === 0 && (

                    <div
                        style={{
                            textAlign: 'center',
                            padding: '60px 20px'
                        }}
                    >

                        <div className="flex justify-center mb-4">

                            <HardDrive
                                size={48}
                                color="#64748b"
                            />

                        </div>

                        <h3 className="text-lg font-semibold">

                            {apiConnected
                                ? 'No storage volumes found'
                                : 'Storage volume records unavailable'}

                        </h3>

                        <p className="text-sm opacity-70 mt-2">

                            {apiConnected
                                ? 'Create a storage volume to get started.'
                                : 'Connect the database and storage API to load real virtual disks.'}

                        </p>

                        <button
                            className="platform-btn platform-btn-primary mt-5"
                            onClick={openModal}
                        >
                            <Plus size={16} />
                            Create volume
                        </button>

                    </div>

                )}

            </div>

            {/* Storage architecture information */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <HardDrive size={24} color="#60a5fa" />

                        <h3 className="font-semibold">
                            Root volumes
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">

                        Root volumes contain the virtual machine
                        operating system and boot files.
                        They are provisioned during instance creation.

                    </p>

                </div>

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <Database size={24} color="#a78bfa" />

                        <h3 className="font-semibold">
                            Data volumes
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">

                        Additional data volumes are planned for
                        application files, websites and databases.
                        Independent attachment support is pending.

                    </p>

                </div>

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <ShieldCheck size={24} color="#22c55e" />

                        <h3 className="font-semibold">
                            Storage protection
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">

                        The backend must verify disk ownership,
                        available capacity and attachment status
                        before performing storage operations.

                    </p>

                </div>

            </div>

            {/* Storage backend information */}

            <div
                className="platform-panel mt-5"
                style={{ padding: 20 }}
            >

                <div className="flex items-center gap-3 mb-4">

                    <Server size={24} color="#60a5fa" />

                    <h3 className="font-semibold">
                        Storage infrastructure
                    </h3>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                    {[
                        ['Storage backend', 'KVM / QEMU'],
                        ['Disk format', 'QCOW2'],
                        ['Allocation model', 'Thin provisioned'],
                        ['Host capacity', 'Verification pending']
                    ].map(([label, value]) => (

                        <div
                            key={label}
                            style={{
                                padding: 14,
                                borderRadius: 8,
                                background: 'rgba(148,163,184,0.06)'
                            }}
                        >

                            <p className="text-xs opacity-70 mb-2">
                                {label}
                            </p>

                            <strong className="text-sm">
                                {value}
                            </strong>

                        </div>

                    ))}

                </div>

            </div>

            {/* Create storage volume modal */}

            {showModal && (

                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        zIndex: 1000,
                        background: 'rgba(0,0,0,0.7)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: 20
                    }}
                >

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="volume-modal-title"
                        className="platform-panel"
                        style={{
                            width: '100%',
                            maxWidth: 700,
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            padding: 25,
                            background: '#111c2e'
                        }}
                    >

                        <div className="flex justify-between items-center mb-5">

                            <h2
                                id="volume-modal-title"
                                className="text-xl font-semibold"
                            >
                                Create storage volume
                            </h2>

                            <button
                                type="button"
                                aria-label="Close dialog"
                                onClick={() =>
                                    setConfirmCancel(true)
                                }
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <form onSubmit={reviewConfiguration}>

                            {/* Volume name */}

                            <label className="block text-sm mb-4">

                                Volume name

                                <input
                                    className="platform-input mt-2"
                                    placeholder="mycloud-data-01"
                                    required
                                    maxLength={63}
                                    value={form.name}
                                    onChange={event =>
                                        update('name', event.target.value)
                                    }
                                    style={{ width: '100%' }}
                                />

                            </label>

                            {/* Description */}

                            <label className="block text-sm mb-4">

                                Description

                                <textarea
                                    className="platform-input mt-2"
                                    rows={3}
                                    maxLength={250}
                                    placeholder="Additional storage for application data"
                                    value={form.description}
                                    onChange={event =>
                                        update(
                                            'description',
                                            event.target.value
                                        )
                                    }
                                    style={{ width: '100%' }}
                                />

                            </label>

                            {/* Storage size selection */}

                            <fieldset>

                                <legend className="text-sm font-semibold mb-3">
                                    Volume size
                                </legend>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                                    {storageOptions.map(option => (

                                        <label
                                            key={option.size}
                                            style={{
                                                padding: 15,
                                                borderRadius: 10,
                                                cursor: 'pointer',
                                                border: form.size === option.size
                                                    ? '1px solid #60a5fa'
                                                    : '1px solid rgba(148,163,184,0.2)',
                                                background:
                                                    form.size === option.size
                                                        ? 'rgba(59,130,246,0.12)'
                                                        : 'rgba(148,163,184,0.04)'
                                            }}
                                        >

                                            <div className="flex justify-between items-center">

                                                <HardDrive
                                                    size={24}
                                                    color="#60a5fa"
                                                />

                                                <input
                                                    type="radio"
                                                    name="volume-size"
                                                    value={option.size}
                                                    checked={
                                                        form.size === option.size
                                                    }
                                                    onChange={event =>
                                                        update(
                                                            'size',
                                                            event.target.value
                                                        )
                                                    }
                                                />

                                            </div>

                                            <div className="text-2xl font-bold mt-3">
                                                {option.size} GiB
                                            </div>

                                            <div className="text-sm font-semibold mt-2">
                                                {option.title}
                                            </div>

                                            <p className="text-xs opacity-70 mt-2">
                                                {option.description}
                                            </p>

                                        </label>

                                    ))}

                                </div>

                            </fieldset>

                            {/* Fixed storage properties */}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-5">

                                <label className="block text-sm">

                                    Disk format

                                    <input
                                        className="platform-input mt-2"
                                        value="QCOW2"
                                        readOnly
                                        style={{ width: '100%' }}
                                    />

                                </label>

                                <label className="block text-sm">

                                    Storage allocation

                                    <input
                                        className="platform-input mt-2"
                                        value="Thin provisioned"
                                        readOnly
                                        style={{ width: '100%' }}
                                    />

                                </label>

                            </div>

                            {/* Storage summary */}

                            <div
                                style={{
                                    marginTop: 20,
                                    padding: 16,
                                    borderRadius: 8,
                                    background: 'rgba(148,163,184,0.06)'
                                }}
                            >

                                <h3 className="font-semibold mb-4">
                                    Configuration summary
                                </h3>

                                {[
                                    [
                                        'Volume name',
                                        form.name || 'Not entered'
                                    ],
                                    [
                                        'Virtual capacity',
                                        `${form.size} GiB`
                                    ],
                                    ['Volume type', 'Data volume'],
                                    ['Disk format', 'QCOW2'],
                                    ['Allocation', 'Thin provisioned'],
                                    ['Platform charge', '₹0']
                                ].map(([label, value]) => (

                                    <div
                                        key={label}
                                        className="flex justify-between gap-3 mb-3 text-sm"
                                    >

                                        <span className="opacity-70">
                                            {label}
                                        </span>

                                        <strong
                                            style={{
                                                overflowWrap: 'anywhere',
                                                textAlign: 'right'
                                            }}
                                        >
                                            {value}
                                        </strong>

                                    </div>

                                ))}

                            </div>

                            {/* Capacity information */}

                            <div className="platform-callout mt-4">

                                <Info size={18} />

                                <div>

                                    <strong>
                                        Storage capacity verification
                                    </strong>

                                    <p className="text-sm mt-2">

                                        Thin provisioning allows disk files
                                        to grow as data is written.
                                        Actual host capacity must be checked
                                        before creating a volume.

                                    </p>

                                </div>

                            </div>

                            {/* Validation error */}

                            {error && (

                                <div
                                    role="alert"
                                    style={{
                                        marginTop: 16,
                                        padding: 12,
                                        borderRadius: 8,
                                        background: 'rgba(239,68,68,0.1)',
                                        color: '#f87171'
                                    }}
                                >
                                    {error}
                                </div>

                            )}

                            {/* Configuration preview */}

                            {preview && (

                                <div
                                    style={{
                                        marginTop: 20,
                                        padding: 16,
                                        border: '1px solid #22c55e',
                                        borderRadius: 8
                                    }}
                                >

                                    <div className="flex items-center gap-2 mb-3">

                                        <CheckCircle
                                            size={20}
                                            color="#22c55e"
                                        />

                                        <h3 className="font-semibold">
                                            Storage configuration validated
                                        </h3>

                                    </div>

                                    <p className="text-sm opacity-70 mb-3">

                                        Configuration preview only.
                                        No virtual disk or database record
                                        has been created.

                                    </p>

                                    <pre
                                        style={{
                                            background: '#080f1c',
                                            padding: 15,
                                            borderRadius: 8,
                                            fontSize: 12,
                                            overflowX: 'auto'
                                        }}
                                    >
                                        {JSON.stringify(preview, null, 2)}
                                    </pre>

                                </div>

                            )}

                            {/* Form actions */}

                            <div className="flex flex-wrap justify-end gap-2 mt-5">

                                <button
                                    type="button"
                                    className="platform-btn"
                                    onClick={() =>
                                        setConfirmCancel(true)
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="platform-btn platform-btn-primary"
                                >
                                    Review configuration
                                </button>

                                <button
                                    type="button"
                                    className="platform-btn"
                                    disabled
                                    title="Storage backend integration pending"
                                >
                                    Create volume
                                </button>

                            </div>

                            {/* Cancel confirmation */}

                            {confirmCancel && (

                                <div
                                    style={{
                                        marginTop: 20,
                                        padding: 16,
                                        border: '1px solid #f59e0b',
                                        borderRadius: 8
                                    }}
                                >

                                    <h3 className="font-semibold">
                                        Discard storage configuration?
                                    </h3>

                                    <p className="text-sm opacity-70 mt-2">

                                        All unsaved volume configuration
                                        details will be lost.

                                    </p>

                                    <div className="flex justify-end gap-2 mt-4">

                                        <button
                                            type="button"
                                            className="platform-btn"
                                            onClick={() =>
                                                setConfirmCancel(false)
                                            }
                                        >
                                            Keep editing
                                        </button>

                                        <button
                                            type="button"
                                            className="platform-btn"
                                            style={{ color: '#f87171' }}
                                            onClick={closeModal}
                                        >
                                            Discard
                                        </button>

                                    </div>

                                </div>

                            )}

                        </form>

                    </div>

                </div>

            )}

        </section>

    );

}
