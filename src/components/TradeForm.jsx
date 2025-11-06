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
  const [waktuMasuk, setWaktuMasuk] = useState('')
  // replace waktuKeluar (datetime) with timeframe selection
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
    setWaktuMasuk('')
    setTimeframe('1h')
    setUkuranPosisiUsd('')
    setStrategiEntry('')
    setEmosi('')
    setKesalahan('')
  }

  function handleSubmit(e) {
    e.preventDefault()
    // validation: require all fields except screenshot
    const required = [
      { k: 'Nama Coin', v: namaCoin },
      { k: 'Posisi', v: posisi },
      { k: 'Leverage', v: leverage },
      { k: 'Harga Masuk', v: hargaMasuk },
      { k: 'Harga Keluar', v: hargaKeluar },
      { k: 'Waktu Masuk', v: waktuMasuk },
      { k: 'Timeframe', v: timeframe },
      { k: 'Ukuran Posisi (USD)', v: ukuranPosisiUsd },
      { k: 'Strategi Entry', v: strategiEntry },
      { k: 'Emosi', v: emosi },
      { k: 'Analisis Kesalahan', v: kesalahan }
    ]

    const missing = required.filter(r => r.v === undefined || r.v === null || String(r.v).trim() === '')
    if (missing.length) {
      // show alert
      import('sweetalert2').then(Swal => {
        Swal.default.fire({
          icon: 'warning',
          title: 'Field belum lengkap',
          html: `Harap isi: <b>${missing.map(m => m.k).join(', ')}</b>`,
          confirmButtonColor: '#38A89D'
        })
      })
      return
    }

    const entry = numberOrZero(hargaMasuk)
    const exit = numberOrZero(hargaKeluar)
    const posUsd = numberOrZero(ukuranPosisiUsd)
    const lev = Math.max(1, Math.floor(Number(leverage) || 1))

    // derive qty from position USD and entry price
    const qty = entry > 0 ? posUsd / entry : 0

    const priceDelta = posisi === 'short' ? (entry - exit) : (exit - entry)
    const pnl = +((priceDelta) * qty * lev).toFixed(2)

    const trade = {
      id: Date.now(),
      date: waktuMasuk || new Date().toISOString(),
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
      posisi_raw: { waktuMasuk, timeframe, ukuranPosisiUsd: posUsd, emosi }
    }

    onAdd(trade)
    reset()
  }

  return (
    <form onSubmit={handleSubmit} className="trade-form">
      <div className="form-group">
        <label htmlFor="nama_coin">Nama Coin</label>
        <input id="nama_coin" value={namaCoin} onChange={e => setNamaCoin(e.target.value)} className="form-control" placeholder="Contoh: BTC/USDT" />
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
        <input id="leverage" type="number" value={leverage} onChange={e => setLeverage(e.target.value)} className="form-control" placeholder="Contoh: 20" />
      </div>

      <div className="form-group">
        <label htmlFor="harga_masuk">Harga Masuk</label>
        <input id="harga_masuk" value={hargaMasuk} onChange={e => setHargaMasuk(e.target.value)} className="form-control" placeholder="Contoh: 69000.50" />
      </div>

      <div className="form-group">
        <label htmlFor="harga_keluar">Harga Keluar</label>
        <input id="harga_keluar" value={hargaKeluar} onChange={e => setHargaKeluar(e.target.value)} className="form-control" placeholder="Contoh: 68500.00" />
      </div>

      <div className="form-group">
        <label htmlFor="waktu_masuk">Waktu Masuk</label>
        <input id="waktu_masuk" type="datetime-local" value={waktuMasuk} onChange={e => setWaktuMasuk(e.target.value)} className="form-control" />
      </div>

      <div className="form-group">
        <label htmlFor="timeframe">Timeframe</label>
        <select id="timeframe" value={timeframe} onChange={e => setTimeframe(e.target.value)} className="form-control">
          <option value="">-- Pilih Timeframe --</option>
          <option value="15m">15m</option>
          <option value="1h">1h</option>
          <option value="4h">4h</option>
          <option value="1d">1d</option>
          <option value="1w">1w</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="ukuran_posisi_usd">Ukuran Posisi (USD)</label>
        <input id="ukuran_posisi_usd" value={ukuranPosisiUsd} onChange={e => setUkuranPosisiUsd(e.target.value)} className="form-control" placeholder="Contoh: 100" />
      </div>

      <div className="form-group">
        <label htmlFor="strategi_entry">Strategi Entry</label>
        <select id="strategi_entry" value={strategiEntry} onChange={e => setStrategiEntry(e.target.value)} className="form-control">
          <option value="">-- Pilih Strategi --</option>
          <option value="Breakout 4H">Breakout 4H</option>
          <option value="RSI Divergence">RSI Divergence</option>
          <option value="MA Cross">MA Cross</option>
          <option value="Lainnya">Lainnya</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="emosi">Emosi Saat Entry</label>
        <select id="emosi" value={emosi} onChange={e => setEmosi(e.target.value)} className="form-control">
          <option value="">-- Pilih Emosi --</option>
          <option value="Disiplin">Disiplin</option>
          <option value="FOMO">FOMO</option>
          <option value="Serakah">Serakah</option>
          <option value="Ragu-ragu">Ragu-ragu</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="kesalahan">Analisis Kesalahan (Jika Ada)</label>
        <textarea id="kesalahan" value={kesalahan} onChange={e => setKesalahan(e.target.value)} className="form-control" placeholder="Contoh: Entry terlalu cepat, tidak menunggu konfirmasi..."></textarea>
      </div>

      <div className="actions">
        <button type="submit" className="btn-submit">Simpan Trade</button>
      </div>
    </form>
  )
}
