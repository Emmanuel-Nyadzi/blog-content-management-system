export default function Badge({ children, color = '#3B82F6', variant = 'soft' }) {
  const style =
    variant === 'solid'
      ? { backgroundColor: color, color: '#fff' }
      : { backgroundColor: color + '20', color: color, border: `1px solid ${color}40` };

  return (
    <span className="badge" style={style}>
      {children}
    </span>
  );
}
