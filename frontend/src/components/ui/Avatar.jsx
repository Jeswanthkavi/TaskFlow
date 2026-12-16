const SIZE_CLASSES = {
  sm: 'h-7 w-7 text-xs',
  md: 'h-8 w-8 text-xs',
  lg: 'h-10 w-10 text-sm',
};

const getInitials = (name, email) => {
  const source = (name || '').trim();
  if (source) {
    const parts = source.split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return source.slice(0, 2).toUpperCase();
  }
  if (email && email.trim()) {
    return email.trim()[0].toUpperCase();
  }
  return '?';
};

const Avatar = ({ name, email, src, size = 'md', className = '' }) => {
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (src) {
    return (
      <img
        src={src}
        alt={name || 'User avatar'}
        className={`rounded-full object-cover ring-1 ring-slate-200 ${sizeClass} ${className}`}
      />
    );
  }

  return (
    <span
      aria-label={name || 'User avatar'}
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-700 ring-1 ring-indigo-200 ${sizeClass} ${className}`}
    >
      {getInitials(name, email)}
    </span>
  );
};

export default Avatar;
