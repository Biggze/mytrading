import { useEffect, useState, useMemo } from 'react'
import Dashboard from './components/Dashboard'
import TradeForm from './components/TradeForm'
import TradeList from './components/TradeList'
import { loadTrades, saveTrades, clearTrades } from './utils/storage'
import './App.css'

function App() {
  const [view, setView] = useState('dashboard') // dashboard, form, list
  const [trades, setTrades] = useState(() => loadTrades())

  useEffect(() => {
    saveTrades(trades)
  }, [trades])

  function handleAdd(trade) {
    setTrades(prev => [trade, ...prev]);
    setView('dashboard') // return to dashboard after adding
  }

  function handleRemove(id) {
    setTrades(prev => prev.filter(t => t.id !== id))
  }

  function handleClear() {
    if (confirm('Clear all trades? This cannot be undone.')) {
      setTrades([])
      clearTrades()
    }
  }

  function navigate(to) {
    setView(to)
  }

  return (
    <div className="app-root">
      <main className="container"> 
        
      <header>
        <h1>Trading Log</h1>
      </header>

        {view === 'dashboard' && (
          <section className="dashboard-view">
            <Dashboard trades={trades} onNavigate={navigate} />
          </section>
        )}

        {view === 'form' && (
          <section className="form-view">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
              <h2 style={{margin:0}}>Tambah Trade</h2>
              <button className="btn-ghost" onClick={() => navigate('dashboard')}>Kembali</button>
            </div>
            <TradeForm onAdd={handleAdd} />
          </section>
        )}

        {view === 'list' && (
          <section className="list-view">
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
              <h2 style={{margin:0}}>Semua Trade</h2>
              <div style={{display:'flex',gap:8}}>
                <button className="btn-primary" onClick={() => navigate('form')}>Tambah Data</button>
                <button className="btn-ghost" onClick={() => navigate('dashboard')}>Dashboard</button>
              </div>
            </div>
            <TradeList trades={trades} onRemove={handleRemove} onClear={handleClear} onNavigate={navigate} />
          </section>
        )}
      </main>
    </div>
  )
}

export default App
