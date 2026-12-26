import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { message } from '../services/api';
import { useAuth } from '../context/Auth';
import Avatar from '../components/Avatar';
import Feed from '../components/Feed';
import useFeed from '../hooks/useFeed';

function View({ id }) {
  const { user: me, setUser, logout } = useAuth();
  const feed = useFeed(id);
  const [data, setData] = useState(null), [form, setForm] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { api.get(`/users/${id}`).then((r) => setData(r.data)).catch((e) => setError(message(e))); }, [id]);
  if (!data) return <p className="empty">{error || 'Loading profile…'}</p>;
  const own = id === me._id, user = own ? me : data.user;
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      setUser((await api.put('/users/profile', new FormData(e.target))).data);
      setForm(null); setBusy(false); feed.reload();
    } catch (err) { setError(message(err)); setBusy(false); }
  };
  return <>
    <section className="card profile">
      <div className="cover" />
      <Avatar user={user} size={104} />
      <h2>{user.fullName}</h2><small>@{user.username}</small>
      <p>{user.bio || 'No bio yet.'}</p>
      {user.createdAt && <small>Joined {new Date(user.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</small>}<br />
      <b>{feed.loading || feed.hasMore ? data.totalPosts : feed.posts.length} posts</b>
      {own && !form && <div className="row"><button className="primary" onClick={() => setForm(true)}>Edit profile</button><button className="ghost" onClick={logout}>Log out</button></div>}
      {own && form && <form onSubmit={save}>
        <label>Full name<input name="fullName" defaultValue={me.fullName} required maxLength={60} /></label>
        <label>Bio<textarea name="bio" defaultValue={me.bio} maxLength={160} /></label>
        <label>Profile picture (up to 5 MB)<input name="image" type="file" accept="image/*" /></label>
        <div className="row"><button className="primary" disabled={busy}>Save changes</button><button type="button" className="ghost" onClick={() => setForm(null)}>Cancel</button></div>
      </form>}
      {error && <p className="error">{error}</p>}
    </section>
    <div className="grid"><Feed feed={feed} empty="Posts will show up here." /></div>
  </>;
}
export default function Profile() {
  const { id } = useParams();
  return <View key={id} id={id} />;
}
