
import { useState } from 'react';

import {
    KeyRound,
    Plus,
    Upload,
    Search,
    ShieldCheck,
    RefreshCw,
    Trash2,
    X,
    Terminal,
    Copy,
    Info
} from 'lucide-react';

import { PageHeader } from '../components/Ui.jsx';

const initialForm = {
    name: '',
    publicKey: '',
    type: 'ed25519'
};

async function validatePublicKey(value) {
    const parts = value.trim().split(/\s+/);

    if (
        parts.length < 2 ||
        !['ssh-ed25519', 'ssh-rsa'].includes(parts[0])
    ) {
        throw new Error(
            'Enter a valid ED25519 or RSA SSH public key.'
        );
    }

    let bytes;

    try {
        bytes = Uint8Array.from(
            atob(parts[1]),
            character => character.charCodeAt(0)
        );
    } catch {
        throw new Error('Invalid public key encoding.');
    }

    const view = new DataView(bytes.buffer);
    let offset = 0;

    function readField() {
        if (offset + 4 > bytes.length) {
            throw new Error('Invalid SSH key structure.');
        }

        const length = view.getUint32(offset);
        offset += 4;

        if (length > bytes.length - offset) {
            throw new Error('Invalid SSH key structure.');
        }

        const field = bytes.slice(offset, offset + length);
        offset += length;

        return field;
    }

    const algorithm = new TextDecoder().decode(readField());

    if (algorithm !== parts[0]) {
        throw new Error('Public key algorithm mismatch.');
    }

    if (algorithm === 'ssh-ed25519') {
        if (readField().length !== 32) {
            throw new Error('Invalid ED25519 public key.');
        }
    } else {
        const exponent = readField();
        const modulus = readField();

        if (!exponent.length || !modulus.length) {
            throw new Error('Invalid RSA public key.');
        }
    }

    if (offset !== bytes.length) {
        throw new Error('Unexpected public key data.');
    }

    const digest = await crypto.subtle.digest(
        'SHA-256',
        bytes
    );

    const fingerprint = btoa(
        String.fromCharCode(
            ...new Uint8Array(digest)
        )
    ).replace(/=+$/, '');

    return {
        type: algorithm === 'ssh-ed25519'
            ? 'ED25519'
            : 'RSA',
        fingerprint: `SHA256:${fingerprint}`
    };
}

export default function KeyPairs() {
    const [search, setSearch] = useState('');
    const [modal, setModal] = useState(null);
    const [form, setForm] = useState(initialForm);
    const [error, setError] = useState('');
    const [preview, setPreview] = useState(null);
    const [copied, setCopied] = useState(false);
    const [busy, setBusy] = useState(false);
    const [confirmCancel, setConfirmCancel] = useState(false);

    // Real records will be loaded from Supabase later.
    const keyPairs = [];
    const apiConnected = false;

    const filtered = keyPairs.filter(key =>
        key.name.toLowerCase().includes(
            search.toLowerCase()
        )
    );

    const safeName = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,62}$/
        .test(form.name);

    const command = form.type === 'rsa'
        ? `ssh-keygen -t rsa -b 4096 -f "$env:USERPROFILE\\.ssh\\${safeName ? form.name : 'mycloud-key'}"`
        : `ssh-keygen -t ed25519 -f "$env:USERPROFILE\\.ssh\\${safeName ? form.name : 'mycloud-key'}"`;

    const publicKeyCommand =
        `Get-Content "$env:USERPROFILE\\.ssh\\${safeName ? form.name : 'mycloud-key'}.pub"`;

    function openModal(type) {
        setForm(initialForm);
        setError('');
        setPreview(null);
        setCopied(false);
        setConfirmCancel(false);
        setModal(type);
    }

    function closeModal() {
        setModal(null);
        setForm(initialForm);
        setError('');
        setPreview(null);
        setConfirmCancel(false);
    }

    function requestClose() {
        if (form.name || form.publicKey) {
            setConfirmCancel(true);
        } else {
            closeModal();
        }
    }

    function update(field, value) {
        setForm(previous => ({
            ...previous,
            [field]: value
        }));

        setError('');
        setPreview(null);
        setCopied(false);
    }

    async function copyCommand(value) {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setError('');
        } catch {
            setError(
                'Unable to copy automatically. Copy the command manually.'
            );
        }
    }

    async function reviewImport(event) {
        event.preventDefault();

        setError('');
        setPreview(null);
        setBusy(true);

        try {
            if (!safeName) {
                throw new Error(
                    'Use a valid key name containing letters, numbers, hyphens or underscores.'
                );
            }

            if (
                form.publicKey.includes('PRIVATE KEY')
            ) {
                throw new Error(
                    'Private keys are not accepted. Paste only your .pub file contents.'
                );
            }

            const result = await validatePublicKey(
                form.publicKey
            );

            setPreview({
                name: form.name,
                type: result.type,
                fingerprint: result.fingerprint
            });

        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <section>

            <PageHeader
                eyebrow="Infrastructure / Virtual Machines"
                title="Key Pairs"
                description="Manage SSH public keys for secure virtual machine access."
            />

            <div className="platform-callout platform-callout-blue">
                Key pair database integration is pending.
                You can prepare and validate public keys locally,
                but records cannot be saved yet.
            </div>

            {/* Summary cards */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-5">

                {[
                    {
                        label: 'Total key pairs',
                        icon: KeyRound,
                        color: '#60a5fa'
                    },
                    {
                        label: 'Imported keys',
                        icon: Upload,
                        color: '#22c55e'
                    },
                    {
                        label: 'Generated keys',
                        icon: ShieldCheck,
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

            {/* Key pair management */}

            <div
                className="platform-panel"
                style={{ padding: 20 }}
            >

                <div className="flex flex-wrap justify-between items-center gap-3 mb-5">

                    <div>

                        <h2 className="text-xl font-semibold">
                            SSH Key Pairs
                        </h2>

                        <p className="text-sm opacity-70 mt-1">
                            Manage public keys associated with instances.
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
                            className="platform-btn"
                            onClick={() => openModal('import')}
                        >
                            <Upload size={16} />
                            Import public key
                        </button>

                        <button
                            className="platform-btn platform-btn-primary"
                            onClick={() => openModal('create')}
                        >
                            <Plus size={16} />
                            Create key pair
                        </button>

                    </div>

                </div>

                {/* Search */}

                <div className="flex items-center gap-3 mb-5">

                    <Search size={18} />

                    <input
                        className="platform-input"
                        placeholder="Search key pairs..."
                        aria-label="Search key pairs"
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
                                    'Name',
                                    'Key ID',
                                    'Type',
                                    'Fingerprint',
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

                            {filtered.map(key => (

                                <tr key={key.id}>

                                    <td>{key.name}</td>
                                    <td>{key.id}</td>
                                    <td>{key.type}</td>
                                    <td>{key.fingerprint}</td>
                                    <td>{key.createdAt}</td>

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

                {/* Empty state */}

                {filtered.length === 0 && (

                    <div
                        style={{
                            textAlign: 'center',
                            padding: '60px 20px'
                        }}
                    >

                        <div className="flex justify-center mb-4">
                            <KeyRound size={48} color="#64748b" />
                        </div>

                        <h3 className="text-lg font-semibold">
                            {apiConnected
                                ? 'No key pairs found'
                                : 'Key pair records unavailable'}
                        </h3>

                        <p className="text-sm opacity-70 mt-2">
                            {apiConnected
                                ? 'Create or import an SSH key pair.'
                                : 'Connect the database to load saved SSH public keys.'}
                        </p>

                        <button
                            className="platform-btn platform-btn-primary mt-5"
                            onClick={() => openModal('create')}
                        >
                            <Plus size={16} />
                            Create key pair
                        </button>

                    </div>

                )}

            </div>

            {/* Security information */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <ShieldCheck size={24} color="#22c55e" />

                        <h3 className="font-semibold">
                            Private key security
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">
                        Keep your private SSH key on your own computer.
                        Never upload private keys to MyCloud,
                        Supabase or any public repository.
                    </p>

                </div>

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <Terminal size={24} color="#60a5fa" />

                        <h3 className="font-semibold">
                            Connecting to instances
                        </h3>

                    </div>

                    <p className="text-sm opacity-70 mb-3">
                        After provisioning, use your private key
                        and the instance SSH username and IP address.
                    </p>

                    <code
                        style={{
                            display: 'block',
                            padding: 12,
                            background: 'rgba(148,163,184,0.08)',
                            borderRadius: 8,
                            fontSize: 12,
                            overflowX: 'auto'
                        }}
                    >
                        ssh -i PRIVATE_KEY USER@INSTANCE_IP
                    </code>

                </div>

            </div>

            {/* Create and import modal */}

            {modal && (

                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.7)',
                        zIndex: 1000,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 20
                    }}
                >

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="key-modal-title"
                        className="platform-panel"
                        style={{
                            width: '100%',
                            maxWidth: 650,
                            maxHeight: '90vh',
                            overflowY: 'auto',
                            padding: 25,
                            background: '#111c2e'
                        }}
                    >

                        <div className="flex justify-between items-center mb-5">

                            <h2
                                id="key-modal-title"
                                className="text-xl font-semibold"
                            >
                                {modal === 'create'
                                    ? 'Create key pair'
                                    : 'Import public key'}
                            </h2>

                            <button
                                type="button"
                                aria-label="Close dialog"
                                onClick={requestClose}
                                disabled={busy}
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <form onSubmit={reviewImport}>

                            {/* Key name */}

                            <label className="block text-sm mb-2">
                                Key pair name
                            </label>

                            <input
                                className="platform-input mb-4"
                                placeholder="mycloud-key"
                                aria-label="Key pair name"
                                required
                                maxLength={63}
                                value={form.name}
                                disabled={busy}
                                onChange={event =>
                                    update('name', event.target.value)
                                }
                                style={{ width: '100%' }}
                            />

                            {modal === 'create' ? (

                                <>

                                    <label className="block text-sm mb-2">
                                        Key algorithm
                                    </label>

                                    <select
                                        className="platform-input mb-4"
                                        value={form.type}
                                        onChange={event =>
                                            update('type', event.target.value)
                                        }
                                        style={{ width: '100%' }}
                                    >

                                        <option value="ed25519">
                                            ED25519 — Recommended
                                        </option>

                                        <option value="rsa">
                                            RSA — 4096 bit
                                        </option>

                                    </select>

                                    <div className="platform-callout mb-4">

                                        <Info size={18} />

                                        Generate the key locally using Windows
                                        PowerShell. Your private key will remain
                                        on your computer.

                                    </div>

                                    <h3 className="text-sm font-semibold mb-2">
                                        1. Generate SSH key
                                    </h3>

                                    <div
                                        style={{
                                            background: '#080f1c',
                                            padding: 14,
                                            borderRadius: 8,
                                            overflowWrap: 'anywhere'
                                        }}
                                    >

                                        <code style={{ fontSize: 12 }}>
                                            {command}
                                        </code>

                                        <button
                                            type="button"
                                            className="platform-btn mt-3"
                                            disabled={!safeName}
                                            onClick={() => copyCommand(command)}
                                        >
                                            <Copy size={15} />
                                            Copy command
                                        </button>

                                    </div>

                                    <p className="text-xs opacity-70 my-3">
                                        Choose a passphrase when prompted.
                                        Do not overwrite an existing key.
                                    </p>

                                    <h3 className="text-sm font-semibold mb-2">
                                        2. Display the public key
                                    </h3>

                                    <div
                                        style={{
                                            background: '#080f1c',
                                            padding: 14,
                                            borderRadius: 8,
                                            overflowWrap: 'anywhere'
                                        }}
                                    >

                                        <code style={{ fontSize: 12 }}>
                                            {publicKeyCommand}
                                        </code>

                                        <button
                                            type="button"
                                            className="platform-btn mt-3"
                                            disabled={!safeName}
                                            onClick={() =>
                                                copyCommand(publicKeyCommand)
                                            }
                                        >
                                            <Copy size={15} />
                                            Copy command
                                        </button>

                                    </div>

                                    {copied && (
                                        <p
                                            className="text-sm mt-3"
                                            style={{ color: '#22c55e' }}
                                        >
                                            Command copied.
                                        </p>
                                    )}

                                    <div className="flex justify-end gap-2 mt-5">

                                        <button
                                            type="button"
                                            className="platform-btn"
                                            onClick={requestClose}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="button"
                                            className="platform-btn platform-btn-primary"
                                            disabled={!safeName}
                                            onClick={() => {
                                                setModal('import');
                                                setCopied(false);
                                                setError('');
                                            }}
                                        >
                                            Continue to import
                                        </button>

                                    </div>

                                </>

                            ) : (

                                <>

                                    <label className="block text-sm mb-2">
                                        SSH public key
                                    </label>

                                    <textarea
                                        className="platform-input"
                                        rows={5}
                                        required
                                        maxLength={16384}
                                        disabled={busy}
                                        placeholder="ssh-ed25519 AAAA... user@computer"
                                        aria-label="SSH public key"
                                        value={form.publicKey}
                                        onChange={event =>
                                            update('publicKey', event.target.value)
                                        }
                                        style={{
                                            width: '100%',
                                            fontFamily: 'monospace',
                                            fontSize: 12
                                        }}
                                    />

                                    <p className="text-xs opacity-70 mt-2">
                                        Supported formats: ssh-ed25519 and ssh-rsa.
                                        Paste only the contents of a .pub file.
                                    </p>

                                    {/* Import preview */}

                                    {preview && (

                                        <div
                                            className="platform-callout mt-4"
                                            style={{
                                                border: '1px solid #22c55e',
                                                overflowWrap: 'anywhere'
                                            }}
                                        >

                                            <div>

                                                <h3
                                                    className="font-semibold mb-3"
                                                    style={{ color: '#22c55e' }}
                                                >
                                                    Public key format validated
                                                </h3>

                                                <p className="text-sm">
                                                    Name: {preview.name}
                                                </p>

                                                <p className="text-sm mt-2">
                                                    Algorithm: {preview.type}
                                                </p>

                                                <p className="text-sm mt-2">
                                                    Fingerprint: {preview.fingerprint}
                                                </p>

                                                <p className="text-xs opacity-70 mt-3">
                                                    Configuration preview only.
                                                    No database record has been created.
                                                </p>

                                            </div>

                                        </div>

                                    )}

                                    <div className="flex flex-wrap justify-end gap-2 mt-5">

                                        <button
                                            type="button"
                                            className="platform-btn"
                                            disabled={busy}
                                            onClick={requestClose}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="platform-btn platform-btn-primary"
                                            disabled={busy}
                                        >
                                            {busy
                                                ? 'Validating...'
                                                : 'Validate public key'}
                                        </button>

                                        <button
                                            type="button"
                                            className="platform-btn"
                                            disabled
                                            title="Supabase integration pending"
                                        >
                                            Save key pair
                                        </button>

                                    </div>

                                </>

                            )}

                            {error && (

                                <div
                                    role="alert"
                                    style={{
                                        color: '#f87171',
                                        background: 'rgba(239,68,68,0.1)',
                                        padding: 12,
                                        borderRadius: 8,
                                        marginTop: 15,
                                        fontSize: 13
                                    }}
                                >
                                    {error}
                                </div>

                            )}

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
                                        Discard key pair configuration?
                                    </h3>

                                    <p className="text-sm opacity-70 mt-2">
                                        Your unsaved configuration will be lost.
                                        Any SSH files generated on your computer
                                        will remain unchanged.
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
