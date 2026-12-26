import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { message } from '../services/api';
export default function Trending() {
  const [list, setList] = useState(null), [error, setError] = useState('');
  useEffect(() => { api.get('/posts/trending').then((r) => setList(r.data)).catch((e) => setError(message(e))); }, []);
  return (
    <section className="card">
      <h3>Trending topics</h3>
      {error ? <p className="error">{error}</p> : !list ? <small>Loading…</small> : !list.length ? <small>Add a #hashtag to a post to start a topic.</small>
        : list.map((t) => <Link className="trend" key={t.tag} to={`/explore?q=${encodeURIComponent(t.tag)}`}><b>{t.tag}</b><small>{t.posts} {t.posts === 1 ? 'post' : 'posts'}</small></Link>)}
    </section>
  );
}
