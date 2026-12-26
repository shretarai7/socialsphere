import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import api, { message } from '../services/api';
import { useAuth } from '../context/Auth';

export default function AuthPage({ signup }) {
  const { signIn } = useAuth();
  const [f, setF] = useState({ fullName: '', username: '', email: '', password: '', confirm: '' });
  const [show, setShow] = useState(false), [keep, setKeep] = useState(true), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const strength = [f.password.length >= 8, /[a-z]/.test(f.password) && /[A-Z]/.test(f.password), /\d/.test(f.password), /[^A-Za-z0-9]/.test(f.password)].filter(Boolean).length;
  const field = (name, label, type = 'text', extra) => (
    <label>{label}<input required type={type} value={f[name]} onChange={(e) => setF({ ...f, [name]: e.target.value })} {...extra} /></label>
  );
  const submit = async (e) => {
    e.preventDefault();
    if (signup && f.password !== f.confirm) return setError('Passwords do not match');
    setBusy(true); setError('');
    try { signIn((await api.post(`/auth/${signup ? 'register' : 'login'}`, f)).data, keep); }
    catch (err) { setError(message(err)); setBusy(false); }
  };
  return (
    <div className="auth">
      <div className="hero"><h1>SocialSphere</h1><p>Post what you're up to and see what everyone else is sharing.</p><ul><li>Share text and photos</li><li>Like and comment</li><li>Find people and topics</li></ul></div>
      <form onSubmit={submit}>
        <h2>{signup ? 'Create your account' : 'Log in'}</h2>
        {signup && field('fullName', 'Full name', 'text', { maxLength: 60 })}
        {signup && field('username', 'Username', 'text', { pattern: '[A-Za-z0-9_]{3,20}', title: '3-20 letters, numbers or _' })}
        {field('email', 'Email', 'email')}
        {field('password', 'Password', show ? 'text' : 'password', signup ? { minLength: 8, maxLength: 72 } : {})}
        <button type="button" className="ghost" onClick={() => setShow(!show)}>{show ? <EyeOff size={16} /> : <Eye size={16} />} {show ? 'Hide' : 'Show'} password</button>
        {signup && <><meter min="0" max="4" low="2" high="3" optimum="4" value={strength} /><small>Strength: {['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][strength]}</small></>}
        {signup && field('confirm', 'Confirm password', show ? 'text' : 'password')}
        <label className="row"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /> Keep me logged in</label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Sign up' : 'Log in'}</button>
        <p>{signup ? <Link to="/login">I already have an account</Link> : <Link to="/signup">Create an account</Link>}</p>
      </form>
    </div>
  );
}
