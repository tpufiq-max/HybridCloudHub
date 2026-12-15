
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    Layers,
    Search,
    Upload,
    RefreshCw,
    Plus,
    Server,
    HardDrive,
    Cpu,
    Info,
    CheckCircle2
} from 'lucide-react';

import { PageHeader } from '../components/Ui.jsx';

// Local image catalog.
// Actual availability will be verified by the backend.

const images = [
    {
        id: 'ubuntu-24.04',
        name: 'Ubuntu Server 24.04 LTS',
        version: '24.04 LTS',
        os: 'Linux',
        architecture: 'x86_64',
        format: 'QCOW2',
        minimumDisk: 8,
        publisher: 'Canonical',
        status: 'Verification pending',
        description:
            'Ubuntu Server cloud image for application hosting, web servers and general-purpose virtual machines.'
    }
];

export default function MachineImages() {
    const navigate = useNavigate();

    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(null);

    const filtered = images.filter(image =>
        [
            image.name,
            image.id,
            image.os,
            image.architecture
        ].some(value =>
            value.toLowerCase().includes(
                search.toLowerCase()
            )
        )
    );

    const stats = [
        {
            label: 'Configured images',
            value: images.length,
            icon: Layers,
            color: '#60a5fa'
        },
        {
            label: 'Verified images',
            value: '—',
            icon: CheckCircle2,
            color: '#22c55e'
        },
        {
            label: 'Supported architecture',
            value: 'x86_64',
            icon: Cpu,
            color: '#a78bfa'
        }
    ];

    return (
        <section>

            <PageHeader
                eyebrow="Infrastructure / Virtual Machines"
                title="Machine Images"
                description="Manage operating system templates for your virtual machines."
            />

            {/* API connection information */}

            <div
                className="platform-callout platform-callout-blue"
                role="status"
            >
                Local machine image catalog.
                Actual image availability will be verified
                after connecting the MyCloud compute API.
            </div>

            {/* Summary cards */}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-5">

                {stats.map(
                    ({ label, value, icon: Icon, color }) => (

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

                    )
                )}

            </div>

            {/* Machine image catalog */}

            <div
                className="platform-panel"
                style={{ padding: 20 }}
            >

                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">

                    <div>

                        <h2 className="text-xl font-semibold">
                            Machine image catalog
                        </h2>

                        <p className="text-sm opacity-70 mt-1">
                            Select an operating system for your instance.
                        </p>

                    </div>

                    <div className="flex flex-wrap gap-2">

                        <button
                            type="button"
                            className="platform-btn"
                            disabled
                            title="Requires backend integration"
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>

                        <button
                            type="button"
                            className="platform-btn platform-btn-primary"
                            disabled
                            title="Image import requires backend integration"
                        >
                            <Upload size={16} />
                            Import image
                        </button>

                    </div>

                </div>

                {/* Search */}

                <div className="flex items-center gap-3 mb-5">

                    <Search size={18} />

                    <input
                        className="platform-input"
                        placeholder="Search by image name, ID or operating system"
                        aria-label="Search machine images"
                        value={search}
                        onChange={e =>
                            setSearch(e.target.value)
                        }
                        style={{ width: '100%' }}
                    />

                </div>

                {/* Image cards */}

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">

                    {filtered.map(image => (

                        <div
                            key={image.id}
                            className="platform-panel"
                            style={{
                                padding: 22,
                                border:
                                    selected === image.id
                                        ? '1px solid #3b82f6'
                                        : '1px solid rgba(148,163,184,0.15)'
                            }}
                        >

                            {/* Image identity */}

                            <div className="flex items-start gap-4">

                                <div
                                    style={{
                                        width: 58,
                                        height: 58,
                                        borderRadius: 12,
                                        background: '#e95420',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#ffffff',
                                        flexShrink: 0
                                    }}
                                >
                                    <Server size={30} />
                                </div>

                                <div>

                                    <h3 className="text-lg font-semibold">
                                        {image.name}
                                    </h3>

                                    <p className="text-sm opacity-70 mt-1">
                                        Image ID: {image.id}
                                    </p>

                                    <span
                                        style={{
                                            display: 'inline-block',
                                            marginTop: 8,
                                            padding: '4px 9px',
                                            borderRadius: 6,
                                            fontSize: 11,
                                            color: '#fbbf24',
                                            background: 'rgba(245,158,11,0.12)'
                                        }}
                                    >
                                        {image.status}
                                    </span>

                                </div>

                            </div>

                            <p className="text-sm opacity-70 my-5">
                                {image.description}
                            </p>

                            {/* Image specifications */}

                            <div
                                style={{
                                    borderTop:
                                        '1px solid rgba(148,163,184,0.15)',
                                    borderBottom:
                                        '1px solid rgba(148,163,184,0.15)',
                                    padding: '16px 0'
                                }}
                            >

                                {Object.entries({
                                    Publisher: image.publisher,
                                    Version: image.version,
                                    'Operating system': image.os,
                                    Architecture: image.architecture,
                                    'Image format': image.format,
                                    'Minimum storage':
                                        `${image.minimumDisk} GiB`,
                                    'Root device': 'Virtual disk',
                                    'Virtualization': 'KVM / QEMU'
                                }).map(([label, value]) => (

                                    <div
                                        key={label}
                                        className="flex items-center justify-between gap-3"
                                        style={{ padding: '7px 0' }}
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

                            {/* Image actions */}

                            <div className="flex flex-wrap gap-2 mt-5">

                                <button
                                    type="button"
                                    className="platform-btn"
                                    onClick={() =>
                                        setSelected(previous =>
                                            previous === image.id
                                                ? null
                                                : image.id
                                        )
                                    }
                                >
                                    <Info size={16} />

                                    {selected === image.id
                                        ? 'Hide details'
                                        : 'View details'}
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

                            {/* Additional image details */}

                            {selected === image.id && (

                                <div
                                    className="platform-callout mt-4"
                                    style={{ fontSize: 13 }}
                                >

                                    <div>

                                        <strong>
                                            Image information
                                        </strong>

                                        <p className="mt-2">
                                            This image is configured for
                                            the MyCloud Ubuntu provisioning
                                            workflow.
                                        </p>

                                        <p className="mt-2">
                                            Image file, checksum, size,
                                            default SSH username and actual
                                            availability must be verified
                                            by the compute backend.
                                        </p>

                                        <p className="mt-2">
                                            Launch instance opens the
                                            configuration page. It does
                                            not create a virtual machine yet.
                                        </p>

                                    </div>

                                </div>

                            )}

                        </div>

                    ))}

                </div>

                {/* Empty search results */}

                {filtered.length === 0 && (

                    <div
                        style={{
                            textAlign: 'center',
                            padding: '60px 20px'
                        }}
                    >

                        <div className="flex justify-center mb-4">
                            <Layers size={48} color="#64748b" />
                        </div>

                        <h3 className="text-lg font-semibold">
                            No machine images found
                        </h3>

                        <p className="text-sm opacity-70 mt-2">
                            Try a different image name or operating system.
                        </p>

                        <button
                            type="button"
                            className="platform-btn mt-4"
                            onClick={() => setSearch('')}
                        >
                            Clear search
                        </button>

                    </div>

                )}

            </div>

            {/* Infrastructure information */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <Layers size={22} color="#60a5fa" />

                        <h3 className="font-semibold">
                            About machine images
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">
                        Machine images are reusable operating
                        system templates. Each new instance
                        receives its own virtual disk based
                        on the selected image.
                    </p>

                </div>

                <div
                    className="platform-panel"
                    style={{ padding: 20 }}
                >

                    <div className="flex items-center gap-3 mb-3">

                        <HardDrive size={22} color="#a78bfa" />

                        <h3 className="font-semibold">
                            Image storage
                        </h3>

                    </div>

                    <p className="text-sm opacity-70">
                        MyCloud is designed to use QCOW2 cloud
                        images stored on the compute host.
                        Live image storage information will
                        be available after API integration.
                    </p>

                </div>

            </div>

        </section>
    );
}
