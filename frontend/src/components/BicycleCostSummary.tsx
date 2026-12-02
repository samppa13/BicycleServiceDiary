import type React from 'react'
import formatCurrency from '../utils/formatCurrency'
import type { IBicycleCost } from '../types/types'

interface BicycleCostSummaryProps {
    bicycleCosts: IBicycleCost[]
}

const BicycleCostSummary: React.FC<BicycleCostSummaryProps> = ({ bicycleCosts }) => {
    return (
        <section>
            {/* Display maintenance costs for each bicycle */}
            <h2>Costs by bicycle</h2>

            {bicycleCosts.length === 0
            ? (
                <p>No maintenance costs available.</p>
            ) : (
                bicycleCosts.map((item) => (
                    <div key={item.id}>
                        <h3>{item.bicycle}</h3>
                        <p>Total cost: {formatCurrency(item.total)}</p>
                        <p>Maintenance records: {item.count}</p>
                    </div>
                ))
            )}
        </section>
    )
}

export default BicycleCostSummary
