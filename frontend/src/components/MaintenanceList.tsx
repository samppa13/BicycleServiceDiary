import type React from 'react'
import MaintenanceItem from './MaintenanceItem'
import type { IMaintenance } from '../types/types'

interface MaintenanceListProps {
    maintenances: IMaintenance[]
    onDelete: (id: string) => void
}

const MaintenanceList: React.FC<MaintenanceListProps> = ({ maintenances, onDelete }) => {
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
                        onDelete={onDelete}
                    />
                ))
            )}
        </section>
    )
}

export default MaintenanceList
