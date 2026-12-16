import { useEffect, useState } from 'react'

const ZONES = [
  { key: 'nyc', label: 'New York', timeZone: 'America/New_York', locale: 'en-US' },
  { key: 'buenosaires', label: 'Buenos Aires', timeZone: 'America/Argentina/Buenos_Aires', locale: 'en-US' },
  { key: 'london', label: 'London', timeZone: 'Europe/London', locale: 'en-GB' },
  { key: 'sydney', label: 'Sydney', timeZone: 'Australia/Sydney', locale: 'en-AU' },
]

const FORMATTERS = ZONES.map((z) => ({
  ...z,
  fmt: new Intl.DateTimeFormat(z.locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: z.timeZone,
  }),
}))

function snapshotTimes() {
  const now = new Date()
  return FORMATTERS.map((z) => ({
    key: z.key,
    label: z.label,
    time: z.fmt.format(now),
  }))
}

export function useWorldClocks() {
  const [clocks, setClocks] = useState(snapshotTimes)

  useEffect(() => {
    setClocks(snapshotTimes())
    const id = setInterval(() => {
      setClocks(snapshotTimes())
    }, 1000)
    return () => clearInterval(id)
  }, [])

  return clocks
}
