import {openURL} from "quasar";

export const currencyFormat = (num, fraction = 0, cur = 'GBP') =>
    new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: cur,
        minimumFractionDigits: fraction,
        maximumFractionDigits: fraction
    }).format(num)

export const numberFormat = (num, fraction = 0) =>
    new Intl.NumberFormat('en-US', {
        style: 'decimal',
        minimumFractionDigits: fraction,
        maximumFractionDigits: fraction
    }).format(num)

export const percentFormat = (num, fraction = 0) =>
    new Intl.NumberFormat('en-US', {
        style: 'percent',
        minimumFractionDigits: fraction,
        maximumFractionDigits: fraction
    }).format(num)

export const openFormattedURL = url => {
  if (!url) return

  let formattedUrl = url.trim()

  if (!/^https?:\/\//i.test(formattedUrl)) {
    formattedUrl = 'https://' + formattedUrl
  }

  openURL(formattedUrl)
}
