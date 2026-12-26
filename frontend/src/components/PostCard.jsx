import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Pencil, Trash2 } from 'lucide-react';
import api, { message } from '../services/api';
import { useAuth } from '../context/Auth';
import Avatar from './Avatar';
import Modal from './Modal';

const when = (d) => new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function PostCard({ post, onChange, onRemove }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false), [text, setText] = useState(''), [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false), [modal, setModal] = useState(null), [error, setError] = useState('');
  const liked = post.likes.some((l) => l.user === user._id);
  const mine = post.user?._id === user._id;
  const url = `/posts/${post._id}`;
  const run = async (fn) => {
    setBusy(true); setError('');
    try { await fn(); } catch (e) { setError(message(e)); }
    setBusy(false);
  };
  const act = (method, path, body) => run(async () => onChange((await api[method](url + path, body)).data));
  const toggleLike = () => {
    onChange({ ...post, likes: liked ? post.likes.filter((l) => l.user !== user._id) : [...post.likes, { user: user._id, username: user.username }] });
    run(async () => {
      try { onChange((await api.post(`${url}/like`)).data); }
      catch (e) { onChange(post); throw e; }
    });
  };
  return (
    <article className="card">
      <header className="row">
        <Avatar user={post.user} />
        <Link to={`/users/${post.user?._id}`} className="who"><b>{post.user?.fullName}</b><small>@{post.username}, {when(post.createdAt)}</small></Link>
        <span className="grow" />
        {mine && <>
          <button className="ghost" aria-label="Edit post" onClick={() => setDraft(post.text)}><Pencil size={16} /></button>
          <button className="ghost" aria-label="Delete post" disabled={busy} onClick={() => setModal({ type: 'post' })}><Trash2 size={16} /></button>
        </>}
      </header>
      {draft !== null ? <>
        <textarea value={draft} maxLength={2000} onChange={(e) => setDraft(e.target.value)} />
        <div className="row">
          <button className="primary" disabled={busy} onClick={() => run(async () => { onChange((await api.put(url, { text: draft })).data); setDraft(null); })}>Save</button>
          <button className="ghost" onClick={() => setDraft(null)}>Cancel</button>
        </div>
      </> : post.text && <p className="body">{post.text}</p>}
      {post.image && <button className="zoom" aria-label="View full image" onClick={() => setModal({ type: 'image' })}><img className="photo" src={post.image} alt={`Posted by ${post.username}`} loading="lazy" /></button>}
      <div className="row actions">
        <button className={`ghost ${liked ? 'liked' : ''}`} aria-pressed={liked} disabled={busy} onClick={toggleLike}>
          <Heart size={18} fill={liked ? 'currentColor' : 'none'} /> {liked ? 'Liked' : 'Like'}
        </button>
        <button className="ghost" onClick={() => setModal({ type: 'likes' })}>{post.likes.length} {post.likes.length === 1 ? 'like' : 'likes'}</button>
        <button className="ghost" aria-expanded={open} onClick={() => setOpen(!open)}><MessageCircle size={18} /> {post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}</button>
      </div>
      {post.likes.length > 0 && <button className="likers" onClick={() => setModal({ type: 'likes' })}>
        Liked by <b>{post.likes.slice(-2).map((l) => `@${l.username}`).join(', ')}</b>{post.likes.length > 2 && ` and ${post.likes.length - 2} more`}
      </button>}
      {error && <p className="error">{error}</p>}
      {open && <div>
        {post.comments.map((c) => (
          <div className="row comment" key={c._id}>
            <Avatar user={c.user} size={30} />
            <div className="bubble"><b>{c.username}</b> <small>{when(c.createdAt)}</small><div>{c.text}</div></div>
            {(mine || c.user?._id === user._id) && <button className="ghost" aria-label="Delete comment" disabled={busy} onClick={() => setModal({ type: 'comment', id: c._id })}><Trash2 size={14} /></button>}
          </div>
        ))}
        <form className="row" onSubmit={(e) => { e.preventDefault(); if (text.trim() && !busy) run(async () => { onChange((await api.post(`${url}/comments`, { text })).data); setText(''); }); }}>
          <input placeholder="Add a comment" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
          <button className="primary" disabled={busy || !text.trim()}>Send</button>
        </form>
      </div>}
      {modal?.type === 'likes' && <Modal title="Liked by" onClose={() => setModal(null)}>
        {post.likes.length ? post.likes.map((l) => <p key={l.user}><Link to={`/users/${l.user}`}>@{l.username}</Link></p>) : <p>No likes yet.</p>}
      </Modal>}
      {modal?.type === 'image' && <Modal title={`Photo by @${post.username}`} onClose={() => setModal(null)}><img className="photo" src={post.image} alt="" /></Modal>}
      {(modal?.type === 'post' || modal?.type === 'comment') && <Modal title={`Delete this ${modal.type}?`} onClose={() => setModal(null)}>
        <p>This can’t be undone.</p>
        <button className="primary danger" onClick={() => {
          setModal(null);
          if (modal.type === 'comment') act('delete', `/comments/${modal.id}`);
          else run(async () => { await api.delete(url); onRemove(post._id); });
        }}>Delete {modal.type}</button>
      </Modal>}
    </article>
  );
}
