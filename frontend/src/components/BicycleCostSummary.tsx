import type React from 'react'
import formatCurrency from '../utils/formatCurrency'
import type { IBicycleCost } from '../types/types'
import { Card } from 'react-bootstrap'

interface BicycleCostSummaryProps {
    bicycleCosts: IBicycleCost[]
}

const BicycleCostSummary: React.FC<BicycleCostSummaryProps> = ({ bicycleCosts }) => {
    return (
        <section className='mts-section'>
            {/* Display maintenance costs for each bicycle */}
            <h2 className='mts-heading'>Costs by bicycle</h2>

            {bicycleCosts.length === 0
            ? (
                <p className='mts-muted'>No maintenance costs available.</p>
            ) : (
                <div className='mts-grid'>
                    {bicycleCosts.map((item) => (
                        <Card key={item.id} className='mts-card'>
                            <Card.Body>
                                <Card.Title as='h3' className='mts-card-title'>{item.bicycle}</Card.Title>
                                <div className='mts-meta mts-meta-compact'>
                                    <span>Total cost: {formatCurrency(item.total)}</span>
                                    <span>Maintenance records: {item.count}</span>
                                </div>
                            </Card.Body>
                        </Card>
                    ))}
                </div>
            )}
        </section>
    )
}

export default BicycleCostSummary
