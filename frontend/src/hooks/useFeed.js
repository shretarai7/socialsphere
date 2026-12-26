import { useCallback, useEffect, useRef, useState } from 'react';
import api, { message } from '../services/api';
export default function useFeed(userId, q, sort) {
  const seq = useRef(0);
  const [posts, setPosts] = useState([]), [hasMore, setMore] = useState(false);
  const [loading, setLoading] = useState(true), [error, setError] = useState('');
  const load = useCallback(async (before, skip) => {
    const id = ++seq.current;
    setLoading(true); setError('');
    if (!before) setPosts([]);
    try {
      const { data } = await api.get('/posts', { params: sort ? { sort, skip } : { before, user: userId, q } });
      if (id !== seq.current) return;
      setPosts((old) => before ? [...old, ...data.posts] : data.posts);
      setMore(data.hasMore);
    } catch (e) { if (id !== seq.current) return; setError(message(e)); }
    setLoading(false);
  }, [userId, q, sort]);
  useEffect(() => { load(); }, [load]);
  return {
    posts, hasMore, loading, error,
    more: () => load(posts.at(-1)?._id, posts.length), retry: () => load(posts.at(-1)?._id, posts.length), reload: () => load(),
    add: (n) => setPosts((o) => [n, ...o]),
    change: (n) => setPosts((o) => o.map((x) => x._id === n._id ? n : x)),
    remove: (id) => setPosts((o) => o.filter((x) => x._id !== id)),
  };
}
