import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getToken } from '../services/api';
import Navbar from '../components/Navbar';

export default function AddProduct() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [preview, setPreview] = useState(null);
    
    // ✅ State untuk Size
    const [selectedSizes, setSelectedSizes] = useState([]);
    const sizeOptions = ['36','37','38','39','40','41','42','43','44','45'];

    // State Form Sederhana
    const [form, setForm] = useState({
        name: '', price: '', stock: '', desc: '', image: null, id_category: '1'
    });

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    
    const handleFile = (e) => {
        const file = e.target.files[0];
        if (file) {
            setForm({ ...form, image: file });
            setPreview(URL.createObjectURL(file));
        }
    };

    // ✅ Toggle Size
    const toggleSize = (size) => {
        setSelectedSizes(prev => 
            prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        
        // Validasi size minimal 1
        if (selectedSizes.length === 0) {
            setError('Pilih minimal 1 size sepatu');
            setLoading(false);
            return;
        }
        
        const data = new FormData();
        data.append('product_name', form.name);
        data.append('price', form.price);
        data.append('stock', form.stock);
        data.append('description', form.desc);
        data.append('sizes', selectedSizes.join(','));
        data.append('id_category', form.id_category);
        if (form.image) data.append('image', form.image);

        try {
            const res = await fetch('http://localhost:3000/products', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${getToken()}` },
                body: data
            });
            if (!res.ok) throw new Error((await res.json()).message);
            alert('✅ Produk berhasil ditambahkan!');
            navigate('/products');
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
                    
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--primary)' }}>Tambah Produk</h1>
                        <button onClick={() => navigate('/products')} className="btn btn-outline">Batal</button>
                    </div>

                    {/* Error Alert */}
                    {error && (
                        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid #fecaca' }}>
                            ⚠️ {error}
                        </div>
                    )}

                    {/* Form Card */}
                    <div className="card" style={{ padding: '2rem' }}>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Nama Produk</label>
                                <input name="name" value={form.name} onChange={handleChange} className="input" required placeholder="Contoh: Sepatu Nike Air Max" />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="mb-3">
                                <div className="form-group">
                                    <label className="form-label">Harga (Rp)</label>
                                    <input name="price" type="number" value={form.price} onChange={handleChange} className="input" required placeholder="1500000" />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Stok</label>
                                    <input name="stock" type="number" value={form.stock} onChange={handleChange} className="input" required placeholder="10" />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Deskripsi</label>
                                <textarea name="desc" value={form.desc} onChange={handleChange} className="input" rows="4" placeholder="Deskripsi singkat produk..." />
                            </div>

                            {/* ✅ SIZE SELECTOR */}
                            <div className="form-group">
                                <label className="form-label">Size Tersedia</label>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                                    {sizeOptions.map(size => (
                                        <label key={size} style={{
                                            padding: '0.5rem 1rem',
                                            border: selectedSizes.includes(size) ? '2px solid var(--primary)' : '1px solid var(--border)',
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            background: selectedSizes.includes(size) ? '#f1f5f9' : 'white',
                                            fontWeight: selectedSizes.includes(size) ? 600 : 400,
                                            fontSize: '0.9rem',
                                            transition: 'all 0.2s'
                                        }}>
                                            <input 
                                                type="checkbox" 
                                                value={size} 
                                                checked={selectedSizes.includes(size)}
                                                onChange={() => toggleSize(size)}
                                                style={{ display: 'none' }}
                                            />
                                            {size}
                                        </label>
                                    ))}
                                </div>
                                {selectedSizes.length === 0 && (
                                    <small style={{ color: '#ef4444', display: 'block', marginTop: '0.5rem' }}>
                                        ⚠️ Pilih minimal 1 size
                                    </small>
                                )}
                                {selectedSizes.length > 0 && (
                                    <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '0.5rem' }}>
                                        Terpilih: <strong>{selectedSizes.join(', ')}</strong>
                                    </small>
                                )}
                            </div>

                            <div className="form-group">
                                <label className="form-label">Gambar Produk</label>
                                <input type="file" accept="image/*" onChange={handleFile} className="input" required style={{ padding: '0.5rem' }} />
                                {preview && <img src={preview} alt="Preview" style={{ marginTop: '1rem', width: '120px', height: '120px', objectFit: 'cover', borderRadius: '12px', border: '1px solid #e2e8f0' }} />}
                            </div>

                            <button type="submit" className="btn btn-primary btn-block" disabled={loading} style={{ marginTop: '1rem', padding: '0.8rem' }}>
                                {loading ? 'Menyimpan...' : '💾 Simpan Produk'}
                            </button>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
}