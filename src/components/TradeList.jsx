import Swal from 'sweetalert2'
import withReactContent from 'sweetalert2-react-content'
import { format } from 'date-fns'

const MySwal = withReactContent(Swal)

function fmtDate(d) {
  try {
    return format(new Date(d), 'dd LLL yyyy, HH:mm')
  } catch (e) {
    return d || ''
  }
}

export default function TradeList({ trades, onRemove, onClear, onNavigate }) {
  const showDetails = (trade) => {
    const details = `
      <div style="text-align: left;">
        <h3 style="color: #38A89D; margin-bottom: 16px;">Detail Trade ${trade.symbol}</h3>
        
        <div class="trade-detail-row">
          <strong>Waktu Masuk:</strong> ${fmtDate(trade.date)}
        </div>
        <div class="trade-detail-row">
          <strong>Metode:</strong> ${trade.posisi_raw?.metode || '-'}
        </div>
        <div class="trade-detail-row">
          <strong>Timeframe:</strong> ${trade.posisi_raw?.timeframe || '-'}
        </div>
        <div class="trade-detail-row">
          <strong>Posisi:</strong> ${trade.side.toUpperCase()}
        </div>
        <div class="trade-detail-row">
          <strong>Leverage:</strong> ${trade.leverage}x
        </div>
        <div class="trade-detail-row">
          <strong>Harga Masuk:</strong> $${trade.entry}
        </div>
        <div class="trade-detail-row">
          <strong>Harga Keluar:</strong> $${trade.exit}
        </div>
        <div class="trade-detail-row">
          <strong>Ukuran Posisi:</strong> $${trade.posisi_raw?.ukuranPosisiUsd || '-'}
        </div>
        <div class="trade-detail-row">
          <strong>Strategi Entry:</strong> ${trade.strategy}
        </div>
        <div class="trade-detail-row">
          <strong>Emosi:</strong> ${trade.posisi_raw?.emosi || '-'}
        </div>
        <div class="trade-detail-row">
          <strong>Analisis Kesalahan:</strong><br>
          ${trade.notes || '-'}
        </div>
      </div>
    `

    MySwal.fire({
      title: false,
      html: details,
      showConfirmButton: false,
      showCancelButton: true,
      cancelButtonText: 'Tutup',
      cancelButtonColor: '#38A89D',
      background: '#252729',
      color: '#E0E0E0',
      customClass: {
        container: 'trade-detail-modal',
        popup: 'trade-detail-popup',
        content: 'trade-detail-content'
      }
    })
  }

  const handleDelete = (id) => {
    MySwal.fire({
      title: 'Anda Yakin?',
      text: 'Data yang sudah dihapus tidak dapat dikembalikan!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#38A89D',
      cancelButtonColor: '#F44336',
      confirmButtonText: 'Ya, hapus!',
      cancelButtonText: 'Batal',
      background: '#252729',
      color: '#E0E0E0'
    }).then(result => {
      if (result.isConfirmed) {
        onRemove(id)
        MySwal.fire('Dihapus!', 'Catatan trade telah dihapus.', 'success')
      }
    })
  }

  return (
    <div>
      <ul className="trade-list">
        {trades.length === 0 && (
          <li className="trade-item">
            <div className="trade-header">
              <span className="coin">Belum ada data</span>
            </div>
            <div className="trade-details">Silakan tambahkan catatan trade baru.</div>
          </li>
        )}

        {trades.map(trade => (
          <li key={trade.id} className={`trade-item ${Number(trade.pnl) > 0 ? 'profit' : 'loss'}`} onClick={() => showDetails(trade)}>
            <div className="trade-header">
              <span className="coin">{trade.symbol || trade.nama_coin || '—'}</span>
              <span
                className="metode-badge"
                style={{
                  marginLeft: 8,
                  fontSize: 12,
                  padding: '2px 8px',
                  borderRadius: 12,
                  background: '#334155',
                  color: '#E6FFFA',
                  verticalAlign: 'middle'
                }}
              >{(trade.posisi_raw?.metode || '-').toString().replace(/^./, s => s.toUpperCase())}</span>
            </div>

            <div className="trade-details">
              Profit: <span className={`pl-usd ${Number(trade.pnl) > 0 ? 'text-success' : 'text-danger'}`}>
                ${Number(trade.profit_usd ?? trade.pnl ?? 0).toFixed(2)}
              </span><br />
              Posisi: {trade.side === 'short' || trade.posisi === 'short' ? <span className="posisi-short">SHORT</span> : <span className="posisi-long">LONG</span>} |
              Leverage: {trade.leverage ?? 1}x<br />
              Kesalahan: {trade.mistake ?? trade.kesalahan ?? '-'}
            </div>

            <div className="trade-footer">
              <span className="tanggal">{fmtDate(trade.date ?? trade.waktu_keluar)}</span>
              <span className="strategi">{trade.strategy ?? trade.strategi_entry ?? '-'}</span>

              <button 
                className="btn-delete" 
                onClick={(e) => {
                  e.stopPropagation()
                  handleDelete(trade.id)
                }} 
                title="Hapus"
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '4px 8px',
                  cursor: 'pointer',
                  transition: 'transform 0.2s',
                  color: '#F44336'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.2)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
              >
                <svg 
                  viewBox="0 0 24 24" 
                  width="20" 
                  height="20" 
                  fill="currentColor"
                >
                  <path d="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z" />
                </svg>
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div style={{marginTop: 16}}>
        <button className="btn btn-submit" onClick={() => onNavigate?.('form')} style={{marginBottom:10}}>+ Tambah Trade Baru</button>
        <button className="btn btn-secondary" onClick={() => onNavigate?.('dashboard')}>⬅️ Kembali ke Dashboard</button>
      </div>
    </div>
  )
}
