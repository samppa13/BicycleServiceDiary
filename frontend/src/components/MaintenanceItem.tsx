import { useNavigate } from 'react-router-dom'
import formatCurrency from '../utils/formatCurrency'
import type React from 'react'
import type { IMaintenance } from '../types/types'

interface MaintenanceItemProps {
    maintenance: IMaintenance
    handleDeleteMaint: (id: string) => void
}

const MaintenanceItem: React.FC<MaintenanceItemProps> = ({ maintenance, handleDeleteMaint }) => {
    const navigate = useNavigate()

    const bicycleId = typeof maintenance.bicycle === 'string'
            ? maintenance.bicycle
            : maintenance.bicycle._id

    return (
        <div>
            {/* Display maintenance details */}
            <h3>{maintenance.title}</h3>

            {typeof maintenance.bicycle !== 'string'
            && (
                <p>
                    Bicycle: {maintenance.bicycle.brand}{' '}
                    {maintenance.bicycle.modelName}
                </p>
            )}
            <p>
                Date: {new Date(maintenance.maintenanceDate).toLocaleDateString()}
            </p>
            <p>
                Mileage: {maintenance.mileage != null
                    ? `${maintenance.mileage} km`
                    : 'Not provided'
                }
            </p>
            <p>
                Cost: {maintenance.cost != null
                    ? formatCurrency(maintenance.cost)
                    : 'Not provided'
                }
            </p>

            {/* Navigation and deletion actions */}
            <div>
                <button onClick={() =>
                    navigate(`/bicycles/${bicycleId}/maintenances/${maintenance._id}`)
                }>
                    View
                </button>
                <button onClick={() =>
                    navigate(`/bicycles/${bicycleId}/maintenances/${maintenance._id}/edit`)
                }>
                    Edit
                </button>
                <button onClick={() =>
                    handleDeleteMaint(maintenance._id)
                }>
                    Delete
                </button>
            </div>
        </div>
    )
}

export default MaintenanceItem
