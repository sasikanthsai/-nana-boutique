import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './styles.css'

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) { return { error } }
  componentDidCatch(error) { console.error('Sai Balaji Fashions app failed to render:', error) }
  render() {
    if (this.state.error) return (
      <main style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24,background:'#f7f4ef',color:'#30251e',fontFamily:'Arial,sans-serif'}}>
        <section style={{maxWidth:480,padding:28,background:'#fff',border:'1px solid #eee6dd',borderRadius:16}}>
          <div style={{fontSize:12,letterSpacing:2,color:'#a47b49',fontWeight:700}}>SAI BALAJI FASHIONS</div>
          <h1 style={{fontSize:24}}>We could not load the page</h1>
          <p style={{lineHeight:1.6,color:'#75685d'}}>Refresh the page. If this continues, share this error with the boutique administrator:</p>
          <pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',padding:12,background:'#f7f4ef',borderRadius:8,fontSize:12}}>{String(this.state.error?.message || this.state.error)}</pre>
          <button onClick={() => window.location.reload()} style={{padding:'12px 18px',border:0,borderRadius:8,background:'#30231b',color:'#fff'}}>Refresh page</button>
        </section>
      </main>
    )
    return this.props.children
  }
}

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element in index.html')

createRoot(root).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <BrowserRouter><App /></BrowserRouter>
    </AppErrorBoundary>
  </React.StrictMode>
)
