import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Composer from '../components/Composer';
import Feed from '../components/Feed';
import useFeed from '../hooks/useFeed';
export default function Home() {
  const [sort, setSort] = useState('');
  const feed = useFeed(undefined, undefined, sort);
  const { state } = useLocation();
  useEffect(() => { if (state?.compose) document.querySelector('#compose textarea').focus(); }, [state]);
  return <><Composer onCreate={feed.add} />
    <div className="tabs">
      {[['', 'All Posts'], ['liked', 'Most Liked'], ['commented', 'Most Commented']].map(([value, label]) => (
        <button key={label} aria-pressed={sort === value} onClick={() => setSort(value)}>{label}</button>
      ))}
    </div><Feed feed={feed} /></>;
}
