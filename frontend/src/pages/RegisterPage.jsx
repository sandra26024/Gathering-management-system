import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/services';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authApi.register(form);
      login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message ?? err.message ?? 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">🇷🇼</div>
          <div className="login-title">Create Account</div>
          <div className="login-sub">Join GMS Rwanda</div>
        </div>

        <form onSubmit={handleSubmit}>
          {[
            { name: 'name',     label: 'Full Name',     type: 'text',     placeholder: 'Jean Pierre Habimana' },
            { name: 'email',    label: 'Email Address', type: 'email',    placeholder: 'you@example.com' },
            { name: 'phone',    label: 'Phone Number',  type: 'tel',      placeholder: '+250 7XX XXX XXX' },
            { name: 'password', label: 'Password',      type: 'password', placeholder: '••••••••' },
          ].map((f) => (
            <div className="form-group" key={f.name}>
              <label className="form-label">{f.label}</label>
              <input
                className="form-input"
                type={f.type}
                name={f.name}
                placeholder={f.placeholder}
                value={form[f.name]}
                onChange={handleChange}
                required={f.name !== 'phone'}
              />
            </div>
          ))}

          {error && <div className="error-msg">{error}</div>}

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: 20 }}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <div className="divider" />
        <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--gray-400)' }}>
          Already have an account?{' '}
          <span
            style={{ color: 'var(--green)', fontWeight: 600, cursor: 'pointer' }}
            onClick={() => navigate('/login')}
          >
            Sign In
          </span>
        </p>
      </div>
    </div>
  );
}
