export default function Spinner({ fullPage = false, size = 'md' }) {
  const sizes = { sm: 18, md: 32, lg: 48 };
  const px = sizes[size] || 32;

  const spinner = (
    <div className="spinner" style={{ width: px, height: px }} />
  );

  if (fullPage) {
    return (
      <div className="spinner-fullpage">
        {spinner}
      </div>
    );
  }

  return spinner;
}
