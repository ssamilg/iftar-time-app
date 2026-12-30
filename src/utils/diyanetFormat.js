export function getDateStr(date) {
  const dd = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  return `${dd}.${mm}.${date.getFullYear()}`
}

export function normalizeTurkish(str) {
  return str
    .replace(/İ/g, 'I')
    .replace(/ı/g, 'i')
    .replace(/Ş/g, 'S')
    .replace(/ş/g, 's')
    .replace(/Ç/g, 'C')
    .replace(/ç/g, 'c')
    .replace(/Ğ/g, 'G')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'U')
    .replace(/ü/g, 'u')
    .replace(/Ö/g, 'O')
    .replace(/ö/g, 'o')
    .toUpperCase()
}

export function parseHijriDate(hijriStr) {
  let result = null

  if (hijriStr) {
    const [day, month, year] = hijriStr.split('.')
    result = {
      day: parseInt(day, 10),
      month: { number: parseInt(month, 10) },
      year: parseInt(year, 10)
    }
  }

  return result
}

export function formatDiyanetDay(dayData) {
  return {
    data: {
      timings: {
        Fajr: dayData.Imsak,
        Sunrise: dayData.Gunes,
        Dhuhr: dayData.Ogle,
        Asr: dayData.Ikindi,
        Maghrib: dayData.Aksam,
        Isha: dayData.Yatsi
      },
      date: {
        hijri: parseHijriDate(dayData.HicriTarihKisa)
      }
    }
  }
}
