import type React from 'react'
import formatCurrency from '../utils/formatCurrency'
import { Table } from 'react-bootstrap'

interface MaintenanceCostSummaryProps {
    totalCosts: number
    maintenanceCount: number
    averageCost: number
}

const MaintenanceCostSummary: React.FC<MaintenanceCostSummaryProps> = ({ totalCosts, maintenanceCount, averageCost }) => {
    return (
        <section className='mts-section'>
            <h2 className='mts-heading'>Maintenance cost summary</h2>

            {/* Display a summary of maintenance costs in a table */}
            <div className='mts-panel'>
                <Table responsive className='mts-table'>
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
                </Table>
            </div>
        </section>
    )
}

export default MaintenanceCostSummary
