import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { message } from '../services/api';
import Avatar from './Avatar';
export default function People({ path, q, empty }) {
  const [list, setList] = useState(null), [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    setList(null); setError('');
    api.get(path, { params: { q } }).then((r) => live && setList(r.data)).catch((e) => live && setError(message(e)));
    return () => { live = false; };
  }, [path, q]);
  if (error) return <p className="error">{error}</p>;
  if (!list) return <p className="empty">Loading people…</p>;
  if (!list.length) return <p className="empty">{empty}</p>;
  return <div className="people">{list.map((u) => (
    <Link className="person" key={u._id} to={`/users/${u._id}`}><Avatar user={u} /><span><b>{u.fullName}</b><small>@{u.username}</small></span></Link>
  ))}</div>;
}
