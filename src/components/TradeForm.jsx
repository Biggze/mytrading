import { useState } from 'react'

function numberOrZero(v) {
  const n = parseFloat(v)
  return Number.isFinite(n) ? n : 0
}

export default function TradeForm({ onAdd }) {
  const [namaCoin, setNamaCoin] = useState('')
  const [posisi, setPosisi] = useState('long')
  const [leverage, setLeverage] = useState(1)
  const [hargaMasuk, setHargaMasuk] = useState('')
  const [hargaKeluar, setHargaKeluar] = useState('')
  // metode: scalping, intraday, swing
  const [metode, setMetode] = useState('')
  const [timeframe, setTimeframe] = useState('')
  const [ukuranPosisiUsd, setUkuranPosisiUsd] = useState('')
  const [strategiEntry, setStrategiEntry] = useState('')
  const [emosi, setEmosi] = useState('')
  const [kesalahan, setKesalahan] = useState('')
  function reset() {
    setNamaCoin('')
    setPosisi('long')
    setLeverage(1)
    setHargaMasuk('')
    setHargaKeluar('')
    setMetode('')
    setTimeframe('1h')
    setUkuranPosisiUsd('')
    setStrategiEntry('')
    setEmosi('')
    setKesalahan('')
  }

  const [errors, setErrors] = useState({})

  function validateAll() {
    const required = [
      { k: 'Nama Coin', v: namaCoin, key: 'namaCoin' },
      { k: 'Posisi', v: posisi, key: 'posisi' },
      { k: 'Leverage', v: leverage, key: 'leverage' },
      { k: 'Harga Masuk', v: hargaMasuk, key: 'hargaMasuk' },
      { k: 'Harga Keluar', v: hargaKeluar, key: 'hargaKeluar' },
  { k: 'Metode', v: metode, key: 'metode' },
      { k: 'Timeframe', v: timeframe, key: 'timeframe' },
      { k: 'Ukuran Posisi (USD)', v: ukuranPosisiUsd, key: 'ukuranPosisiUsd' },
      { k: 'Strategi Entry', v: strategiEntry, key: 'strategiEntry' },
      { k: 'Emosi', v: emosi, key: 'emosi' },
      { k: 'Analisis Kesalahan', v: kesalahan, key: 'kesalahan' }
    ]

    const newErrors = {}
    required.forEach(r => {
      if (r.v === undefined || r.v === null || String(r.v).trim() === '') {
        newErrors[r.key] = `${r.k} harus diisi`
      }
    })
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validateAll()) return

    const entry = numberOrZero(hargaMasuk)
    const exit = numberOrZero(hargaKeluar)
    const posUsd = numberOrZero(ukuranPosisiUsd)
    const lev = Math.max(1, Math.floor(Number(leverage) || 1))

    const qty = entry > 0 ? posUsd / entry : 0

    const priceDelta = posisi === 'short' ? (entry - exit) : (exit - entry)
    const pnl = +((priceDelta) * qty * lev).toFixed(2)

    const trade = {
      id: Date.now(),
      date: new Date().toISOString(),
      symbol: namaCoin || '—',
      side: posisi,
      leverage: lev,
      entry,
      exit,
      qty,
      fees: 0,
      strategy: strategiEntry,
      notes: kesalahan,
      pnl,
      pnlLevered: pnl,
      posisi_raw: { metode, timeframe, ukuranPosisiUsd: posUsd, emosi }
    }

    onAdd(trade)
    reset()
  }

  return (
    <form onSubmit={handleSubmit} className="trade-form">
      <div className="form-group">
        <label htmlFor="nama_coin">Nama Coin</label>
        <input id="nama_coin" value={namaCoin} onChange={e => { setNamaCoin(e.target.value); setErrors(prev => ({...prev, namaCoin: undefined})) }} className={`form-control ${errors.namaCoin ? 'is-invalid' : ''}`} placeholder="Contoh: BTC/USDT" />
        {errors.namaCoin && <div className="input-error">{errors.namaCoin}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="posisi">Posisi (Long/Short)</label>
        <select id="posisi" value={posisi} onChange={e => setPosisi(e.target.value)} className="form-control">
          <option value="long">Long</option>
          <option value="short">Short</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="leverage">Leverage</label>
        <input id="leverage" type="number" value={leverage} onChange={e => { setLeverage(e.target.value); setErrors(prev => ({...prev, leverage: undefined})) }} className={`form-control ${errors.leverage ? 'is-invalid' : ''}`} placeholder="Contoh: 20" />
        {errors.leverage && <div className="input-error">{errors.leverage}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="harga_masuk">Harga Masuk</label>
        <input id="harga_masuk" value={hargaMasuk} onChange={e => { setHargaMasuk(e.target.value); setErrors(prev => ({...prev, hargaMasuk: undefined})) }} className={`form-control ${errors.hargaMasuk ? 'is-invalid' : ''}`} placeholder="Contoh: 69000.50" />
        {errors.hargaMasuk && <div className="input-error">{errors.hargaMasuk}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="harga_keluar">Harga Keluar</label>
        <input id="harga_keluar" value={hargaKeluar} onChange={e => { setHargaKeluar(e.target.value); setErrors(prev => ({...prev, hargaKeluar: undefined})) }} className={`form-control ${errors.hargaKeluar ? 'is-invalid' : ''}`} placeholder="Contoh: 68500.00" />
        {errors.hargaKeluar && <div className="input-error">{errors.hargaKeluar}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="metode">Metode</label>
        <select id="metode" value={metode} onChange={e => { setMetode(e.target.value); setErrors(prev => ({...prev, metode: undefined})) }} className={`form-control ${errors.metode ? 'is-invalid' : ''}`}>
          <option value="">-- Pilih Metode --</option>
          <option value="scalping">Scalping</option>
          <option value="intraday">Intraday</option>
          <option value="swing">Swing</option>
        </select>
        {errors.metode && <div className="input-error">{errors.metode}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="timeframe">Timeframe</label>
        <select id="timeframe" value={timeframe} onChange={e => { setTimeframe(e.target.value); setErrors(prev => ({...prev, timeframe: undefined})) }} className={`form-control ${errors.timeframe ? 'is-invalid' : ''}`}>
          <option value="">-- Pilih Timeframe --</option>
          <option value="15m">15m</option>
          <option value="1h">1h</option>
          <option value="4h">4h</option>
          <option value="1d">1d</option>
          <option value="1w">1w</option>
        </select>
        {errors.timeframe && <div className="input-error">{errors.timeframe}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="ukuran_posisi_usd">Ukuran Posisi (USD)</label>
        <input id="ukuran_posisi_usd" value={ukuranPosisiUsd} onChange={e => { setUkuranPosisiUsd(e.target.value); setErrors(prev => ({...prev, ukuranPosisiUsd: undefined})) }} className={`form-control ${errors.ukuranPosisiUsd ? 'is-invalid' : ''}`} placeholder="Contoh: 100" />
        {errors.ukuranPosisiUsd && <div className="input-error">{errors.ukuranPosisiUsd}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="strategi_entry">Strategi Entry</label>
        <select id="strategi_entry" value={strategiEntry} onChange={e => { setStrategiEntry(e.target.value); setErrors(prev => ({...prev, strategiEntry: undefined})) }} className={`form-control ${errors.strategiEntry ? 'is-invalid' : ''}`}>
          <option value="">-- Pilih Strategi --</option>
          <option value="Breakout 4H">Breakout 4H</option>
          <option value="RSI Divergence">RSI Divergence</option>
          <option value="MA Cross">MA Cross</option>
          <option value="Lainnya">Lainnya</option>
        </select>
        {errors.strategiEntry && <div className="input-error">{errors.strategiEntry}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="emosi">Emosi Saat Entry</label>
        <select id="emosi" value={emosi} onChange={e => { setEmosi(e.target.value); setErrors(prev => ({...prev, emosi: undefined})) }} className={`form-control ${errors.emosi ? 'is-invalid' : ''}`}>
          <option value="">-- Pilih Emosi --</option>
          <option value="Disiplin">Disiplin</option>
          <option value="FOMO">FOMO</option>
          <option value="Serakah">Serakah</option>
          <option value="Ragu-ragu">Ragu-ragu</option>
        </select>
        {errors.emosi && <div className="input-error">{errors.emosi}</div>}
      </div>

      <div className="form-group">
        <label htmlFor="kesalahan">Analisis Kesalahan (Jika Ada)</label>
        <textarea id="kesalahan" value={kesalahan} onChange={e => { setKesalahan(e.target.value); setErrors(prev => ({...prev, kesalahan: undefined})) }} className={`form-control ${errors.kesalahan ? 'is-invalid' : ''}`} placeholder="Contoh: Entry terlalu cepat, tidak menunggu konfirmasi..."></textarea>
        {errors.kesalahan && <div className="input-error">{errors.kesalahan}</div>}
      </div>

      <div className="actions">
        {/** disable submit until all required fields filled */}
        <button type="submit" className="btn-submit" disabled={!(String(namaCoin).trim() && String(posisi).trim() && String(leverage).trim() && String(hargaMasuk).trim() && String(hargaKeluar).trim() && String(metode).trim() && String(timeframe).trim() && String(ukuranPosisiUsd).trim() && String(strategiEntry).trim() && String(emosi).trim() && String(kesalahan).trim())}>Simpan Trade</button>
      </div>
    </form>
  )
}
