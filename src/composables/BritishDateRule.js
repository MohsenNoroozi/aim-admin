export class BritishDateRule {
  static validate(d) {
    if (!d) return false

    const parts = d.split('/')
    if (parts.length !== 3) return false

    const [dayStr, monthStr, yearStr] = parts
    const day = parseInt(dayStr, 10)
    const month = parseInt(monthStr, 10)
    const year = parseInt(yearStr, 10)

    if (isNaN(day) || isNaN(month) || isNaN(year) || month < 1 || month > 12) {
      return false
    }

    const maxDays = new Date(year, month, 0).getDate()
    return !(day < 1 || day > maxDays)
  }
}
