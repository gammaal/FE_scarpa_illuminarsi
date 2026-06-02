import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getToken } from '../services/api';
import Navbar from '../components/Navbar';

export default function EditProduct() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [preview, setPreview] = useState(null);
    
    //  State untuk Size
    const [selectedSizes, setSelectedSizes] = useState([]);
    const sizeOptions = ['36','37','38','39','40','41','42','43','44','45'];
    
    const [form, setForm] = useState({
        name: '', price: '', stock: '', desc: '', image: null, existingImage: ''
    });

    useEffect(() => {
        loadProduct();
    }, [id]);

    const loadProduct = async () => {
        try {
            const token = getToken();
            const res = await fetch(`http://localhost:3000/products/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            const p = data.data;
            
            setForm({
                name: p.product_name || '',
                price: p.price || '',
                stock: p.stock || '',
                desc: p.description || '',
                image: null,
                existingImage: p.image || ''
            });
            
            //  Parse sizes dari database (format: "38,39,40" → array)
            if (p.sizes) {
                const sizesArr = p.sizes.split(',').filter(Boolean);
                setSelectedSizes(sizesArr);
            }
            
            if (p.image) {
                setPreview(`http://localhost:3000/uploads/${p.image}`);
            }
        } catch (err) {
            setError('Gagal memuat data produk');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    
    const handleFile = (e) => {
        const file = e.target.files[0];
        if (file) {
            setForm({ ...form, image: file });
            setPreview(URL.createObjectURL(file));
        }
    };

    //  Toggle Size
    const toggleSize = (size) => {
        setSelectedSizes(prev => 
            prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        
        // Validasi size minimal 1
        if (selectedSizes.length === 0) {
            setError('Pilih minimal 1 size sepatu');
            setSaving(false);
            return;
        }
        
        const data = new FormData();
        data.append('product_name', form.name);
        data.append('price', form.price);
        data.append('stock', form.stock);
        data.append('description', form.desc);
        data.append('sizes', selectedSizes.join(',')); //  Kirim sizes sebagai string koma
        if (form.image) data.append('image', form.image);

        try {
            const token = getToken();
            const res = await fetch(`http://localhost:3000/products/${id}`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` },
                body: data
            });
            
            if (!res.ok) throw new Error((await res.json()).message);
            
            alert(' Produk berhasil diupdate!');
            navigate('/products');
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="page"><Navbar /><main className="main container text-center">Memuat data...</main></div>;

    return (
        <div className="page">
            <Navbar />
            <main className="main">
                <div className="container" style={{ maxWidth: '600px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h1 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--primary)' }}>Edit Produk</h1>
                        <button onClick={() => navigate('/products')} className="btn btn-outline">Batal</button>
                    </div>

                    {error && (
                        <div style={{ background: '#fee2e2', color: '#991b1b', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <div className="card" style={{ padding: '2rem' }}>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Nama Produk</label>
                                <input name="name" value={form.name} onChange={handleChange} className="input" required />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="mb-3">
                                <div className="form-group">
                                    <label className="form-label">Harga (Rp)</label>
                                    <input name="price" type="number" value={form.price} onChange={handleChange} className="input" required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Stok</label>
                                    <input name="stock" type="number" value={form.stock} onChange={handleChange} className="input" required />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Deskripsi</label>
                                <textarea name="desc" value={form.desc} onChange={handleChange} className="input" rows="4" />
                            </div>

                            {/* SIZE SELECTOR */}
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
                                <label className="form-label">Gambar Produk {form.existingImage && <small>(Kosongkan jika tidak ingin mengubah)</small>}</label>
                                <input type="file" accept="image/*" onChange={handleFile} className="input" style={{ padding: '0.5rem' }} />
                                {preview && <img src={preview} alt="Preview" style={{ marginTop: '1rem', width: '120px', height: '120px', objectFit: 'cover', borderRadius: '12px', border: '1px solid #e2e8f0' }} />}
                            </div>

                            <button type="submit" className="btn btn-primary btn-block" disabled={saving} style={{ marginTop: '1rem', padding: '0.8rem' }}>
                                {saving ? 'Menyimpan...' : '💾 Update Produk'}
                            </button>
                        </form>
                    </div>
                </div>
            </main>
        </div>
    );
}