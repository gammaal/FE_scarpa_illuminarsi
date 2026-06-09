import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAPI, getUser, logout } from '../services/api';
import Navbar from '../components/Navbar';

export default function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const user = getUser();

    useEffect(() => { loadOrders(); }, []);

    const loadOrders = async () => {
        try {
            // Asumsi endpoint /transactions/my-orders sudah dibuat di backend
            const res = await getAPI('/transactions/my-orders', localStorage.getItem('token'));
            console.log('Orders data:', JSON.stringify(res.data?.[0], null, 2)); // Debug: lihat struktur data
            setOrders(res.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const getStatusBadge = (status) => {
        if (status === 'pending') return { text: 'Menunggu', class: 'stock-low' };
        if (status === 'verified') return { text: 'Berhasil', class: 'stock-ok' };
        return { text: 'Ditolak', class: 'stock-out' };
    };

    return (
        <div className="page">
            <Navbar />
            <main className="main">
                <div className="container">
                    <div className="flex flex-between mb-3">
                        <h1>Pesanan Saya</h1>
                        <button onClick={() => navigate('/products')} className="btn btn-primary">+ Buat Pesanan Baru</button>
                    </div>

                    {loading ? (
                        <div className="text-center">Memuat pesanan...</div>
                    ) : orders.length > 0 ? (
                        <div className="grid grid-products">
                            {orders.map(order => {
                                const status = getStatusBadge(order.status);
                                const buildProofUrl = (proof) => {
                                    if (!proof) return null;
                                    if (proof.startsWith('http')) return proof;
                                    if (proof.startsWith('uploads/')) return `http://localhost:3000/${proof}`;
                                    return `http://localhost:3000/uploads/${proof}`;
                                };
                                const proofUrl = order.payment?.payment_proof 
                                    ? buildProofUrl(order.payment.payment_proof) 
                                    : null;
                                
                                return (
                                    <div key={order.id_transaction} className="card">
                                        <div className="card" style={{ padding: '1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                                            <span style={{ fontWeight: '600' }}>Order #{order.id_transaction}</span>
                                            <span className={`badge ${status.class}`}>{status.text}</span>
                                        </div>
                                        <div className="product-body">
                                            <h3 className="product-name">{order.product?.product_name}</h3>
                                            <p className="product-price">Rp {order.total_price?.toLocaleString('id-ID')}</p>
                                            <p className="product-stock">Qty: {order.quantity}</p>
                                            
                                            {proofUrl && (
                                                <div style={{ marginTop: '0.5rem' }}>
                                                    <small>Bukti Bayar:</small>
                                                    <img src={proofUrl} alt="Bukti" style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px', marginTop: '4px' }} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="product-footer">
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                {new Date(order.createdAt).toLocaleDateString('id-ID')}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="card empty-state">
                            <div className="empty-icon">📦</div>
                            <h3>Belum Ada Pesanan</h3>
                            <p>Anda belum melakukan transaksi apapun.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}