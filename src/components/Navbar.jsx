import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getUser, logout } from '../services/api';

export default function Navbar() {
    const user = getUser();
    const navigate = useNavigate();
    const location = useLocation();
    if (!user) return null;

    const menu = user.role === 'admin'
        ? [{ p: '/products', l: 'Produk' }, { p: '/dashboard', l: 'Dashboard' }, { p: '/reports', l: 'Laporan' }]
        : [{ p: '/products', l: 'Katalog' }, { p: '/my-orders', l: 'Pesanan' }];

    return (
        <nav className="navbar">
            <div className="container nav-inner">
                <Link to="/" className="nav-logo">👟 Scarpa Illuminarsi</Link>
                
                <div className="nav-menu">
                    {menu.map(i => (
                        <Link key={i.p} to={i.p} className={`nav-link ${location.pathname === i.p ? 'active' : ''}`}>
                            {i.l}
                        </Link>
                    ))}
                </div>

                <div className="nav-user">
                    <span className={`role-badge ${user.role === 'admin' ? 'role-admin' : 'role-user'}`}>{user.role}</span>
                    <button onClick={() => { logout(); navigate('/login'); }} className="btn-logout">Logout</button>
                </div>
            </div>
        </nav>
    );
}