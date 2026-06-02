import { useEffect } from 'react'; 
import { useNavigate } from 'react-router-dom';
import { logout, getUser } from '../services/api';
import Navbar from '../components/Navbar';

export default function Home() {
    const navigate = useNavigate();
    const user = getUser();

    // Pindahkan logika redirect ke dalam useEffect
    useEffect(() => {
        if (!user) {
            navigate('/login', { replace: true });
        }
    }, [user, navigate]);

    // Tampilkan null sementara saat menunggu redirect
    if (!user) return null;

    const menuItems = [
        {
            title: 'Katalog Produk',
            desc: 'Jelajahi koleksi sepatu premium terbaru dari brand ternama',
            icon: '🛍️',
            color: '#3b82f6',
            bg: '#dbeafe',
            action: 'Lihat Katalog',
            onClick: () => navigate('/products'),
            btnColor: 'btn-primary'
        },
        {
            title: 'Pesanan Saya',
            desc: 'Pantau status pembelian dan riwayat transaksi Anda',
            icon: '📦',
            color: '#8b5cf6',
            bg: '#ddd6fe',
            action: 'Lihat Pesanan',
            onClick: () => navigate('/my-orders'),
            btnColor: 'btn-outline'
        },
        {
            title: 'Status Akun',
            desc: 'Akun Anda aktif dan terverifikasi',
            icon: '✅',
            color: '#10b981',
            bg: '#d1fae5',
            action: 'Online',
            isBadge: true
        }
    ];

    // Tambahkan menu Dashboard jika admin
    if (user.role === 'admin') {
        menuItems.splice(1, 0, {
            title: 'Dashboard Admin',
            desc: 'Kelola transaksi, verifikasi pesanan, dan lihat laporan',
            icon: '📊',
            color: '#ef4444',
            bg: '#fee2e2',
            action: 'Buka Dashboard',
            onClick: () => navigate('/dashboard'),
            btnColor: 'btn-primary'
        });
    }

    return (
        <div className="page">
            <Navbar />
            <main className="main" style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)' }}>
                <div className="container">
                    {/* Welcome Section */}
                    <div style={{
                        background: 'linear-gradient(135deg, #1e3a5f 0%, #2a4a6f 100%)',
                        borderRadius: '20px',
                        padding: '2.5rem',
                        marginBottom: '2rem',
                        boxShadow: '0 8px 24px rgba(30, 58, 95, 0.2)',
                        color: 'white',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        <div style={{ position: 'absolute', top: '-50%', right: '-10%', fontSize: '20rem', opacity: 0.05 }}>👋</div>
                        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h1 style={{ margin: '0 0 0.75rem 0', fontSize: '2rem', fontWeight: 700 }}>
                                    Selamat Datang, {user.name}! 👋
                                </h1>
                                <p style={{ margin: 0, opacity: 0.9, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span>Anda login sebagai</span>
                                    <span className={`badge ${user.role === 'admin' ? 'badge-red' : 'badge-blue'}`}
                                        style={{
                                            padding: '0.3rem 0.75rem',
                                            fontSize: '0.85rem',
                                            fontWeight: 600,
                                            textTransform: 'capitalize'
                                        }}>
                                        {user.role}
                                    </span>
                                </p>
                            </div>
                            <button
                                onClick={() => { logout(); navigate('/login'); }}
                                className="btn btn-outline"
                                style={{
                                    borderColor: 'rgba(255,255,255,0.4)',
                                    color: 'white',
                                    background: 'rgba(255,255,255,0.1)'
                                }}
                            >
                                Logout
                            </button>
                        </div>
                    </div>

                    {/* Quick Actions Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                        gap: '1.5rem',
                        marginBottom: '2rem'
                    }}>
                        {menuItems.map((item, index) => (
                            <div
                                key={index}
                                className="card"
                                style={{
                                    padding: '1.75rem',
                                    border: 'none',
                                    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                                    transition: 'all 0.3s ease',
                                    cursor: item.onClick ? 'pointer' : 'default'
                                }}
                                onClick={item.onClick}
                                onMouseEnter={(e) => {
                                    if (item.onClick) {
                                        e.currentTarget.style.transform = 'translateY(-4px)';
                                        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (item.onClick) {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)';
                                    }
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                                    <div style={{
                                        width: '56px',
                                        height: '56px',
                                        background: item.bg,
                                        borderRadius: '14px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '1.75rem',
                                        flexShrink: 0
                                    }}>
                                        {item.icon}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.2rem', fontWeight: 600, color: '#0f172a' }}>
                                            {item.title}
                                        </h3>
                                        <p style={{ margin: '0 0 1rem 0', color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6 }}>
                                            {item.desc}
                                        </p>
                                        {item.isBadge ? (
                                            <span className="badge badge-green" style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem' }}>
                                                {item.action}
                                            </span>
                                        ) : (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); item.onClick(); }}
                                                className={`btn ${item.btnColor}`}
                                                style={{ padding: '0.6rem 1.25rem', fontSize: '0.9rem' }}
                                            >
                                                {item.action}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}