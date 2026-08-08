export function FridayAvatar({ size = 42 }) {
  return (
    <div style={{
      width: size, height: size,
      borderRadius: '50%',
      background: '#085041',
      border: '1.5px solid #1D9E75',
      flexShrink: 0,
      position: 'relative',
      overflow: 'hidden',
    }}>
      <img 
        src="/Friday-Image.jpg"
        alt="Friday"
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
      <div style={{
        position: 'absolute', bottom: 2, right: 2,
        width: 8, height: 8, borderRadius: '50%',
        background: '#1D9E75', border: '1.5px solid #0e1a16',
      }} />
    </div>
  );
}