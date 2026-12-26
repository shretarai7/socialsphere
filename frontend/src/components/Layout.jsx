import { Link, NavLink, Outlet } from 'react-router-dom';
import { Compass, Home, User, SquarePen, LogOut } from 'lucide-react';
import { useAuth } from '../context/Auth';
import Avatar from './Avatar';
import People from './People';
import Trending from './Trending';
export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="shell">
      <nav>
        <strong className="logo"><i />SocialSphere</strong>
        <NavLink to="/" end><Home size={20} /> Home</NavLink>
        <NavLink to="/explore"><Compass size={20} /> Explore</NavLink>
        <NavLink to={`/users/${user._id}`}><User size={20} /> Profile</NavLink>
        <Link to="/" state={{ compose: Date.now() }}><SquarePen size={20} /> Create</Link>
        <button className="ghost" onClick={logout}><LogOut size={20} /> Log out</button>
      </nav>
      <main><Outlet /></main>
      <aside>
        <section className="card mini">
        <div className="cover" />
        <Avatar user={user} size={64} /><h3>{user.fullName}</h3><small>@{user.username}</small>
        <p>{user.bio || 'Add a bio from your profile.'}</p>
        </section>
        <Trending />
        <section className="card"><h3>People to meet</h3><People path="/users/suggested" empty="You’re the first one here." /></section>
      </aside>
    </div>
  );
}
