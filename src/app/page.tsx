'use client';
import { useState } from 'react';

export default function Home() {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    setIsLoading(true);
    try {
      // فتح الرابط في نافذة جديدة
      const encodedUrl = encodeURIComponent(url);
      const proxyUrl = `/api/proxy?url=${encodedUrl}`;
      window.open(proxyUrl, '_blank');
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const testLinks = [
    { name: 'Example.com', url: 'https://example.com' },
    { name: 'Google', url: 'https://google.com' },
    { name: 'GitHub', url: 'https://github.com' },
  ];

  return (
    <div style={{ 
      padding: '20px', 
      maxWidth: '800px', 
      margin: '0 auto',
      minHeight: '100vh'
    }}>
      <div style={{
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        textAlign: 'center'
      }}>
        <h1 style={{ color: '#0070f3', marginBottom: '10px' }}>🌐 Web Proxy</h1>
        <p style={{ color: '#666', marginBottom: '30px' }}>
          Browse any website through our secure proxy
        </p>
        
        <form onSubmit={handleSubmit} style={{ marginBottom: '30px' }}>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              style={{
                width: '400px',
                padding: '12px',
                border: '2px solid #ddd',
                borderRadius: '6px',
                fontSize: '16px',
                outline: 'none',
                transition: 'border-color 0.3s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#0070f3'}
              onBlur={(e) => e.target.style.borderColor = '#ddd'}
              required
            />
            <button
              type="submit"
              disabled={isLoading}
              style={{
                padding: '12px 24px',
                backgroundColor: isLoading ? '#ccc' : '#0070f3',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                fontSize: '16px',
                fontWeight: 'bold'
              }}
            >
              {isLoading ? '...' : 'Browse'}
            </button>
          </div>
        </form>

        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '15px' }}>Quick Test Links:</h3>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {testLinks.map((link, index) => (
              <button
                key={index}
                onClick={() => {
                  setUrl(link.url);
                  const proxyUrl = `/api/proxy?url=${encodeURIComponent(link.url)}`;
                  window.open(proxyUrl, '_blank');
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                {link.name}
              </button>
            ))}
          </div>
        </div>

        <div style={{ 
          backgroundColor: '#f8f9fa', 
          padding: '20px', 
          borderRadius: '6px',
          textAlign: 'left'
        }}>
          <h4 style={{ marginBottom: '10px' }}>How to use:</h4>
          <ol style={{ paddingLeft: '20px', margin: 0 }}>
            <li>Enter any website URL above</li>
            <li>Click "Browse" to open in new tab</li>
            <li>Or use quick test links</li>
          </ol>
        </div>
      </div>
    </div>
  );
}