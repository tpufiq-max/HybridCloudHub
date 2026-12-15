
import { useState } from 'react';

import {
    Camera,
    Plus,
    Search,
    RefreshCw,
    RotateCcw,
    Trash2,
    ShieldCheck,
    HardDrive,
    CheckCircle,
    AlertTriangle,
    Server,
    Clock,
    Info,
    X
} from 'lucide-react';

import { PageHeader } from '../components/Ui.jsx';

const initialForm = {
    name: '',
    instanceId: '',
    description: ''
};

export default function Snapshots() {

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('all');
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState('');
    const [confirmCancel, setConfirmCancel] =
        useState(false);

    // Real records will be loaded from the backend.

    const snapshots = [];
    const instances = [];
    const apiConnected = false;

    const stoppedInstances = instances.filter(
        instance => instance.status === 'stopped'
    );

    const filtered = snapshots.filter(snapshot => {

        const query = search.toLowerCase();

        const matchesSearch =
            snapshot.name.toLowerCase().includes(query) ||
            snapshot.id.toLowerCase().includes(query) ||
            (snapshot.instanceName || '')
                .toLowerCase().includes(query);

        const matchesStatus =
            status === 'all' ||
            snapshot.status === status;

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
                'Enter a valid snapshot name using letters, numbers, hyphens or underscores.'
            );

            return;

        }

        if (apiConnected) {

            const selectedInstance = stoppedInstances.find(
                instance => instance.id === form.instanceId
            );

            if (!selectedInstance) {

                setError(
                    'Select a valid stopped virtual machine.'
                );

                return;

            }

        }

        setPreview({
            name: form.name,
            instance_id: form.instanceId || null,
            description: form.description.trim(),
            snapshot_type: 'internal',
            disk_format: 'qcow2'
        });

    }

    return (

        <section>

            <PageHeader
                eyebrow="Infrastructure / Virtual Machines"
                title="Snapshots"
                description="Create and manage virtual machine recovery points."
            />

            <div className="platform-callout platform-callout-blue">

                Snapshot configuration is available in preview
                mode. Connect the compute API and database
                to manage real virtual machine snapshots.

            </div>

            {/* Snapshot summary cards */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 my-5">

                {[
                    {
                        label: 'Total snapshots',
                        icon: Camera,
                        color: '#60a5fa'
                    },
                    {
                        label: 'Available snapshots',
                        icon: CheckCircle,
                        color: '#22c55e'
                    },
                    {
                        label: 'Instances with snapshots',
                        icon: ShieldCheck,
                        color: '#a78bfa'
                    },
                    {
                        label: 'Snapshot storage',
                        icon: HardDrive,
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

            {/* Snapshot management dashboard */}

            <div
                className="platform-panel"
                style={{ padding: 20 }}
            >

                <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                    <div>

                        <h2 className="text-xl font-semibold">
                            Virtual Machine Snapshots
                        </h2>

                        <p className="text-sm opacity-70 mt-1">
                            Manage recovery points for your instances.
                        </p>

                    </div>

                    <div className="flex flex-wrap gap-2">

                        <button
                            className="platform-btn"
                            disabled
                            title="Compute API integration pending"
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>

                        <button
                            className="platform-btn"
                            disabled
                            title="Snapshot restoration integration pending"
                        >
                            <RotateCcw size={16} />
                            Restore
                        </button>

                        <button
                            className="platform-btn"
                            disabled
                            title="Snapshot deletion integration pending"
                        >
                            <Trash2 size={16} />
                            Delete
                        </button>

                        <button
                            className="platform-btn platform-btn-primary"
                            onClick={openModal}
                        >
                            <Plus size={16} />
                            Create snapshot
                        </button>

                    </div>

                </div>

                {/* Search and status filters */}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">

                    <div className="md:col-span-2 flex items-center gap-3">

                        <Search size={18} />

                        <input
                            className="platform-input"
                            placeholder="Search by snapshot name, ID or instance..."
                            aria-label="Search snapshots"
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                            style={{ width: '100%' }}
                        />

                    </div>

                    <select
                        className="platform-input"
                        aria-label="Filter snapshot status"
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

                        <option value="creating">
                            Creating
                        </option>

                        <option value="restoring">
                            Restoring
                        </option>

                        <option value="deleting">
                            Deleting
                        </option>

                        <option value="error">
                            Error
                        </option>

                    </select>

                </div>

                {/* Snapshot records table */}

                <div style={{ overflowX: 'auto' }}>

                    <table
                        style={{
                            width: '100%',
                            minWidth: 950,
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
                                    'Snapshot name',
                                    'Snapshot ID',
                                    'Source instance',
                                    'Type',
                                    'Status',
                                    'Created at',
                                    'Description',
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

                            {filtered.map(snapshot => (

                                <tr
                                    key={snapshot.id}
                                    style={{
                                        borderBottom:
                                            '1px solid rgba(148,163,184,0.12)'
                                    }}
                                >

                                    <td style={{ padding: 14 }}>
                                        {snapshot.name}
                                    </td>

                                    <td>{snapshot.id}</td>

                                    <td>{snapshot.instanceName}</td>

                                    <td>{snapshot.type}</td>

                                    <td>{snapshot.status}</td>

                                    <td>{snapshot.createdAt}</td>

                                    <td>{snapshot.description}</td>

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

                            <Camera
                                size={48}
                                color="#64748b"
                            />

                        </div>

                        <h3 className="text-lg font-semibold">

                            {apiConnected
                                ? 'No snapshots found'
                                : 'Snapshot records unavailable'}

                        </h3>

                        <p className="text-sm opacity-70 mt-2">

                            {apiConnected
                                ? 'Create a recovery point for your virtual machine.'
                                : 'Connect the compute API to load real virtual machine snapshots.'}

                        </p>

                        <button
                            className="platform-btn platform-btn-primary mt-5"
                            onClick={openModal}
                        >
                            <Plus size={16} />
                            Create snapshot
                        </button>

                    </div>

                )}

            </div>

            {/* Snapshot operation information */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <Camera size={24} color="#60a5fa" />

                        <h3 className="font-semibold">
                            Create recovery point
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">

                        Capture the disk state of a stopped
                        virtual machine before performing
                        important application or system changes.

                    </p>

                </div>

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <RotateCcw size={24} color="#a78bfa" />

                        <h3 className="font-semibold">
                            Restore snapshot
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">

                        Restore a virtual machine to an earlier
                        disk state. Changes made after the
                        selected recovery point may be lost.

                    </p>

                </div>

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <ShieldCheck size={24} color="#22c55e" />

                        <h3 className="font-semibold">
                            Safe snapshot management
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">

                        Snapshot operations require ownership
                        verification, storage capacity checks
                        and virtual machine state validation.

                    </p>

                </div>

            </div>

            {/* Snapshot safety policies */}

            <div
                className="platform-panel mt-5"
                style={{ padding: 20 }}
            >

                <div className="flex items-center gap-3 mb-4">

                    <ShieldCheck size={24} color="#22c55e" />

                    <h3 className="font-semibold">
                        Snapshot safety policies
                    </h3>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                    {[
                        {
                            label: 'Required instance state',
                            value: 'Stopped',
                            icon: Server
                        },
                        {
                            label: 'Maximum snapshots',
                            value: '3 per instance',
                            icon: Camera
                        },
                        {
                            label: 'Minimum free host storage',
                            value: '12 GiB',
                            icon: HardDrive
                        },
                        {
                            label: 'Deletion policy',
                            value: 'Leaf snapshots only',
                            icon: ShieldCheck
                        }
                    ].map(({ label, value, icon: Icon }) => (

                        <div
                            key={label}
                            style={{
                                padding: 14,
                                borderRadius: 8,
                                background: 'rgba(148,163,184,0.06)'
                            }}
                        >

                            <Icon
                                size={20}
                                color="#60a5fa"
                            />

                            <p className="text-xs opacity-70 mt-3 mb-2">
                                {label}
                            </p>

                            <strong className="text-sm">
                                {value}
                            </strong>

                        </div>

                    ))}

                </div>

                <p className="text-xs opacity-70 mt-4">

                    These are the intended compute backend
                    restrictions. Live verification is pending.

                </p>

            </div>

            {/* Snapshot warning */}

            <div className="platform-callout mt-5">

                <AlertTriangle
                    size={22}
                    color="#fbbf24"
                />

                <div>

                    <strong>
                        Snapshots are not independent backups
                    </strong>

                    <p className="text-sm mt-2">

                        Internal QCOW2 snapshots depend on
                        the underlying virtual disk. Disk
                        corruption or deletion may also
                        destroy its snapshots.

                    </p>

                </div>

            </div>

            {/* Create snapshot modal */}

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
                        aria-labelledby="snapshot-modal-title"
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
                                id="snapshot-modal-title"
                                className="text-xl font-semibold"
                            >
                                Create snapshot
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

                            {/* Snapshot name */}

                            <label className="block text-sm mb-4">

                                Snapshot name

                                <input
                                    className="platform-input mt-2"
                                    placeholder="before-deployment-01"
                                    required
                                    maxLength={63}
                                    value={form.name}
                                    onChange={event =>
                                        update('name', event.target.value)
                                    }
                                    style={{ width: '100%' }}
                                />

                            </label>

                            {/* Source instance */}

                            <label className="block text-sm mb-4">

                                Source instance

                                <select
                                    className="platform-input mt-2"
                                    value={form.instanceId}
                                    disabled={
                                        !apiConnected ||
                                        stoppedInstances.length === 0
                                    }
                                    required={apiConnected}
                                    onChange={event =>
                                        update(
                                            'instanceId',
                                            event.target.value
                                        )
                                    }
                                    style={{ width: '100%' }}
                                >

                                    <option value="">

                                        {!apiConnected
                                            ? 'Compute API not connected'
                                            : stoppedInstances.length === 0
                                                ? 'No stopped instances available'
                                                : 'Select a stopped instance'}

                                    </option>

                                    {stoppedInstances.map(instance => (

                                        <option
                                            key={instance.id}
                                            value={instance.id}
                                        >
                                            {instance.name}
                                        </option>

                                    ))}

                                </select>

                            </label>

                            <p
                                className="text-xs mb-4"
                                style={{ color: '#fbbf24' }}
                            >

                                Only stopped virtual machines are
                                eligible for snapshot creation.

                            </p>

                            {/* Description */}

                            <label className="block text-sm mb-4">

                                Description

                                <textarea
                                    className="platform-input mt-2"
                                    rows={3}
                                    maxLength={250}
                                    placeholder="Recovery point before deploying the website"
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

                            {/* Snapshot properties */}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-5">

                                <label className="block text-sm">

                                    Snapshot type

                                    <input
                                        className="platform-input mt-2"
                                        value="Internal disk snapshot"
                                        readOnly
                                        style={{ width: '100%' }}
                                    />

                                </label>

                                <label className="block text-sm">

                                    Disk format

                                    <input
                                        className="platform-input mt-2"
                                        value="QCOW2"
                                        readOnly
                                        style={{ width: '100%' }}
                                    />

                                </label>

                            </div>

                            {/* Configuration summary */}

                            <div
                                style={{
                                    marginTop: 20,
                                    padding: 16,
                                    borderRadius: 8,
                                    background: 'rgba(148,163,184,0.06)'
                                }}
                            >

                                <div className="flex items-center gap-2 mb-4">

                                    <Clock
                                        size={20}
                                        color="#60a5fa"
                                    />

                                    <h3 className="font-semibold">
                                        Configuration summary
                                    </h3>

                                </div>

                                {[
                                    [
                                        'Snapshot name',
                                        form.name || 'Not entered'
                                    ],
                                    [
                                        'Source instance',
                                        stoppedInstances.find(
                                            instance =>
                                                instance.id === form.instanceId
                                        )?.name || 'Not selected'
                                    ],
                                    ['Snapshot type', 'Internal'],
                                    ['Disk format', 'QCOW2'],
                                    ['Required instance state', 'Stopped'],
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

                            {/* Backend verification notice */}

                            <div className="platform-callout mt-4">

                                <Info size={18} />

                                <div>

                                    <strong>
                                        Backend verification required
                                    </strong>

                                    <p className="text-sm mt-2">

                                        The compute backend must verify
                                        instance ownership, power state,
                                        snapshot limits and available
                                        storage before creating a snapshot.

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
                                        border: '1px solid #60a5fa',
                                        borderRadius: 8
                                    }}
                                >

                                    <div className="flex items-center gap-2 mb-3">

                                        <Info
                                            size={20}
                                            color="#60a5fa"
                                        />

                                        <h3 className="font-semibold">
                                            Snapshot configuration preview
                                        </h3>

                                    </div>

                                    <p className="text-sm opacity-70 mb-3">

                                        Snapshot name validation passed.
                                        Instance selection and backend
                                        verification are still required.
                                        No snapshot has been created.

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
                                    title="Compute API integration pending"
                                >
                                    Create snapshot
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
                                        Discard snapshot configuration?
                                    </h3>

                                    <p className="text-sm opacity-70 mt-2">

                                        All unsaved snapshot configuration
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
