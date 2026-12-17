// Compact timestamp in 24-hour time: "HH:mm @ m/d/yy", for example
// "16:40 @ 12/16/26" (the /teams card corner and the /pokemon table).
export const formatTimestamp = (value: string | Date) => {
  const d = new Date(value)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(d.getHours())}:${pad(d.getMinutes())} @ ${
    d.getMonth() + 1
  }/${d.getDate()}/${pad(d.getFullYear() % 100)}`
}
