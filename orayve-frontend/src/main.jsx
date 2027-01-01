import { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class RootErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }
  componentDidCatch(error) {
    console.error('[ORAYVE] RootErrorBoundary caught:', error);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#FAF8F5', color: '#2C2A29', padding: '24px', fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ maxWidth: '420px', width: '100%', background: '#FFFFFF', border: '1px solid #C5A059', borderRadius: '20px', padding: '24px', textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }}>
            <h1 style={{ fontSize: '20px', fontWeight: 800, marginBottom: '8px' }}>ORAYVE · Reloading Storefront</h1>
            <p style={{ fontSize: '13px', opacity: 0.75, marginBottom: '16px' }}>{this.state.message}</p>
            <button
              type="button"
              onClick={async () => {
                try {
                  localStorage.removeItem('orv_cart');
                  localStorage.removeItem('orv_user');
                  if ('caches' in window) {
                    const keys = await caches.keys();
                    await Promise.all(keys.map(k => caches.delete(k)));
                  }
                  if ('serviceWorker' in navigator) {
                    const regs = await navigator.serviceWorker.getRegistrations();
                    await Promise.all(regs.map(r => r.unregister()));
                  }
                } catch {}
                window.location.reload();
              }}
              style={{ background: '#1A1817', color: '#FAF8F5', border: 'none', borderRadius: '12px', padding: '10px 18px', fontWeight: 700, fontSize: '13px', cursor: 'pointer' }}
            >
              Clear Cache &amp; Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>,
)
