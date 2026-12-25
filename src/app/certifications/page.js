'use client';

import { useEffect, useState } from 'react';
import BackToHome from '@/components/BackToHome';
import Loader from '@/components/Loader';
import { configured, listCertificates } from '@/lib/certifications';

function Certificate({ item }) {
    const [broken, setBroken] = useState(false);
    return (
        <a href={item.url} target="_blank" rel="noopener noreferrer"
            className="group min-w-0 bg-white/95 dark:bg-[#111622]/90 border border-black/10 dark:border-white/10 p-4 pb-6 shadow-md hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
            <div className="aspect-[4/3] bg-gray-100 dark:bg-zinc-800/50 rounded overflow-hidden flex flex-col items-center justify-center gap-3 mb-4">
                {item.isPdf || broken ? (
                    <>
                        <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="w-16 text-indigo-500 dark:text-sky-400">
                            <path d="M42 46H4V8h56v38h-6M14 19h36M14 27h23M14 35h12" />
                            <path d="M42 43v14l6-4 6 4V43" />
                            <circle cx="48" cy="37" r="9" />
                        </svg>
                        {item.isPdf && <span className="font-mono text-sm tracking-widest">PDF</span>}
                    </>
                ) : (
                    <img src={item.url} alt="" loading="lazy" onError={() => setBroken(true)}
                        className="w-full h-full object-contain group-hover:scale-[1.015] transition-transform duration-500" />
                )}
            </div>
            <div className="px-1 break-words">
                <h2 className="text-xl font-bold tracking-tight">{item.title}</h2>
                <p className="mt-1 text-zinc-600 dark:text-zinc-300">{item.issuer}</p>
                <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
                    <time dateTime={item.issued} className="font-mono text-zinc-500 dark:text-zinc-400">{item.dateLabel}</time>
                    <span className="font-semibold group-hover:underline">View certificate ↗</span>
                </div>
            </div>
        </a>
    );
}

export default function CertificationsPage() {
    const [items, setItems] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!configured) return;
        listCertificates().then(setItems).catch(() => setFailed(true));
    }, []);

    return (
        <div className="min-h-screen bg-white/40 dark:bg-[#0b0e14]/35 text-black dark:text-white flex flex-col transition-colors duration-200">
            <BackToHome />
            <main className="flex-1 max-w-6xl w-full mx-auto py-12 px-6 md:px-12">
                <h1 className="text-4xl md:text-5xl font-bold text-center mb-12 tracking-tight">Certifications</h1>
                {!configured || failed ? (
                    <p role="alert" className="text-center">Certifications are temporarily unavailable.</p>
                ) : !items ? <Loader /> : !items.length ? (
                    <p className="text-center text-gray-500 dark:text-gray-400 italic">No certifications yet.</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                        {items.map(item => <Certificate key={item.$id} item={item} />)}
                    </div>
                )}
            </main>
        </div>
    );
}
