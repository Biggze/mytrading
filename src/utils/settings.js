const SETTINGS_KEY = 'trading_log_settings_v1'

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return { accountSize: 10000 }
    return JSON.parse(raw)
  } catch (e) {
    console.error('Failed to load settings', e)
    return { accountSize: 10000 }
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  } catch (e) {
    console.error('Failed to save settings', e)
  }
}
