import cron from 'node-cron'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'
const CRON_SECRET = process.env.CRON_SECRET ?? 'dev-secret'

async function triggerSnapshot() {
  console.log(`[cron] Triggering market snapshot at ${new Date().toISOString()}`)
  try {
    const res = await fetch(`${BASE_URL}/api/cron/snapshot`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${CRON_SECRET}` },
    })
    const data = await res.json()
    console.log('[cron] Snapshot result:', data)
  } catch (err) {
    console.error('[cron] Snapshot failed:', err)
  }
}

// 8:00 AM ET (13:00 UTC) and 4:00 PM ET (21:00 UTC)
cron.schedule('0 13 * * 1-5', triggerSnapshot, { timezone: 'America/New_York' })
cron.schedule('0 21 * * 1-5', triggerSnapshot, { timezone: 'America/New_York' })

console.log('[cron] Scheduled market snapshots at 8 AM and 4 PM ET (weekdays)')
