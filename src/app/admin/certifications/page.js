'use client';

import { useEffect, useState } from 'react';
import { acceptedTypes, configured, deleteCertificate, listCertificates, uploadCertificate } from '@/lib/certifications';

const inputClass = 'block w-full mt-1 p-3 rounded bg-gray-900 border border-gray-700 text-white';

export default function AdminCertifications() {
    const [items, setItems] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    async function refresh() {
        try {
            setItems(await listCertificates());
        } catch (err) {
            setItems(null);
            setError('Unable to load certifications. ' + err.message);
        }
    }

    useEffect(() => {
        if (configured) refresh();
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = Object.fromEntries(new FormData(form));
        setBusy(true);
        setError('');
        try {
            await uploadCertificate(fields);
            form.reset();
            await refresh();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete(item) {
        if (!confirm(`Delete “${item.title}” and its uploaded file?`)) return;
        setBusy(true);
        setError('');
        try {
            await deleteCertificate(item.$id);
        } catch (err) {
            setError(err.message);
        } finally {
            await refresh();
            setBusy(false);
        }
    }

    if (!configured) {
        return <p role="alert">Configure the Appwrite certifications collection, database and storage bucket as described in README.md to enable uploads.</p>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-8">Manage Certifications</h1>
            <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-xl border border-gray-700 mb-8">
                <fieldset disabled={busy} className="flex flex-col min-w-0 gap-4">
                    <legend className="text-xl font-medium mb-4">Add Certification</legend>
                    <label>Certificate title<input name="title" maxLength={200} required className={inputClass} /></label>
                    <label>Issued by<input name="issuer" maxLength={150} required className={inputClass} /></label>
                    <label>Issue date<input type="date" name="issued" required className={inputClass} /></label>
                    <label>Certificate file (JPG, PNG, WebP or PDF)
                        <input type="file" name="file" accept={acceptedTypes.join(',')} required
                            className={inputClass + ' file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-gray-800 file:text-white'} />
                    </label>
                    <button className="py-3 px-4 bg-white text-black font-medium rounded hover:bg-gray-200 disabled:opacity-50">
                        {busy ? 'Saving changes…' : 'Upload Certificate'}
                    </button>
                </fieldset>
            </form>
            {error && <p role="alert" className="mb-4 text-red-300 break-words">{error}</p>}
            <h2 className="text-xl font-medium mb-4">Published certifications</h2>
            <div aria-live="polite" className="space-y-4">
                {!items && !error && <p>Loading…</p>}
                {items?.length === 0 && <p>No certifications yet.</p>}
                {items?.map(item => (
                    <div key={item.$id} className="flex justify-between items-center gap-4 p-4 bg-gray-800 rounded border border-gray-700">
                        <div className="min-w-0 break-words">
                            <a href={item.url} target="_blank" rel="noopener noreferrer" className="font-medium text-lg hover:underline">{item.title} ↗</a>
                            <p className="text-gray-400 text-sm">{item.issuer} · {item.dateLabel}</p>
                        </div>
                        <button disabled={busy} onClick={() => handleDelete(item)} className="text-red-400 hover:text-red-300 disabled:opacity-50">Delete</button>
                    </div>
                ))}
            </div>
        </div>
    );
}
