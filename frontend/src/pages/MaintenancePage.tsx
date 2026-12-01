import { useEffect, useState } from 'react'
import type { IMaintenance } from '../types/types'
import { useNavigate, useParams } from 'react-router-dom'
import { useMaintenances } from '../hooks/useMaintenance'
import Maintenance from '../components/Maintenance'

const MaintenancePage = () => {
    const [maintenance, setMaintenance] = useState<IMaintenance | undefined>(undefined)
    const [notFound, setNotFound] = useState<boolean>(false)
    const [message, setMessage] = useState<string>('')
    const [errorMessage, setErrorMessage] = useState<string>('')

    const { id } = useParams()
    const navigate = useNavigate()
    const { fetchMaintenance, deleteMaintenance } = useMaintenances()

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

    // Fetch maintenance details
    useEffect(() => {
        if (!id) {
            return
        }

        const fetchMaint = async () => {
            try {
                const maint: IMaintenance = await fetchMaintenance(id)
                setMaintenance(maint)
                setNotFound(false)
            } catch (error: unknown) {
                if (error instanceof Error) {
                    if (error.message === 'Maintenance not found') {
                        setNotFound(true)
                    }
                    else {
                        setErrorMessage(error.message)
                    }
                }
                else {
                    setErrorMessage('Error fetching maintenance')
                }
            }
        }

        fetchMaint()
    }, [id])

    // Delete maintenance and return to bicycle page
    const handleDelete = async (index: string) => {
        try {
            const mess: string = await deleteMaintenance(index)
            setMessage(mess)
            setNotFound(true)

            const bicycleId = typeof maintenance?.bicycle === 'string'
                ? maintenance.bicycle
                : maintenance?.bicycle._id

            setTimeout(() => {
                navigate(`/bicycles/${bicycleId}`)
            }, 2000)
        } catch (error: unknown) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : 'Error deleting maintenance'
            )
        }
    }

    // Render not found or success message
    if (notFound) {
        return (
            <div>
                {
                    message === 'Maintenance deleted successfully'
                    ? (
                        <p style={{ color: 'green' }}>{message}</p>
                    ) : (
                        <h2>
                            Maintenance not found
                        </h2>
                    )
                }
            </div>
        )
    }

    // Render loading message
    if (!maintenance) {
        return (
            <p>
                Loading maintenance...
            </p>
        )
    }

    // Render maintenance details
    return (
        <Maintenance
            maintenance={maintenance}
            message={message}
            errorMessage={errorMessage}
            handleDelete={handleDelete}
        />
    )
}

export default MaintenancePage
