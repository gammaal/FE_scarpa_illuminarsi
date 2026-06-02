import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUser, logout, getToken } from '../services/api';
import Navbar from '../components/Navbar';

export default function Reports() {
    const navigate = useNavigate();
    const user = getUser();
    
    const [loading, setLoading] = useState({ pdf: false, csv: false });
    const [message, setMessage] = useState({ type: '', text: '' });

    const handleDownload = async (type) => {
        // Cegah klik berulang jika sedang loading
        if (loading.pdf || loading.csv) return;

        // Set loading hanya untuk tombol yang diklik
        setLoading(prev => ({ ...prev, [type]: true }));
        setMessage({ type: '', text: '' });

        try {
            const token = getToken();
            if (!token) throw new Error("Sesi habis. Silakan login ulang.");

            // Request ke Backend
            const response = await fetch(`http://localhost:3000/reports/transactions?format=${type}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    // Jangan set Content-Type untuk GET request biasanya, tapi ini aman
                }
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                throw new Error(errData.message || `Gagal: Status ${response.status}`);
            }

            // Ambil data file (Blob)
            const blob = await response.blob();
            
            // Buat link download virtual
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            
            // Tentukan nama file
            const extension = type === 'pdf' ? 'pdf' : 'csv';
            link.download = `laporan-scarpa-${Date.now()}.${extension}`;
            
            // Trigger download
            document.body.appendChild(link);
            link.click();
            
            // Bersihkan
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            setMessage({ type: 'success', text: `Laporan ${type.toUpperCase()} berhasil diunduh!` });

        } catch (error) {
            console.error("Download Error:", error);
            setMessage({ type: 'error', text: error.message });
        } finally {
            // Matikan loading tombol spesifik
            setLoading(prev => ({ ...prev, [type]: false }));
        }
    };

    return (
        <div className="page">
            <Navbar />
            <main className="main">
                <div className="container" style={{ maxWidth: '800px' }}>
                    <div style={{ marginBottom: '2rem' }}>
                        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.5rem' }}>
                            Export Laporan
                        </h1>
                        <p style={{ color: '#64748b', margin: 0 }}>
                            Download data transaksi untuk keperluan dokumentasi dan analisis
                        </p>
                    </div>

                    {/* Alert Message */}
                    {message.text && (
                        <div style={{
                            background: message.type === 'success' ? '#d1fae5' : '#fee2e2',
                            color: message.type === 'success' ? '#047857' : '#991b1b',
                            padding: '1rem',
                            borderRadius: '8px',
                            marginBottom: '1.5rem',
                            border: `1px solid ${message.type === 'success' ? '#a7f3d0' : '#fecaca'}`
                        }}>
                            {message.text}
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                        
                        <div className="card" style={{ padding: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
                            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', fontWeight: 600 }}>PDF Report</h3>
                            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1 }}>
                                Format PDF untuk cetak dan presentasi profesional
                            </p>
                            <button
                                onClick={() => handleDownload('pdf')}
                                disabled={loading.pdf}
                                className="btn btn-primary btn-block"
                                style={{ 
                                    opacity: loading.pdf ? 0.7 : 1,
                                    cursor: loading.pdf ? 'not-allowed' : 'pointer' 
                                }}
                            >
                                {loading.pdf ? '⏳ Mengunduh...' : 'Download PDF'}
                            </button>
                        </div>

                        <div className="card" style={{ padding: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
                            <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', fontWeight: 600 }}>Excel / CSV</h3>
                            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem', flex: 1 }}>
                                Format CSV untuk analisis data di spreadsheet
                            </p>
                            <button
                                onClick={() => handleDownload('csv')}
                                disabled={loading.csv}
                                className="btn btn-primary btn-block"
                                style={{ 
                                    opacity: loading.csv ? 0.7 : 1,
                                    cursor: loading.csv ? 'not-allowed' : 'pointer',
                                    background: loading.csv ? '#94a3b8' : '#047857' 
                                }}
                            >
                                {loading.csv ? '⏳ Mengunduh...' : 'Download CSV'}
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}