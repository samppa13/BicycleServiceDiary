// Format a number as euro currency
const formatCurrency = (cost: number) => {
    return new Intl.NumberFormat('fi-FI', {
        style: 'currency',
        currency: 'EUR'
    }).format(cost)
}

export default formatCurrency
