const UserAvatar = ({ name, avatar, size = 'md' }) => {
  const initials = (name || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sizes = {
    sm: 'h-7 w-7 text-[10px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm',
  };

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name || 'User'}
        className={`${sizes[size]} rounded-full object-cover ring-2 ring-white`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} rounded-full bg-primary-100 text-primary-700 font-semibold flex items-center justify-center ring-2 ring-white`}
      title={name || 'System'}
    >
      {initials}
    </div>
  );
};

export default UserAvatar;
