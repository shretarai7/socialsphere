export default function Avatar({ user, size = 40 }) {
  const style = { width: size, height: size };
  return user?.profileImage
    ? <img className="avatar" style={style} src={user.profileImage} alt="" />
    : <span className="avatar" style={style}>{(user?.fullName || user?.username || '?')[0].toUpperCase()}</span>;
}
