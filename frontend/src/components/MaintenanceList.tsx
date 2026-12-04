import type React from 'react'
import MaintenanceItem from './MaintenanceItem'
import type { IMaintenance } from '../types/types'

interface MaintenanceListProps {
    maintenances: IMaintenance[]
    handleDeleteMaint: (id: string) => void
}

const MaintenanceList: React.FC<MaintenanceListProps> = ({ maintenances, handleDeleteMaint }) => {
    return (
        <section className='mts-section'>
            <h2 className='mts-heading'>Maintenance history</h2>

            {/* Display maintenance records or an empty list message */}
            {maintenances.length === 0
            ? (
                <h3 className='mts-subheading'>No maintenance records found.</h3>
            ) : (
                <div className='mts-grid'>
                    {maintenances.map((maintenance) => (
                        <MaintenanceItem
                            key={maintenance._id}
                            maintenance={maintenance}
                            handleDeleteMaint={handleDeleteMaint}
                        />
                    ))}
                </div>
            )}
        </section>
    )
}

export default MaintenanceList
