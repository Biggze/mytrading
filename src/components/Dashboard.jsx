import { useEffect, useState } from 'react'
import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

// Helper functions
function currency(n) {
  return (Number(n) || 0).toFixed(2)
}

function calculateStats(trades) {
  const total = trades.reduce((s, t) => s + (Number(t.pnl) || 0), 0)
  const wins = trades.filter(t => Number(t.pnl) > 0)
  const losses = trades.filter(t => Number(t.pnl) <= 0)
  const totalWins = wins.reduce((s, t) => s + (Number(t.pnl) || 0), 0)
  const totalLosses = Math.abs(losses.reduce((s, t) => s + (Number(t.pnl) || 0), 0))
  
  return {
    total_profit_usd: total,
    win_rate: trades.length ? (wins.length / trades.length) * 100 : 0,
    total_trades: trades.length,
    profit_factor: totalLosses ? totalWins / totalLosses : 0,
    avg_win_usd: wins.length ? totalWins / wins.length : 0,
    avg_loss_usd: losses.length ? totalLosses / losses.length : 0,
    top_strategi: getMostCommon(trades.map(t => t.strategy)),
    top_kesalahan: getMostCommon(trades.map(t => t.mistake)),
  }
}

function getMostCommon(arr) {
  if (!arr.length) return 'N/A'
  const counts = arr.reduce((acc, val) => {
    acc[val] = (acc[val] || 0) + 1
    return acc
  }, {})
  return Object.entries(counts)
    .sort(([,a], [,b]) => b - a)
    [0][0]
}

function prepareChartData(trades) {
  // Sort trades by date
  const sortedTrades = [...trades].sort((a, b) => new Date(a.date) - new Date(b.date))
  
  let cumulative = 0
  return {
    labels: sortedTrades.map(t => t.date),
    data: sortedTrades.map(t => {
      cumulative += Number(t.pnl) || 0
      return cumulative
    })
  }
}

export default function Dashboard({ trades, onNavigate }) {
  const stats = calculateStats(trades)
  const chartData = prepareChartData(trades)
  // --- AKHIR DARI LOGIKA STATISTIK ---

  return (
    <div className="flex flex-col gap-6">
      {/* Main P&L Card */}
      <div className="card card-pl">
        <h2>Total P/L (USD)</h2>
        <div className={`amount ${stats.total_profit_usd >= 0 ? 'text-success' : 'text-danger'}`}>
          ${currency(stats.total_profit_usd)}
        </div>
        <small>Data Sepanjang Waktu</small>
      </div>

      {/* Stats Grid */}
      <div className="card-grid">
        <div className="card">
          <h2>Win Rate</h2>
          <div className="stat">{stats.win_rate.toFixed(1)}%</div>
          <small>({stats.total_trades} Trades)</small>
        </div>
        <div className="card">
          <h2>Profit Factor</h2>
          <div className={`stat ${
            stats.profit_factor >= 1.5 ? 'text-success' : 
            (stats.profit_factor >= 1 ? 'text-warning' : 'text-danger')
          }`}>
            {stats.profit_factor.toFixed(2)}
          </div>
          <small>(Total Profit / Total Loss)</small>
        </div>
      </div>

      {/* Chart Card */}
      <div className="card">
        <h2 style={{textAlign: 'center', marginBottom: '20px'}}>Grafik Profit Kumulatif</h2>
        <Line
          data={{
            labels: chartData.labels,
            datasets: [{
              label: 'Profit Kumulatif (USD)',
              data: chartData.data,
              borderColor: '#38A89D',
              backgroundColor: 'rgba(56, 168, 157, 0.2)',
              pointBackgroundColor: '#38A89D',
              pointBorderColor: '#fff',
              pointHoverBackgroundColor: '#fff',
              pointHoverBorderColor: '#38A89D',
              tension: 0.1,
              fill: true,
            }]
          }}
          options={{
            responsive: true,
            scales: {
              y: {
                ticks: { color: '#E0E0E0' },
                grid: { color: 'rgba(224, 224, 224, 0.1)' }
              },
              x: {
                ticks: { color: '#E0E0E0' },
                grid: { display: false }
              }
            },
            plugins: {
              legend: {
                labels: { color: '#E0E0E0' }
              }
            }
          }}
        />
      </div>

      {/* Analysis Card */}
      <div className="card">
        <h2 style={{textAlign: 'center', marginBottom: '20px'}}>Analisis Performa</h2>
        <ul className="analysis-list">
          <li>
            <span>Rata-rata Profit:</span>
            <strong className="text-success">${currency(stats.avg_win_usd)}</strong>
          </li>
          <li>
            <span>Rata-rata Loss:</span>
            <strong className="text-danger">${currency(stats.avg_loss_usd)}</strong>
          </li>
          <li>
            <span>Kesalahan Tersering:</span>
            <strong>{stats.top_kesalahan}</strong>
          </li>
          <li>
            <span>Strategi Terbaik:</span>
            <strong>{stats.top_strategi}</strong>
          </li>
        </ul>
      </div>
 
      {/* Action Buttons */}
      <div className="btns" style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
        <button className="btn-submit" onClick={() => onNavigate('form')}>
          + Tambah Trade Baru
        </button>
        <button className="btn" onClick={() => onNavigate('list')}>
          Lihat Semua Riwayat Trade
        </button>
      </div>
    </div>
  )
}