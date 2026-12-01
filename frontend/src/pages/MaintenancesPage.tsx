import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMaintenances } from '../hooks/useMaintenance'

const MaintenancesPage = () => {
    const [message, setMessage] = useState<string>('')
    const [errorMessage, setErrorMessage] = useState<string>('')

    const navigate = useNavigate()
    const { maintenances, loading, fetchMaintenances, deleteMaintenance } = useMaintenances()

     // Clear success message after 2 seconds
    useEffect(() => {
        if (!message) {
            return
        }

        const timer = setTimeout(() => {
            setMessage('')
        }, 2000)
        return () => clearTimeout(timer)
    }, [message])

    // Clear error message after 2 seconds
    useEffect(() => {
        if (!errorMessage) {
            return
        }

        const timer = setTimeout(() => {
            setErrorMessage('')
        }, 2000)
        return () => clearTimeout(timer)
    }, [errorMessage])

    // Fetch all maintenances
    useEffect(() => {
        const fetchMaints = async () => {
            try {
                await fetchMaintenances()
            } catch (error: unknown) {
                if (error instanceof Error && error.name !== 'AbortError') {
                    setErrorMessage(error.message)
                }
            }
        }
        fetchMaints()
    }, [fetchMaintenances])

    // Delete a maintenance
    const handleDeleteMaint = async (index: string) => {
        try {
            const mess: string = await deleteMaintenance(index)
            setMessage(mess)
        } catch (error: unknown) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : 'Error deleting maintenance'
            )
        }
    }

    return (
        <div>
            {/* Display messages */}
            {
                message
                && <p style={{ color: 'green' }}>
                    {message}
                </p>
            }
            {
                errorMessage
                && <p style={{ color: 'red' }}>
                    {errorMessage}
                </p>
            }

            {/* Display loading state, empty state or maintenance list */}
            {loading ? (
                <p>Loading maintenances...</p>
            ) : !maintenances || maintenances.length === 0 ? (
                <h2>
                    You have not any maintenances.
                </h2>
            ) : (
                <>
                    {maintenances.map((maintenance) => {
                        const bicycleId = typeof maintenance.bicycle === 'string'
                            ? maintenance.bicycle
                            : maintenance.bicycle._id

                        return (
                            <div
                                key={maintenance._id}
                            >
                                <h1>{maintenance.title}</h1>
                                {typeof maintenance.bicycle === 'object'
                                && (
                                    <p>
                                        Bicycle: {maintenance.bicycle.brand} {maintenance.bicycle.modelName}
                                    </p>
                                
                                )}
                                <p>
                                    Date: {new Date(maintenance.maintenanceDate).toLocaleDateString()}
                                </p>
                                <p>
                                    Mileage: {maintenance.mileage} km
                                </p>
                                <p>
                                    Cost: {maintenance.cost} €
                                </p>

                                {/* Maintenance action buttons */}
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
                    })}
                </>
            )}
        </div>
    )
}

export default MaintenancesPage
