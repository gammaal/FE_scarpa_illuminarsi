import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product, isAdmin, onDelete }) {
    const navigate = useNavigate();
    const stock = product.stock || 0;
    const [showFullDesc, setShowFullDesc] = useState(false);

    const handleDelete = () => {
        if (window.confirm(`Hapus produk "${product.product_name}"?`)) {
            onDelete(product.id || product.id_product);
        }
    };

    const buildImageUrl = (image) => {
        if (!image) return 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80';
        if (image.startsWith('http')) return image; // already full URL
        if (image.startsWith('uploads/')) return `http://localhost:3000/${image}`;
        return `http://localhost:3000/uploads/${image}`;
    };
    const img = buildImageUrl(product.image);

    const stockInfo = stock === 0 ? { t: 'Habis', c: 'stock-out' }
        : stock <= 5 ? { t: `Sisa ${stock}`, c: 'stock-low' }
            : { t: 'Tersedia', c: 'stock-ok' };

    const sizes = product.sizes?.split(',').filter(Boolean) || [];
    const desc = product.description || '';
    const isLong = desc.length > 150;
    const displayDesc = showFullDesc || !isLong ? desc : desc.substring(0, 150) + '...';

    return (
        <div className="card product-card">
            <div className="product-img-wrap">
                <img src={img} alt={product.product_name} loading="lazy" />
                <span className={`stock-badge ${stockInfo.c}`}>{stockInfo.t}</span>
            </div>
            <div className="product-body">
                <h3 className="product-name">{product.product_name}</h3>
                <p className="product-price">Rp {product.price?.toLocaleString('id-ID')}</p>

                {/* Sizes */}
                {sizes.length > 0 && (
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', margin: '0.5rem 0' }}>
                        {sizes.map(size => (
                            <span key={size} style={{
                                fontSize: '0.75rem',
                                padding: '2px 8px',
                                background: '#f1f5f9',
                                borderRadius: '6px',
                                color: '#475569',
                                fontWeight: 500
                            }}>
                                {size}
                            </span>
                        ))}
                    </div>
                )}

                {/* Expandable description */}
                {desc && (
                    <div style={{ margin: '0.75rem 0' }}>
                        <p style={{
                            fontSize: '0.85rem',
                            color: '#64748b',
                            lineHeight: 1.6,
                            margin: 0
                        }}>
                            {displayDesc}
                        </p>
                        {isLong && (
                            <button
                                onClick={() => setShowFullDesc(!showFullDesc)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'var(--primary)',
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    padding: 0,
                                    marginTop: '0.4rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.25rem'
                                }}
                            >
                                {showFullDesc ? 'Sembunyikan' : 'Selengkapnya'}
                                <span style={{
                                    transition: 'transform 0.2s',
                                    transform: showFullDesc ? 'rotate(180deg)' : 'rotate(0deg)',
                                    display: 'inline-block'
                                }}>
                                    {showFullDesc ? '↑' : '→'}
                                </span>
                            </button>
                        )}
                    </div>
                )}

                <p className="product-stock" style={{ marginTop: 'auto' }}>Stok: {stock} unit</p>

                <div className="product-footer">
                    {isAdmin ? (
                        <>
                            <button
                                onClick={() => navigate(`/products/edit/${product.id || product.id_product}`)}
                                className="btn btn-outline"
                                style={{ flex: 1, marginRight: '0.5rem' }}
                            >
                                Edit
                            </button>
                            <button
                                onClick={handleDelete}
                                className="btn"
                                style={{ flex: 1, background: '#fee2e2', color: '#991b1b' }}
                            >
                                Hapus
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => navigate(`/transaction?product_id=${product.id || product.id_product}&price=${product.price}&sizes=${sizes.join(',')}`)}
                            className="btn btn-primary btn-block"
                            disabled={stock === 0}
                        >
                            {stock > 0 ? 'Beli Sekarang' : 'Stok Habis'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}