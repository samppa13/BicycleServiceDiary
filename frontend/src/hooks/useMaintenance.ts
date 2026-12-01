import { useContext } from 'react'
import { MaintenancesContext } from '../context/MaintenancesContext'

// Custom hook for accessing the maintenances context
export const useMaintenances = () => {
    const maintenanceContext = useContext(MaintenancesContext)

    // Throw an error if the hook is used outside MaintenancesProvider
    if (maintenanceContext === undefined) {
        throw new Error('useMaintenances must be used within a MaintenancesProvider')
    }

    return maintenanceContext
}
