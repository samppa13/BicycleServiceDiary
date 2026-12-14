import { API_BASE } from '../config'
import React, { createContext, useCallback, useRef, useState, type ReactNode } from 'react'
import type { IMaintenance } from '../types/types'
import { useAuth } from '../hooks/useAuth'
import { useApi } from '../hooks/useApi'

interface MaintenancesContextSettings {
    maintenances: IMaintenance[] | null
    loading: boolean
    fetchMaintenances: () => Promise<void>
    fetchMaintenance: (id: string) => Promise<IMaintenance>
    createMaintenance: (maintenance: IMaintenance) => Promise<IMaintenance>
    updateMaintenance: (maintenance: IMaintenance) => Promise<IMaintenance>
    deleteMaintenance: (id: string) => Promise<string>
}

export const MaintenancesContext = createContext<MaintenancesContextSettings | undefined>(undefined)

export const MaintenancesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [maintenances, setMaintenaces] = useState<IMaintenance[] | null>(null)
    const [loading, setLoading] = useState<boolean>(false)

    const ctrlRef = useRef<AbortController | null>(null)
    const { accessToken } = useAuth()
    const { apiFetch } = useApi()

    const APIURL: string = `${API_BASE}/api/maintenances`

    // Convert images to an array of ids for the API
    const toPayload = (maintenance: IMaintenance) => ({
        ...maintenance,
        images: maintenance.images?.map((image) => image._id) ?? []
    })

    // Fetch all maintenances for the authenticated user
    const fetchMaintenances = useCallback(async () => {
        if (!accessToken) {
            return
        }

        // Cancel the previous request if it is still running
        if (ctrlRef.current) {
            ctrlRef.current.abort()
        }

        const abortctrl: AbortController = new AbortController()
        ctrlRef.current = abortctrl

        setLoading(true)

        try {
            const response: Response = await apiFetch(APIURL, {
                method: 'GET',
                signal: abortctrl.signal
            })

            const data = await response.json()
            if (!response.ok) {
                throw new Error(data.error || 'Error fetching maintenances')
            }

            setMaintenaces(data)
        } finally {
            if (ctrlRef.current === abortctrl) {
                ctrlRef.current = null
                setLoading(false)
            }
        }
    }, [accessToken])

    // Fetch a single maintenance by ID
    const fetchMaintenance = async (id: string) => {
        const response: Response = await apiFetch(`${APIURL}/${id}`, {
            method: 'GET'
        })

        const data = await response.json()
        if (!response.ok) {
            throw new Error(data.error || 'Error fetching maintenance')
        }

        setMaintenaces((prevMaintenances) => prevMaintenances
            ? prevMaintenances.map(
                (maintenance) => maintenance._id === data._id ? data : maintenance
            )
            : prevMaintenances
        )
        return data
    }

    // Create a new maintenance
    const createMaintenance = async (maintenance: IMaintenance) => {
        const response: Response = await apiFetch(APIURL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(toPayload(maintenance))
        })

        const data = await response.json()
        if (!response.ok) {
            throw new Error(data.error || 'Error creating maintenance')
        }

        setMaintenaces((prevMaintenances) =>
            prevMaintenances ? [...prevMaintenances, data] : [data]
        )
        return data
    }

    // Update an existing maintenance
    const updateMaintenance = async (maintenance: IMaintenance) => {
        const response: Response = await apiFetch(`${APIURL}/${maintenance._id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(toPayload(maintenance))
        })

        const data = await response.json()
        if (!response.ok) {
            throw new Error(data.error || 'Error updating maintenances')
        }

        setMaintenaces((prevMaintenances) => prevMaintenances
            ? prevMaintenances.map(
                (maint) => maint._id === data._id ? data : maint
            )
            : prevMaintenances
        )
        return data
    }

    // Delete a maintenance
    const deleteMaintenance = async (id: string) => {
        const response: Response = await apiFetch(`${APIURL}/${id}`, {
            method: 'DELETE'
        })

        const data = await response.json()
        if (!response.ok) {
            throw new Error(data.error || 'Error deleting maintenance')
        }

        setMaintenaces((prevMaintenances) => prevMaintenances
            ? prevMaintenances.filter(
                (maint) => maint._id !== id
            )
            : prevMaintenances
        )
        return data.message
    }

    return (
        <MaintenancesContext.Provider value={{
            maintenances,
            loading,
            fetchMaintenances,
            fetchMaintenance,
            createMaintenance,
            updateMaintenance,
            deleteMaintenance
        }}>
            { children }
        </MaintenancesContext.Provider>
    )
}
