import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import People from '../components/People';
import Feed from '../components/Feed';
import useFeed from '../hooks/useFeed';
function Results({ q }) {
  const feed = useFeed(undefined, q);
  return <Feed feed={feed} empty={q ? 'No posts match that search.' : 'No posts yet.'} />;
}
export default function Explore() {
  const [params] = useSearchParams();
  const start = params.get('q') || '';
  const [text, setText] = useState(start), [q, setQ] = useState(start);
  useEffect(() => { setText(start); setQ(start); }, [start]);
  useEffect(() => { const t = setTimeout(() => setQ(text.trim()), 350); return () => clearTimeout(t); }, [text]);
  return <div className="explore">
    <h1>Explore</h1>
    <input type="search" aria-label="Search" placeholder="Search people and posts" maxLength={50} value={text} onChange={(e) => setText(e.target.value)} />
    <section className="card" style={{ marginTop: 16 }}>
      <h3>{q ? 'People' : 'Suggested people'}</h3>
      <People path={q ? '/users/search' : '/users/suggested'} q={q || undefined} empty="No one found." />
    </section>
    <h3>{q ? 'Matching posts' : 'Discover posts'}</h3>
    <div className="grid"><Results q={q} /></div>
  </div>;
}
