import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/Auth';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Profile from './pages/Profile';
export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      {user ? (
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/users/:id" element={<Profile />} />
        </Route>
      ) : <>
        <Route path="/login" element={<AuthPage key="in" />} />
        <Route path="/signup" element={<AuthPage key="up" signup />} />
      </>}
      <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  );
}
