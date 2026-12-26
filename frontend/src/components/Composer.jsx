import { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import Avatar from './Avatar';
import { useAuth } from '../context/Auth';
import api, { message } from '../services/api';

export default function Composer({ onCreate }) {
  const { user } = useAuth();
  const [text, setText] = useState(''), [file, setFile] = useState(null), [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const input = useRef();
  useEffect(() => {
    if (!file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const drop = () => { setFile(null); input.current.value = ''; };
  const reset = () => { setText(''); setError(''); drop(); };
  const pick = (e) => {
    const f = e.target.files[0];
    if (f && f.size > 5 * 1024 * 1024) return setError('Choose an image under 5 MB');
    setError(''); setFile(f || null);
  };
  const submit = async () => {
    const body = new FormData();
    body.append('text', text);
    if (file) body.append('image', file);
    setBusy(true);
    try { onCreate((await api.post('/posts', body)).data); reset(); }
    catch (e) { setError(message(e)); }
    setBusy(false);
  };
  return (
    <section className="card composer" id="compose">
      <div className="write"><Avatar user={user} /><textarea placeholder="What's on your mind? Use #hashtags to join a topic." maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} /></div>
      {preview && file && <div className="preview"><img src={preview} alt="Selected" /><small>{file.name}, {(file.size / 1024 / 1024).toFixed(1)} MB</small><button aria-label="Remove image" onClick={drop}><X size={16} /></button></div>}
      {error && <p className="error">{error}</p>}
      <div className="row">
        <button className="ghost" onClick={() => input.current.click()}><ImagePlus size={18} /> Photo</button>
        <input hidden type="file" accept="image/jpeg,image/png,image/webp,image/gif" ref={input} onChange={pick} />
        <span className="grow" />
        {(text || file) && <button className="ghost" onClick={reset}>Cancel</button>}
        <button className="primary" disabled={busy || (!text.trim() && !file)} onClick={submit}>{busy ? 'Posting…' : 'Post'}</button>
      </div>
    </section>
  );
}
