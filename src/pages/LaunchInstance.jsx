
import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

import {
    Server,
    Cloud,
    KeyRound,
    ShieldCheck,
    HardDrive,
    CheckCircle,
    AlertCircle,
    Database,
    Loader2,
    Copy
} from 'lucide-react';

import { PageHeader } from '../components/Ui.jsx';
import { createInstance } from '../services/instanceService.js';

const initial = {
    name: '',
    image: 'ubuntu-24.04',
    type: 'mc.micro',
    keyName: '',
    publicKey: '',
    group: 'default',
    cidr: '',
    http: false,
    https: false,
    disk: '8'
};

const types = {
    'mc.micro': [1, 1],
    'mc.small': [2, 2],
    'mc.medium': [4, 4]
};

function Section({
    icon: Icon,
    title,
    description,
    children
}) {
    return (
        <div
            className="platform-panel platform-form-panel"
            style={{ marginBottom: 16 }}
        >
            <div className="platform-form-section-heading">
                <span className="form-section-icon">
                    <Icon size={16} />
                </span>

                <div>
                    <h2>{title}</h2>
                    <p>{description}</p>
                </div>
            </div>

            {children}
        </div>
    );
}

function validIPv4CIDR(value) {
    const parts = value.trim().split('/');

    if (parts.length !== 2) return false;

    const [address, prefix] = parts;
    const octets = address.split('.');

    if (!/^\d{1,2}$/.test(prefix)) return false;

    if (Number(prefix) < 0 || Number(prefix) > 32) {
        return false;
    }

    return (
        octets.length === 4 &&
        octets.every(
            part =>
                /^\d{1,3}$/.test(part) &&
                Number(part) >= 0 &&
                Number(part) <= 255
        )
    );
}

export default function LaunchInstance() {
    const [searchParams] = useSearchParams();

    const selectedType = searchParams.get('type');

    const validType = Object.prototype.hasOwnProperty.call(
        types,
        selectedType
    );

    const [form, setForm] = useState(() => ({
        ...initial,
        type: validType ? selectedType : initial.type
    }));

    const [preview, setPreview] = useState(false);
    const [cancel, setCancel] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(null);
    const [copied, setCopied] = useState(false);

    const submitting = useRef(false);

    useEffect(() => {
        if (validType && !submitting.current) {
            setForm(previous => ({
                ...previous,
                type: selectedType
            }));

            setPreview(false);
        }
    }, [selectedType, validType]);

    const update = (field, value) => {
        if (submitting.current) return;

        setForm(old => ({
            ...old,
            [field]: value
        }));

        setPreview(false);
        setError('');
    };

    const [cpu, ram] = types[form.type];

    const ports = [
        22,
        ...(form.http ? [80] : []),
        ...(form.https ? [443] : [])
    ];

    const payload = {
        name: form.name.trim(),
        image_id: form.image,
        instance_type: form.type,
        vcpus: cpu,
        ram_mib: ram * 1024,
        disk_gib: Number(form.disk),

        key_pair: {
            name: form.keyName.trim(),
            public_key: form.publicKey.trim()
        },

        security_group: {
            name: form.group.trim(),
            ssh_source: form.cidr.trim(),
            inbound_tcp_ports: ports
        }
    };

    function validateConfiguration() {
        const namePattern =
            /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,62}$/;

        if (!namePattern.test(payload.name)) {
            return 'Enter a valid instance name.';
        }

        if (!namePattern.test(payload.key_pair.name)) {
            return 'Enter a valid SSH key pair name.';
        }

        if (!namePattern.test(payload.security_group.name)) {
            return 'Enter a valid security group name.';
        }

        if (
            !/^(ssh-ed25519|ssh-rsa) [A-Za-z0-9+/]+={0,2}( [^\r\n]*)?$/
                .test(payload.key_pair.public_key)
        ) {
            return 'Enter a valid SSH public key. Never paste a private key.';
        }

        if (!validIPv4CIDR(payload.security_group.ssh_source)) {
            return 'Enter a valid IPv4 CIDR, for example 192.168.122.1/32.';
        }

        if (!Object.hasOwn(types, form.type)) {
            return 'Select a valid instance type.';
        }

        if (![8, 12, 16].includes(payload.disk_gib)) {
            return 'Select a valid storage size.';
        }

        return '';
    }

    function reviewConfiguration(event) {
        event.preventDefault();

        if (saving || success) return;

        const validationError = validateConfiguration();

        if (validationError) {
            setError(validationError);
            setPreview(false);
            return;
        }

        setError('');
        setCancel(false);
        setPreview(true);
    }

    async function launchInstance() {
        if (
            submitting.current ||
            !preview ||
            success ||
            cancel
        ) {
            return;
        }

        const validationError = validateConfiguration();

        if (validationError) {
            setError(validationError);
            return;
        }

        submitting.current = true;

        setSaving(true);
        setError('');

        try {
            const result = await createInstance(payload);

            setSuccess({
                id: result.id,
                name: payload.name,
                state: result.state
            });

            setPreview(false);
            setCancel(false);

        } catch (err) {
            setError(
                err?.message ||
                'Unable to confirm instance submission. Check the database before retrying.'
            );

        } finally {
            submitting.current = false;
            setSaving(false);
        }
    }

    function resetForm() {
        if (submitting.current) return;

        setForm({
            ...initial,
            type: validType ? selectedType : initial.type
        });

        setPreview(false);
        setCancel(false);
        setError('');
        setSuccess(null);
        setCopied(false);
    }

    async function copyInstanceId() {
        try {
            await navigator.clipboard.writeText(success.id);
            setCopied(true);
        } catch {
            setCopied(false);
        }
    }

    return (
        <section>
            <PageHeader
                eyebrow="Infrastructure / Virtual Machines"
                title="Launch an instance"
                description="Configure and submit a virtual machine request on MyCloud."
            />

            <div
                className="platform-callout platform-callout-blue"
                role="status"
            >
                <Database size={18} />

                <div>
                    <strong>Supabase database integration</strong>

                    <p>
                        Instance configurations are saved to the
                        database. Actual VM provisioning and
                        firewall enforcement are pending backend
                        integration.
                    </p>
                </div>
            </div>

            {error && (
                <div
                    className="platform-callout mt-4"
                    role="alert"
                    style={{
                        border: '1px solid #ef4444',
                        color: '#ef4444'
                    }}
                >
                    <AlertCircle size={18} />

                    <div>
                        <strong>Submission error</strong>

                        <p className="break-words">
                            {error}
                        </p>

                        <small>
                            If submission was interrupted, check
                            Supabase before retrying.
                        </small>
                    </div>
                </div>
            )}

            {success && (
                <div
                    className="platform-panel platform-form-panel mt-4"
                    role="status"
                    style={{
                        border: '1px solid #22c55e'
                    }}
                >
                    <div className="flex items-center gap-2">
                        <CheckCircle
                            size={24}
                            style={{ color: '#22c55e' }}
                        />

                        <h2
                            className="text-lg font-semibold"
                            style={{ color: '#22c55e' }}
                        >
                            Instance request saved successfully
                        </h2>
                    </div>

                    <p className="mt-3">
                        Your configuration has been stored
                        in Supabase.
                    </p>

                    <dl className="space-y-3 mt-4 text-sm">
                        <div>
                            <dt>Instance name</dt>
                            <dd className="font-semibold">
                                {success.name}
                            </dd>
                        </div>

                        <div>
                            <dt>Unique instance ID</dt>

                            <dd className="font-mono break-all">
                                {success.id}
                            </dd>

                            <button
                                type="button"
                                className="platform-btn mt-2"
                                onClick={copyInstanceId}
                            >
                                <Copy size={14} />

                                {copied
                                    ? 'Copied'
                                    : 'Copy instance ID'}
                            </button>
                        </div>

                        <div>
                            <dt>Instance state</dt>

                            <dd
                                className="font-semibold"
                                style={{ color: '#d97706' }}
                            >
                                Pending provisioning
                            </dd>
                        </div>

                        <div>
                            <dt>Database storage</dt>

                            <dd style={{ color: '#22c55e' }}>
                                Confirmed
                            </dd>
                        </div>
                    </dl>

                    <p className="text-sm mt-4">
                        No physical virtual machine has been
                        created yet.
                    </p>

                    <button
                        type="button"
                        className="platform-btn platform-btn-primary mt-4"
                        onClick={resetForm}
                    >
                        Configure another instance
                    </button>
                </div>
            )}

            <form
                onSubmit={reviewConfiguration}
                style={{ marginTop: 16 }}
            >
                <fieldset
                    disabled={saving || Boolean(success)}
                    style={{
                        border: 0,
                        padding: 0,
                        margin: 0,
                        minWidth: 0
                    }}
                >
                    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)] gap-4 items-start">

                        <div>

                            {/* 1. Instance name */}

                            <Section
                                icon={Server}
                                title="1. Name and tags"
                                description="Identify your new instance."
                            >
                                <label className="platform-field">
                                    <span>Instance name *</span>

                                    <input
                                        className="platform-input"
                                        required
                                        maxLength={63}
                                        placeholder="mycloud-web-01"
                                        value={form.name}
                                        onChange={e =>
                                            update(
                                                'name',
                                                e.target.value
                                            )
                                        }
                                    />

                                    <small>
                                        Letters, numbers,
                                        hyphens and underscores.
                                        Maximum 63 characters.
                                    </small>
                                </label>
                            </Section>

                            {/* 2. Machine image */}

                            <Section
                                icon={Cloud}
                                title="2. Application and OS images (AMI equivalent)"
                                description="Choose a guest operating system."
                            >
                                <label className="platform-field">
                                    <span>Machine image</span>

                                    <select
                                        className="platform-select"
                                        value={form.image}
                                        onChange={e =>
                                            update(
                                                'image',
                                                e.target.value
                                            )
                                        }
                                    >
                                        <option value="ubuntu-24.04">
                                            Ubuntu Server 24.04 LTS — x86_64
                                        </option>
                                    </select>

                                    <small>
                                        Image availability will
                                        be verified by the
                                        compute backend.
                                    </small>
                                </label>
                            </Section>

                            {/* 3. Instance type */}

                            <Section
                                icon={Server}
                                title="3. Instance type"
                                description="Choose CPU and memory resources."
                            >
                                <label className="platform-field">
                                    <span>Instance type</span>

                                    <select
                                        className="platform-select"
                                        value={form.type}
                                        onChange={e =>
                                            update(
                                                'type',
                                                e.target.value
                                            )
                                        }
                                    >
                                        {Object.entries(types).map(
                                            ([id, [c, r]]) => (
                                                <option
                                                    key={id}
                                                    value={id}
                                                >
                                                    {id} — {c} vCPU / {r} GiB RAM
                                                </option>
                                            )
                                        )}
                                    </select>

                                    <small>
                                        Compute capacity will be
                                        checked during provisioning.
                                    </small>
                                </label>
                            </Section>

                            {/* 4. SSH key pair */}

                            <Section
                                icon={KeyRound}
                                title="4. Key pair (login)"
                                description="Configure SSH access using an existing public key."
                            >
                                <label className="platform-field">
                                    <span>Key pair name *</span>

                                    <input
                                        className="platform-input"
                                        required
                                        maxLength={63}
                                        value={form.keyName}
                                        onChange={e =>
                                            update(
                                                'keyName',
                                                e.target.value
                                            )
                                        }
                                        placeholder="mycloud-key"
                                    />
                                </label>

                                <label className="platform-field">
                                    <span>SSH public key *</span>

                                    <textarea
                                        className="platform-input"
                                        rows={3}
                                        required
                                        maxLength={16384}
                                        value={form.publicKey}
                                        onChange={e =>
                                            update(
                                                'publicKey',
                                                e.target.value
                                            )
                                        }
                                        placeholder="ssh-ed25519 AAAA..."
                                    />

                                    <small>
                                        Paste only your public
                                        key. Never paste your
                                        private key.
                                    </small>
                                </label>
                            </Section>

                            {/* 5. Security group */}

                            <Section
                                icon={ShieldCheck}
                                title="5. Network settings"
                                description="Save proposed inbound security rules."
                            >
                                <label className="platform-field">
                                    <span>
                                        Security group name *
                                    </span>

                                    <input
                                        className="platform-input"
                                        required
                                        maxLength={63}
                                        value={form.group}
                                        onChange={e =>
                                            update(
                                                'group',
                                                e.target.value
                                            )
                                        }
                                    />
                                </label>

                                <label className="platform-field">
                                    <span>
                                        Authorized SSH source
                                        (CIDR) *
                                    </span>

                                    <input
                                        className="platform-input"
                                        required
                                        value={form.cidr}
                                        onChange={e =>
                                            update(
                                                'cidr',
                                                e.target.value
                                            )
                                        }
                                        placeholder="192.168.122.1/32"
                                    />

                                    <small>
                                        Use an authorized
                                        management address
                                        or subnet.
                                    </small>
                                </label>

                                {form.cidr.trim() === '0.0.0.0/0' && (
                                    <p
                                        className="text-sm mb-3"
                                        style={{ color: '#d97706' }}
                                    >
                                        Warning: This configuration
                                        permits SSH from any IPv4
                                        address when enforced.
                                    </p>
                                )}

                                <div className="platform-field">
                                    <span>Inbound traffic</span>

                                    <label>
                                        <input
                                            type="checkbox"
                                            checked
                                            disabled
                                        />
                                        {' '}SSH — TCP 22
                                    </label>

                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={form.http}
                                            onChange={e =>
                                                update(
                                                    'http',
                                                    e.target.checked
                                                )
                                            }
                                        />
                                        {' '}HTTP — TCP 80
                                    </label>

                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={form.https}
                                            onChange={e =>
                                                update(
                                                    'https',
                                                    e.target.checked
                                                )
                                            }
                                        />
                                        {' '}HTTPS — TCP 443
                                    </label>
                                </div>

                                <small>
                                    Rules are stored in Supabase.
                                    Firewall enforcement is pending.
                                </small>
                            </Section>

                            {/* 6. Storage */}

                            <Section
                                icon={HardDrive}
                                title="6. Configure storage"
                                description="Request a QCOW2 root disk."
                            >
                                <label className="platform-field">
                                    <span>Root volume size</span>

                                    <select
                                        className="platform-select"
                                        value={form.disk}
                                        onChange={e =>
                                            update(
                                                'disk',
                                                e.target.value
                                            )
                                        }
                                    >
                                        {[8, 12, 16].map(n => (
                                            <option
                                                key={n}
                                                value={n}
                                            >
                                                {n} GiB
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </Section>

                        </div>

                        {/* Configuration summary */}

                        <aside className="platform-panel platform-form-panel xl:sticky xl:top-4">

                            <h2 className="text-lg font-semibold">
                                Summary
                            </h2>

                            <dl className="space-y-3 my-4 text-sm">
                                {Object.entries({
                                    Name:
                                        form.name ||
                                        'Not specified',

                                    'Machine image':
                                        'Ubuntu Server 24.04 LTS',

                                    'Instance type':
                                        form.type,

                                    CPU: `${cpu} vCPU`,

                                    Memory: `${ram} GiB`,

                                    Storage:
                                        `${form.disk} GiB QCOW2`,

                                    'Key pair':
                                        form.keyName ||
                                        'Not specified',

                                    'Security group':
                                        form.group,

                                    'Inbound TCP':
                                        ports.join(', '),

                                    'Number of instances':
                                        '1',

                                    'Provisioning':
                                        'Pending backend'
                                }).map(([k, v]) => (
                                    <div key={k}>
                                        <dt className="opacity-70">
                                            {k}
                                        </dt>

                                        <dd className="font-medium break-words">
                                            {v}
                                        </dd>
                                    </div>
                                ))}
                            </dl>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    className="platform-btn"
                                    onClick={() => setCancel(true)}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="platform-btn platform-btn-primary"
                                    type="submit"
                                >
                                    Review configuration
                                </button>
                            </div>

                            <button
                                type="button"
                                className="platform-btn platform-btn-primary mt-3"
                                disabled={
                                    !preview ||
                                    saving ||
                                    Boolean(success) ||
                                    cancel
                                }
                                onClick={launchInstance}
                            >
                                {saving ? (
                                    <>
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />
                                        Saving to Supabase...
                                    </>
                                ) : (
                                    'Launch instance request'
                                )}
                            </button>

                            {!preview && !success && (
                                <p className="text-xs opacity-70 mt-2">
                                    Review the configuration
                                    before submitting.
                                </p>
                            )}

                            {preview && (
                                <div className="mt-4" role="status">
                                    <strong>
                                        Configuration reviewed
                                    </strong>

                                    <p className="text-sm mt-2">
                                        Click Launch instance
                                        request to save this
                                        configuration in Supabase.
                                    </p>

                                    <pre className="text-xs whitespace-pre-wrap break-all mt-2">
                                        {JSON.stringify(
                                            {
                                                ...payload,

                                                key_pair: {
                                                    name:
                                                        form.keyName,

                                                    public_key:
                                                        '[public key omitted]'
                                                }
                                            },
                                            null,
                                            2
                                        )}
                                    </pre>
                                </div>
                            )}

                            {/* Cancel confirmation */}

                            {cancel && (
                                <div
                                    className="platform-callout mt-4"
                                    role="alert"
                                >
                                    <div>
                                        <p>
                                            Discard this configuration?
                                            Unsaved changes will be lost.
                                        </p>

                                        <div className="flex flex-wrap gap-2 mt-2">
                                            <button
                                                type="button"
                                                className="platform-btn"
                                                onClick={() =>
                                                    setCancel(false)
                                                }
                                            >
                                                Keep editing
                                            </button>

                                            <button
                                                type="button"
                                                className="platform-btn"
                                                onClick={resetForm}
                                            >
                                                Discard
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                        </aside>

                    </div>
                </fieldset>
            </form>
        </section>
    );
}
