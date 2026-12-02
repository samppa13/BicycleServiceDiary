import type React from 'react'
import formatCurrency from '../utils/formatCurrency'

interface MaintenanceCostSummaryProps {
    totalCosts: number
    maintenanceCount: number
    averageCost: number
}

const MaintenanceCostSummary: React.FC<MaintenanceCostSummaryProps> = ({ totalCosts, maintenanceCount, averageCost }) => {
    return (
        <section>
            <h2>Maintenance cost summary</h2>

            {/* Display a summary of maintenance costs in a table */}
            <table>
                <thead>
                    <tr>
                        <th>Metric</th>
                        <th>Value</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Total maintenance costs</td>
                        <td>{formatCurrency(totalCosts)}</td>
                    </tr>
                    <tr>
                        <td>Maintenance records</td>
                        <td>{maintenanceCount}</td>
                    </tr>
                    <tr>
                        <td>Average cost per maintenance records</td>
                        <td>{formatCurrency(averageCost)}</td>
                    </tr>
                </tbody>
            </table>
        </section>
    )
}

export default MaintenanceCostSummary
