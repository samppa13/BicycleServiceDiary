import type React from 'react'
import MaintenanceItem from './MaintenanceItem'
import type { IMaintenance } from '../types/types'

interface MaintenanceListProps {
    maintenances: IMaintenance[]
    handleDeleteMaint: (id: string) => void
}

const MaintenanceList: React.FC<MaintenanceListProps> = ({ maintenances, handleDeleteMaint }) => {
    return (
        <section>
            <h2>Maintenance history</h2>

            {/* Display maintenance records or an empty list message */}
            {maintenances.length === 0
            ? (
                <h3>No maintenance records found.</h3>
            ) : (
                maintenances.map((maintenance) => (
                    <MaintenanceItem
                        key={maintenance._id}
                        maintenance={maintenance}
                        handleDeleteMaint={handleDeleteMaint}
                    />
                ))
            )}
        </section>
    )
}

export default MaintenanceList
