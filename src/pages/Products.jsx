import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchProducts, getUser, getToken } from '../services/api';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';

export default function Products() {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [filterSize, setFilterSize] = useState('');
    const sizeOptions = ['36','37','38','39','40','41','42','43','44','45'];
    
    const user = getUser();
    const isAdmin = user?.role === 'admin';

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            const res = await fetchProducts();
            setProducts(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            const token = getToken();
            const res = await fetch(`http://localhost:3000/products/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (!res.ok) throw new Error('Gagal menghapus produk');
            
            alert('Produk berhasil dihapus');
            loadProducts();
        } catch (err) {
            alert(err.message);
        }
    };

    // Filter produk berdasarkan size
    const filteredProducts = filterSize 
        ? products.filter(p => p.sizes?.split(',').includes(filterSize))
        : products;

    return (
        <div className="page">
            <Navbar />
            <main className="main">
                <div className="container">
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                            <h1>{isAdmin ? 'Kelola Produk' : 'Katalog Sepatu'}</h1>
                            <p>{isAdmin ? 'Atur inventaris dan stok barang' : 'Temukan koleksi sepatu premium'}</p>
                        </div>
                        {isAdmin && (
                            <button onClick={() => navigate('/products/new')} className="btn btn-primary">
                                + Tambah Produk
                            </button>
                        )}
                    </div>

                    {/* Size Filter Chips (Hanya untuk User, Admin lihat semua) */}
                    {!isAdmin && (
                        <div style={{ marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginRight: '0.5rem' }}>Filter Size:</span>
                            <button 
                                onClick={() => setFilterSize('')}
                                className={`btn ${!filterSize ? 'btn-primary' : 'btn-outline'}`}
                                style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                            >
                                Semua
                            </button>
                            {sizeOptions.map(size => (
                                <button
                                    key={size}
                                    onClick={() => setFilterSize(filterSize === size ? '' : size)}
                                    className={`btn ${filterSize === size ? 'btn-primary' : 'btn-outline'}`}
                                    style={{ 
                                        padding: '0.4rem 0.8rem', 
                                        fontSize: '0.85rem',
                                        minWidth: '40px'
                                    }}
                                >
                                    {size}
                                </button>
                            ))}
                            {filterSize && (
                                <button 
                                    onClick={() => setFilterSize('')}
                                    style={{ 
                                        background: 'none', 
                                        border: 'none', 
                                        color: '#ef4444', 
                                        cursor: 'pointer',
                                        fontSize: '1.2rem',
                                        marginLeft: '0.5rem'
                                    }}
                                >
                                    ✕
                                </button>
                            )}
                        </div>
                    )}

                    {/* Result Info */}
                    {!loading && !isAdmin && (
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            {filterSize 
                                ? `Menampilkan ${filteredProducts.length} produk untuk size ${filterSize}` 
                                : `Total ${products.length} produk tersedia`
                            }
                        </p>
                    )}

                    {/* Product Grid */}
                    {loading ? (
                        <p className="text-center">Memuat produk...</p>
                    ) : filteredProducts.length > 0 ? (
                        <div className="grid grid-products">
                            {filteredProducts.map(p => (
                                <ProductCard 
                                    key={p.id || p.id_product} 
                                    product={p} 
                                    isAdmin={isAdmin}
                                    onDelete={handleDelete}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="card empty-state">
                            <div className="empty-icon">🔍</div>
                            <h3>Tidak Ada Produk</h3>
                            <p>{filterSize ? `Tidak ada sepatu size ${filterSize} yang tersedia.` : 'Produk akan segera hadir.'}</p>
                            {filterSize && (
                                <button onClick={() => setFilterSize('')} className="btn btn-outline" style={{ marginTop: '1rem' }}>
                                    Hapus Filter
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}