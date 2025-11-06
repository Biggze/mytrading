const STORAGE_KEY = 'trading_log_trades_v1'

export function loadTrades() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch (e) {
    console.error('Failed to load trades', e)
    return []
  }
}

export function saveTrades(trades) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trades))
  } catch (e) {
    console.error('Failed to save trades', e)
  }
}

export function clearTrades() {
  localStorage.removeItem(STORAGE_KEY)
}
