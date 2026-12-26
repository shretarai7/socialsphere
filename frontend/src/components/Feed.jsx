import PostCard from './PostCard';
export default function Feed({ feed, empty = 'No posts yet. Share the first one from Home.' }) {
  return <>
    {feed.posts.map((p) => <PostCard key={p._id} post={p} onChange={feed.change} onRemove={feed.remove} />)}
    {feed.loading && [1, 2].map((i) => <div key={i} className="card skeleton" />)}
    {feed.error && <p className="error">{feed.error} <button onClick={feed.retry}>Retry</button></p>}
    {!feed.loading && !feed.error && !feed.posts.length && <div className="card empty"><span>✦</span><h3>Nothing here yet</h3><p>{empty}</p></div>}
    {!feed.loading && feed.hasMore && <button className="ghost" onClick={feed.more}>Load more</button>}
  </>;
}
