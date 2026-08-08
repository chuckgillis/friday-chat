import { FridayAvatar } from './FridayAvatar';

export function Message({ role, content }) {
  const isFriday = role === 'assistant';

  return (
    <div style={{
      display: 'flex',
      gap: 12,
      flexDirection: isFriday ? 'row' : 'row-reverse',
      animation: 'fadeUp 0.2s ease',
    }}>
      {isFriday ? (
        <FridayAvatar size={30} />
      ) : (
        <div style={{
          width: 30, height: 30, borderRadius: '50%',
          background: '#1c2e27',
          border: '0.5px solid rgba(29,158,117,0.18)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 10, color: '#7a9e90', flexShrink: 0, marginTop: 2,
        }}>You</div>
      )}
      <div style={{ maxWidth: '80%' }}>
        <div style={{
          fontSize: 10, letterSpacing: '0.08em',
          color: '#7a9e90', marginBottom: 4,
          textAlign: isFriday ? 'left' : 'right',
        }}>
          {isFriday ? 'FRIDAY' : 'YOU'}
        </div>
        <div style={{
          padding: '10px 14px',
          borderRadius: isFriday ? '2px 12px 12px 12px' : '12px 2px 12px 12px',
          fontSize: 13.5,
          lineHeight: 1.65,
          background: isFriday ? '#1c2e27' : '#085041',
          color: '#E1F5EE',
          border: `0.5px solid ${isFriday ? 'rgba(29,158,117,0.18)' : '#0F6E56'}`,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}>
          {content}
        </div>
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div style={{ display: 'flex', gap: 12 }}>
      <FridayAvatar size={30} />
      <div>
        <div style={{ fontSize: 10, letterSpacing: '0.08em', color: '#7a9e90', marginBottom: 4 }}>FRIDAY</div>
        <div style={{
          padding: '12px 16px',
          borderRadius: '2px 12px 12px 12px',
          background: '#1c2e27',
          border: '0.5px solid rgba(29,158,117,0.18)',
          display: 'flex', gap: 5, alignItems: 'center',
        }}>
          {[0, 1, 2].map(i => (
            <div key={i} style={{
              width: 5, height: 5, borderRadius: '50%',
              background: '#1D9E75',
              animation: `blink 1.2s infinite ${i * 0.2}s`,
            }} />
          ))}
        </div>
      </div>
    </div>
  );
}
