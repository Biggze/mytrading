import { useEffect, useState, useMemo } from 'react'
import Dashboard from './components/Dashboard'
import TradeForm from './components/TradeForm'
import TradeList from './components/TradeList'
import { loadTrades, saveTrades, clearTrades } from './utils/storage'
import { loadSettings, saveSettings } from './utils/settings'
import Swal from 'sweetalert2'
import './App.css'

function App() {
  const [view, setView] = useState('dashboard') // dashboard, form, list
  const [trades, setTrades] = useState(() => loadTrades())
  const [settings, setSettings] = useState(() => loadSettings())

  useEffect(() => {
    saveTrades(trades)
  }, [trades])

  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  // On first load, if no settings saved, ask user for starting capital
  useEffect(() => {
    const key = 'trading_log_settings_v1'
    const exists = localStorage.getItem(key)
    if (!exists) {
      Swal.fire({
        title: 'Saldo Awal (USD)',
        input: 'number',
        inputLabel: 'Masukkan saldo awal akun Anda untuk memantau profit/loss',
        inputValue: 10000,
        inputAttributes: { min: 0, step: 1 },
        showCancelButton: true,
        confirmButtonText: 'Simpan',
      }).then(res => {
        if (res.isConfirmed) {
          const v = Number(res.value) || 0
          setSettings({ accountSize: v })
          saveSettings({ accountSize: v })
        }
      })
    }
  }, [])

  function handleAdd(trade) {
    setTrades(prev => [trade, ...prev]);
    setView('dashboard') // return to dashboard after adding
  }

  function handleRemove(id) {
    setTrades(prev => prev.filter(t => t.id !== id))
  }

  function handleEdit(updated) {
    setTrades(prev => prev.map(t => t.id === updated.id ? updated : t))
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
            <Dashboard trades={trades} onNavigate={navigate} settings={settings} onUpdateSettings={setSettings} />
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
            <TradeList 
              trades={trades} 
              onRemove={handleRemove} 
              onClear={handleClear} 
              onNavigate={navigate} 
              onEdit={handleEdit}
            />
          </section>
        )}
      </main>
    </div>
  )
}

export default App
