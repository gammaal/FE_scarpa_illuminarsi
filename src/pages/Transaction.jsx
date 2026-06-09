import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { createTransaction, getUser } from '../services/api';
import Navbar from '../components/Navbar';

export default function Transaction() {
    const [params] = useSearchParams();
    const productId = params.get('product_id');
    const price = parseInt(params.get('price')) || 0;
    
    const sizeParam = params.get('sizes');
    const availableSizes = sizeParam ? sizeParam.split(',').filter(Boolean) : [];
    
    const [qty, setQty] = useState(1);
    const [method, setMethod] = useState('bank_transfer');
    const [proof, setProof] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [selectedSize, setSelectedSize] = useState('');
    
    const navigate = useNavigate();
    const user = getUser();

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProof(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        if (availableSizes.length > 0 && !selectedSize) {
            setError('Silakan pilih size sepatu terlebih dahulu');
            return;
        }
        
        setLoading(true);

        const formData = new FormData();
        formData.append('id_user', user.id_user);
        formData.append('id_product', productId);
        formData.append('quantity', qty);
        formData.append('payment_method', method);
        if (selectedSize) formData.append('size', selectedSize);
        if (proof) formData.append('payment_proof', proof);

        try {
            await createTransaction(formData);
            alert('Transaksi berhasil! Menunggu verifikasi admin.');
            navigate('/my-orders');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page">
            <Navbar />
            <main className="main">
                <div className="container" style={{ maxWidth: '600px' }}>
                    <div className="card" style={{ padding: '2rem' }}>
                        <div className="flex flex-between mb-3" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                            <h2 style={{ margin: 0 }}>Checkout</h2>
                            <button onClick={() => navigate('/products')} className="btn btn-outline">Kembali</button>
                        </div>

                        {error && <div className="alert alert-error">{error}</div>}

                        <form onSubmit={handleSubmit}>
                            <div className="card mb-3" style={{ background: '#f8fafc', border: 'none', boxShadow: 'none' }}>
                                <div className="flex gap-3">
                                    <div style={{ flex: 1 }}>
                                        <p className="product-stock" style={{ margin: 0 }}>Produk ID</p>
                                        <p className="product-name" style={{ margin: '0.25rem 0' }}>#{productId}</p>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <p className="product-stock" style={{ margin: 0 }}>Harga Satuan</p>
                                        <p className="product-price" style={{ margin: '0.25rem 0' }}>Rp {price.toLocaleString('id-ID')}</p>
                                    </div>
                                </div>
                            </div>

                            {availableSizes.length > 0 ? (
                                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                    <label className="form-label" style={{ fontWeight: 600, marginBottom: '0.75rem', display: 'block' }}>
                                        Pilih Size <span style={{ color: 'red' }}>*</span>
                                    </label>
                                    
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem', marginBottom: '0.75rem' }}>
                                        {availableSizes.map(size => (
                                            <button
                                                key={size}
                                                type="button"
                                                onClick={() => setSelectedSize(size)}
                                                style={{
                                                    padding: '0.75rem 0.5rem',
                                                    border: selectedSize === size ? '2px solid var(--primary)' : '2px solid var(--border)',
                                                    borderRadius: '10px',
                                                    cursor: 'pointer',
                                                    background: selectedSize === size ? 'var(--primary)' : 'white',
                                                    color: selectedSize === size ? 'white' : 'var(--text-main)',
                                                    fontWeight: selectedSize === size ? 700 : 500,
                                                    fontSize: '1rem',
                                                    transition: 'all 0.2s',
                                                    boxShadow: selectedSize === size ? '0 4px 12px rgba(30, 58, 95, 0.3)' : 'none'
                                                }}
                                                onMouseEnter={(e) => {
                                                    if (selectedSize !== size) {
                                                        e.target.style.borderColor = 'var(--primary)';
                                                        e.target.style.background = '#f1f5f9';
                                                    }
                                                }}
                                                onMouseLeave={(e) => {
                                                    if (selectedSize !== size) {
                                                        e.target.style.borderColor = 'var(--border)';
                                                        e.target.style.background = 'white';
                                                    }
                                                }}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                    
                                    {selectedSize && (
                                        <div style={{ 
                                            background: '#d1fae5', 
                                            border: '1px solid #a7f3d0', 
                                            borderRadius: '8px', 
                                            padding: '0.75rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem'
                                        }}>
                                            <span style={{ color: '#047857', fontWeight: 600 }}>
                                                Size {selectedSize} terpilih
                                            </span>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div style={{ 
                                    background: '#fef3c7', 
                                    border: '1px solid #fcd34d', 
                                    borderRadius: '8px', 
                                    padding: '1rem',
                                    marginBottom: '1.5rem',
                                    color: '#92400e'
                                }}>
                                    <strong>Perhatian:</strong> Produk ini tidak memiliki informasi size. Silakan hubungi admin atau pilih produk lain.
                                </div>
                            )}

                            <div className="form-group">
                                <label className="form-label">Quantity</label>
                                <input 
                                    type="number" 
                                    min="1" 
                                    value={qty} 
                                    onChange={e => setQty(Number(e.target.value))} 
                                    className="input"
                                    style={{ fontWeight: 600 }}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Metode Pembayaran</label>
                                <select value={method} onChange={e => setMethod(e.target.value)} className="select">
                                    <option value="bank_transfer">Bank Transfer</option>
                                    <option value="ewallet">E-Wallet</option>
                                </select>
                            </div>

                            <div className="card mb-3" style={{ padding: '1.5rem', background: '#f8fafc', border: '1px solid var(--border)', textAlign: 'center' }}>
                                <p style={{ margin: '0 0 1rem 0', fontWeight: 600, color: 'var(--text-main)' }}>Scan QR untuk Pembayaran</p>
                                <img 
                                    src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=PaymentScarpaIlluminarsi" 
                                    alt="QR Payment" 
                                    style={{ width: '200px', height: '200px', margin: '0 auto', display: 'block' }}
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Upload Bukti Pembayaran <span style={{ color: 'red' }}>*</span></label>
                                <input type="file" accept="image/*" onChange={handleFileChange} className="input" required />
                                {preview && (
                                    <div style={{ marginTop: '1rem' }}>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Preview:</p>
                                        <img src={preview} alt="Preview" style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: 'var(--radius)', border: '2px solid var(--border)' }} />
                                    </div>
                                )}
                            </div>

                            <div className="card mb-3" style={{ background: 'var(--primary)', color: '#fff', padding: '1.25rem' }}>
                                <div className="flex flex-between">
                                    <span style={{ fontSize: '1rem' }}>Total Pembayaran</span>
                                    <strong style={{ fontSize: '1.5rem' }}>Rp {(price * qty).toLocaleString('id-ID')}</strong>
                                </div>
                            </div>

                            <button 
                                type="submit" 
                                disabled={loading || !proof || (availableSizes.length > 0 && !selectedSize)} 
                                className="btn btn-primary btn-block" 
                                style={{ 
                                    padding: '1rem', 
                                    fontSize: '1.05rem',
                                    opacity: (loading || !proof || (availableSizes.length > 0 && !selectedSize)) ? 0.6 : 1
                                }}
                            >
                                {loading ? 'Memproses...' : 'Bayar Sekarang'}
                            </button>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
}