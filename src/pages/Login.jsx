import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { postAPI, setAuth } from '../services/api';
import '../index.css'; // Pastikan CSS global ter-import

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await postAPI('/auth/login', { email, password });
            const { token, user } = res.data;
            setAuth(token, user);
            navigate('/home');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-wrapper">
            <div className="auth-card">
                {/* Logo & Header */}
                <div className="auth-header">
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>👟</div>
                    <h1 style={{ margin: '0 0 0.5rem 0', fontSize: '1.75rem', fontWeight: 700, color: 'var(--primary)' }}>
                        Scarpa Illuminarsi
                    </h1>
                    <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.95rem' }}>
                        Masuk ke akun Anda
                    </p>
                </div>

                {/* Error Alert */}
                {error && (
                    <div style={{ 
                        background: '#fee2e2', 
                        color: '#991b1b', 
                        padding: '0.75rem', 
                        borderRadius: '8px', 
                        marginBottom: '1.5rem',
                        fontSize: '0.9rem',
                        border: '1px solid #fecaca'
                    }}>
                        ⚠️ {error}
                    </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="input"
                            placeholder="nama@email.com"
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="input"
                            placeholder="••••••••"
                            required
                            disabled={loading}
                        />
                    </div>

                    <button 
                        type="submit" 
                        className="btn btn-primary btn-block" 
                        disabled={loading}
                        style={{ marginTop: '0.5rem' }}
                    >
                        {loading ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span className="spinner" style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></span>
                                Memproses...
                            </span>
                        ) : (
                            'Masuk'
                        )}
                    </button>
                </form>

                {/* Footer */}
                <p style={{ 
                    textAlign: 'center', 
                    marginTop: '1.5rem', 
                    color: 'var(--muted)',
                    fontSize: '0.9rem'
                }}>
                    Belum punya akun?{' '}
                    <Link to="/register" style={{ 
                        color: 'var(--primary)', 
                        fontWeight: 600,
                        textDecoration: 'none'
                    }}>
                        Daftar
                    </Link>
                </p>
            </div>

            {/* Inline CSS untuk animasi spinner */}
            <style>{`
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}