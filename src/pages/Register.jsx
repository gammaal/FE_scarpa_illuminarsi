import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { postAPI, setAuth } from '../services/api';

export default function Register() {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        if (formData.password !== formData.confirmPassword) {
            return setError('Password tidak cocok');
        }

        setLoading(true);
        try {
            //  Tidak mengirim 'role', backend yang akan mengatur ke 'user'
            const res = await postAPI('/auth/register', {
                name: formData.name,
                email: formData.email,
                password: formData.password
            });
            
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
            <div className="card auth-card">
                <div className="auth-header">
                    <span className="auth-logo">👟</span>
                    <h1>Buat Akun Baru</h1>
                    <p>Daftar untuk mulai berbelanja</p>
                </div>
                
                {error && <div className="alert alert-error">{error}</div>}
                
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Nama Lengkap</label>
                        <input type="text" name="name" value={formData.name} onChange={handleChange} className="input" placeholder="John Doe" required />
                    </div>
                    
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input type="email" name="email" value={formData.email} onChange={handleChange} className="input" placeholder="nama@email.com" required />
                    </div>
                    
                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <input type="password" name="password" value={formData.password} onChange={handleChange} className="input" placeholder="Minimal 6 karakter" required minLength="6" />
                    </div>
                    
                    <div className="form-group">
                        <label className="form-label">Konfirmasi Password</label>
                        <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} className="input" placeholder="Ulangi password" required />
                    </div>
                    
                    <button type="submit" disabled={loading} className="btn btn-primary btn-block">
                        {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
                    </button>
                </form>
                
                <p className="auth-footer">
                    Sudah punya akun? <Link to="/login">Login di sini</Link>
                </p>
            </div>
        </div>
    );
}