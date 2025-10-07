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
