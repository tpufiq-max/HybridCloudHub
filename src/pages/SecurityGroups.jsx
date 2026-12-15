
import { useState } from 'react';

import {
    ShieldCheck,
    ShieldAlert,
    Plus,
    Search,
    RefreshCw,
    Trash2,
    ArrowDownLeft,
    ArrowUpRight,
    X,
    Info,
    Lock,
    Globe
} from 'lucide-react';

import { PageHeader } from '../components/Ui.jsx';

const ruleTypes = {
    SSH: { protocol: 'TCP', port: '22' },
    HTTP: { protocol: 'TCP', port: '80' },
    HTTPS: { protocol: 'TCP', port: '443' },
    MySQL: { protocol: 'TCP', port: '3306' },
    PostgreSQL: { protocol: 'TCP', port: '5432' },
    'Custom TCP': { protocol: 'TCP', port: '' },
    'Custom UDP': { protocol: 'UDP', port: '' }
};

function createRule(type = 'SSH') {
    return {
        id: crypto.randomUUID(),
        type,
        protocol: ruleTypes[type].protocol,
        port: ruleTypes[type].port,
        cidr: ''
    };
}

function initialForm() {
    return {
        name: '',
        description: '',
        inbound: [createRule()],
        outbound: []
    };
}

function validCIDR(value) {
    const parts = value.trim().split('/');

    if (parts.length !== 2) {
        return false;
    }

    const [address, prefix] = parts;
    const octets = address.split('.');

    if (
        octets.length !== 4 ||
        !/^\d{1,2}$/.test(prefix)
    ) {
        return false;
    }

    return (
        Number(prefix) >= 0 &&
        Number(prefix) <= 32 &&
        octets.every(octet =>
            /^(0|[1-9]\d{0,2})$/.test(octet) &&
            Number(octet) <= 255
        )
    );
}

function normalizeCIDR(value) {
    const [address, prefixText] =
        value.trim().split('/');

    const prefix = Number(prefixText);

    const ip = address
        .split('.')
        .reduce(
            (result, octet) =>
                ((result << 8) | Number(octet)) >>> 0,
            0
        );

    const mask = prefix === 0
        ? 0
        : (0xffffffff << (32 - prefix)) >>> 0;

    const network = (ip & mask) >>> 0;

    const normalized = [
        (network >>> 24) & 255,
        (network >>> 16) & 255,
        (network >>> 8) & 255,
        network & 255
    ].join('.');

    return `${normalized}/${prefix}`;
}

function validPort(value) {
    return (
        /^\d{1,5}$/.test(String(value)) &&
        Number(value) >= 1 &&
        Number(value) <= 65535
    );
}

function RuleEditor({
    direction,
    rules,
    onAdd,
    onRemove,
    onUpdate
}) {
    return (
        <div
            className="platform-panel"
            style={{ padding: 16, marginTop: 18 }}
        >

            <div className="flex justify-between items-center gap-3 mb-4">

                <div className="flex items-center gap-2">

                    {direction === 'inbound' ? (
                        <ArrowDownLeft
                            size={20}
                            color="#60a5fa"
                        />
                    ) : (
                        <ArrowUpRight
                            size={20}
                            color="#a78bfa"
                        />
                    )}

                    <h3 className="font-semibold">
                        {direction === 'inbound'
                            ? 'Inbound rules'
                            : 'Outbound rules'}
                    </h3>

                </div>

                <button
                    type="button"
                    className="platform-btn"
                    onClick={onAdd}
                >
                    <Plus size={15} />
                    Add rule
                </button>

            </div>

            {rules.length === 0 && (
                <p className="text-sm opacity-70">
                    No rules configured for this direction.
                </p>
            )}

            {rules.map((rule, index) => (

                <div
                    key={rule.id}
                    style={{
                        padding: 14,
                        marginBottom: 12,
                        borderRadius: 8,
                        background: 'rgba(148,163,184,0.06)',
                        border: '1px solid rgba(148,163,184,0.12)'
                    }}
                >

                    <div className="flex justify-between items-center mb-3">

                        <span className="text-sm font-medium">
                            Rule {index + 1}
                        </span>

                        <button
                            type="button"
                            aria-label={`Remove ${direction} rule ${index + 1}`}
                            onClick={() => onRemove(rule.id)}
                            style={{ color: '#f87171' }}
                        >
                            <Trash2 size={17} />
                        </button>

                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                        <label className="block text-sm">

                            Rule type

                            <select
                                className="platform-input mt-2"
                                value={rule.type}
                                onChange={event =>
                                    onUpdate(
                                        rule.id,
                                        'type',
                                        event.target.value
                                    )
                                }
                                style={{ width: '100%' }}
                            >

                                {Object.keys(ruleTypes).map(type => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}

                            </select>

                        </label>

                        <label className="block text-sm">

                            Protocol

                            <input
                                className="platform-input mt-2"
                                value={rule.protocol}
                                readOnly
                                style={{ width: '100%' }}
                            />

                        </label>

                        <label className="block text-sm">

                            Port number

                            <input
                                className="platform-input mt-2"
                                type="number"
                                min="1"
                                max="65535"
                                required
                                value={rule.port}
                                readOnly={!rule.type.startsWith('Custom')}
                                onChange={event =>
                                    onUpdate(
                                        rule.id,
                                        'port',
                                        event.target.value
                                    )
                                }
                                style={{ width: '100%' }}
                            />

                        </label>

                        <label className="block text-sm">

                            {direction === 'inbound'
                                ? 'Source IPv4 CIDR'
                                : 'Destination IPv4 CIDR'}

                            <input
                                className="platform-input mt-2"
                                placeholder="192.168.122.1/32"
                                required
                                value={rule.cidr}
                                onChange={event =>
                                    onUpdate(
                                        rule.id,
                                        'cidr',
                                        event.target.value
                                    )
                                }
                                style={{ width: '100%' }}
                            />

                        </label>

                    </div>

                    {direction === 'inbound' &&
                        rule.protocol === 'TCP' &&
                        Number(rule.port) === 22 &&
                        validCIDR(rule.cidr) &&
                        normalizeCIDR(rule.cidr) === '0.0.0.0/0' && (

                            <div
                                className="flex items-start gap-2 mt-3"
                                style={{ color: '#fbbf24' }}
                            >

                                <ShieldAlert size={18} />

                                <span className="text-xs">
                                    SSH access from all IPv4 addresses
                                    is not recommended. Restrict access
                                    to trusted IP addresses.
                                </span>

                            </div>

                        )}

                </div>

            ))}

        </div>
    );
}

export default function SecurityGroups() {
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [preview, setPreview] = useState(null);
    const [error, setError] = useState('');
    const [confirmCancel, setConfirmCancel] =
        useState(false);

    // Real security groups will be loaded later.
    const groups = [];
    const apiConnected = false;

    const filtered = groups.filter(group =>
        group.name.toLowerCase().includes(
            search.toLowerCase()
        )
    );

    function openModal() {
        setForm(initialForm());
        setPreview(null);
        setError('');
        setConfirmCancel(false);
        setShowModal(true);
    }

    function closeModal() {
        setShowModal(false);
        setForm(initialForm());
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

    function addRule(direction) {
        setForm(previous => ({
            ...previous,
            [direction]: [
                ...previous[direction],
                createRule(
                    direction === 'inbound'
                        ? 'SSH'
                        : 'HTTPS'
                )
            ]
        }));

        setPreview(null);
        setError('');
    }

    function removeRule(direction, id) {
        setForm(previous => ({
            ...previous,
            [direction]: previous[direction].filter(
                rule => rule.id !== id
            )
        }));

        setPreview(null);
        setError('');
    }

    function updateRule(direction, id, field, value) {
        setForm(previous => ({
            ...previous,

            [direction]: previous[direction].map(rule => {

                if (rule.id !== id) {
                    return rule;
                }

                if (field === 'type') {
                    return {
                        ...rule,
                        type: value,
                        protocol: ruleTypes[value].protocol,
                        port: ruleTypes[value].port
                    };
                }

                return {
                    ...rule,
                    [field]: value
                };

            })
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
                'Enter a valid security group name.'
            );

            return;
        }

        const rules = [];

        for (const direction of ['inbound', 'outbound']) {

            for (const rule of form[direction]) {

                if (!validPort(rule.port)) {
                    setError(
                        `Invalid port in ${direction} ${rule.type} rule.`
                    );

                    return;
                }

                if (!validCIDR(rule.cidr)) {
                    setError(
                        `Invalid IPv4 CIDR in ${direction} ${rule.type} rule.`
                    );

                    return;
                }

                rules.push({
                    direction,
                    type: rule.type,
                    protocol: rule.protocol,
                    port: Number(rule.port),
                    cidr: normalizeCIDR(rule.cidr)
                });

            }

        }

        const signatures = rules.map(rule =>
            [
                rule.direction,
                rule.protocol,
                rule.port,
                rule.cidr
            ].join(':')
        );

        if (
            new Set(signatures).size !== signatures.length
        ) {
            setError(
                'Duplicate security rules detected.'
            );

            return;
        }

        setPreview({
            name: form.name,
            description: form.description.trim(),
            rules
        });
    }

    return (
        <section>

            <PageHeader
                eyebrow="Infrastructure / Virtual Machines"
                title="Security Groups"
                description="Configure network access and firewall policies for virtual machines."
            />

            <div className="platform-callout platform-callout-blue">

                Security group configuration is available
                in preview mode. Database integration and
                actual firewall enforcement are pending.

            </div>

            {/* Summary cards */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-5">

                {[
                    {
                        label: 'Security groups',
                        icon: ShieldCheck,
                        color: '#60a5fa'
                    },
                    {
                        label: 'Inbound rules',
                        icon: ArrowDownLeft,
                        color: '#22c55e'
                    },
                    {
                        label: 'Outbound rules',
                        icon: ArrowUpRight,
                        color: '#a78bfa'
                    }
                ].map(({ label, icon: Icon, color }) => (

                    <div
                        key={label}
                        className="platform-panel"
                        style={{ padding: 20 }}
                    >

                        <div className="flex justify-between items-center">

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

            {/* Security group dashboard */}

            <div
                className="platform-panel"
                style={{ padding: 20 }}
            >

                <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                    <div>

                        <h2 className="text-xl font-semibold">
                            Security Groups
                        </h2>

                        <p className="text-sm opacity-70 mt-1">
                            Manage virtual machine network policies.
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
                            title="Database integration pending"
                        >
                            <Trash2 size={16} />
                            Delete
                        </button>

                        <button
                            className="platform-btn platform-btn-primary"
                            onClick={openModal}
                        >
                            <Plus size={16} />
                            Create security group
                        </button>

                    </div>

                </div>

                {/* Search */}

                <div className="flex items-center gap-3 mb-5">

                    <Search size={18} />

                    <input
                        className="platform-input"
                        placeholder="Search security groups..."
                        aria-label="Search security groups"
                        value={search}
                        onChange={event =>
                            setSearch(event.target.value)
                        }
                        style={{ width: '100%' }}
                    />

                </div>

                {/* Records table */}

                <div style={{ overflowX: 'auto' }}>

                    <table
                        style={{
                            width: '100%',
                            minWidth: 700,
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
                                    'Group name',
                                    'Group ID',
                                    'Description',
                                    'Inbound',
                                    'Outbound',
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

                            {filtered.map(group => (

                                <tr key={group.id}>

                                    <td>{group.name}</td>
                                    <td>{group.id}</td>
                                    <td>{group.description}</td>
                                    <td>{group.inboundCount}</td>
                                    <td>{group.outboundCount}</td>
                                    <td>{group.createdAt}</td>

                                    <td>
                                        <button disabled>
                                            Delete
                                        </button>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {filtered.length === 0 && (

                    <div
                        style={{
                            textAlign: 'center',
                            padding: '60px 20px'
                        }}
                    >

                        <div className="flex justify-center mb-4">
                            <ShieldCheck
                                size={48}
                                color="#64748b"
                            />
                        </div>

                        <h3 className="text-lg font-semibold">
                            {apiConnected
                                ? 'No security groups found'
                                : 'Security group records unavailable'}
                        </h3>

                        <p className="text-sm opacity-70 mt-2">
                            {apiConnected
                                ? 'Create a security group to get started.'
                                : 'Connect the database to load saved network policies.'}
                        </p>

                        <button
                            className="platform-btn platform-btn-primary mt-5"
                            onClick={openModal}
                        >
                            <Plus size={16} />
                            Create security group
                        </button>

                    </div>

                )}

            </div>

            {/* Security recommendations */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <Lock size={22} color="#22c55e" />

                        <h3 className="font-semibold">
                            Secure SSH access
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">
                        Restrict TCP port 22 to trusted IP
                        addresses. Use SSH public key
                        authentication for virtual machine access.
                    </p>

                </div>

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <Globe size={22} color="#60a5fa" />

                        <h3 className="font-semibold">
                            Application access
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">
                        Allow HTTP or HTTPS only when required.
                        Avoid exposing database ports to
                        unrestricted networks.
                    </p>

                </div>

            </div>

            {/* Create security group modal */}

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
                        aria-labelledby="security-group-title"
                        className="platform-panel"
                        style={{
                            width: '100%',
                            maxWidth: 850,
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            padding: 25,
                            background: '#111c2e'
                        }}
                    >

                        <div className="flex justify-between items-center mb-5">

                            <h2
                                id="security-group-title"
                                className="text-xl font-semibold"
                            >
                                Create security group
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

                            <label className="block text-sm mb-4">

                                Security group name

                                <input
                                    className="platform-input mt-2"
                                    placeholder="web-server-sg"
                                    required
                                    maxLength={63}
                                    value={form.name}
                                    onChange={event =>
                                        update('name', event.target.value)
                                    }
                                    style={{ width: '100%' }}
                                />

                            </label>

                            <label className="block text-sm mb-4">

                                Description

                                <textarea
                                    className="platform-input mt-2"
                                    rows={3}
                                    maxLength={250}
                                    placeholder="Network access for web server instances"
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

                            <RuleEditor
                                direction="inbound"
                                rules={form.inbound}
                                onAdd={() => addRule('inbound')}
                                onRemove={id =>
                                    removeRule('inbound', id)
                                }
                                onUpdate={(id, field, value) =>
                                    updateRule(
                                        'inbound',
                                        id,
                                        field,
                                        value
                                    )
                                }
                            />

                            <RuleEditor
                                direction="outbound"
                                rules={form.outbound}
                                onAdd={() => addRule('outbound')}
                                onRemove={id =>
                                    removeRule('outbound', id)
                                }
                                onUpdate={(id, field, value) =>
                                    updateRule(
                                        'outbound',
                                        id,
                                        field,
                                        value
                                    )
                                }
                            />

                            {/* Policy information */}

                            <div className="platform-callout mt-4">

                                <Info size={18} />

                                <div>

                                    <strong>
                                        Configuration preview only
                                    </strong>

                                    <p className="text-sm mt-2">
                                        Rules are not currently applied
                                        to any virtual machine. Default
                                        traffic policies and firewall
                                        enforcement must be implemented
                                        by the compute backend.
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
                                        color: '#f87171',
                                        background: 'rgba(239,68,68,0.1)'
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

                                        <ShieldCheck
                                            size={20}
                                            color="#22c55e"
                                        />

                                        <h3 className="font-semibold">
                                            Security group configuration validated
                                        </h3>

                                    </div>

                                    <p className="text-sm opacity-70 mb-3">
                                        No firewall rules or database
                                        records have been created.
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

                            {/* Actions */}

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
                                    title="Database and firewall integration pending"
                                >
                                    Create security group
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
                                        Discard security group configuration?
                                    </h3>

                                    <p className="text-sm opacity-70 mt-2">
                                        All unsaved security rules and
                                        configuration details will be lost.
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
