import { API_BASE } from '../config'
import React, { createContext, useState, type ReactNode } from 'react'
import { useApi } from '../hooks/useApi'
import type { IImage } from '../types/types'

interface ImagesContextSettings {
    loading: boolean
    uploadImages: (images: File[]) => Promise<IImage[]>
    deleteImages: (ids: string[]) => Promise<string>
}

export const ImagesContext = createContext<ImagesContextSettings | undefined>(undefined)

export const ImagesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [loading, setLoading] = useState<boolean>(false)
    const { apiFetch } = useApi()
    const APIURL = `${API_BASE}/api/images`

    // Upload images
    const uploadImages = async (images: File[]) => {
        if (images.length === 0) {
            return
        }

        const formData = new FormData()
        images.forEach((image) => {
            formData.append('images', image)
        })

        setLoading(true)
        try {
            const response: Response = await apiFetch(`${APIURL}/upload`, {
                method: 'POST',
                body: formData
            })

            const data = await response.json()
            if (!response.ok) {
                throw new Error(data.error || 'Error uploading images')
            }

            return data.images
        } finally {
            setLoading(false)
        }
    }

    // Delete images
    const deleteImages = async (ids: string[]) => {
        const response: Response = await apiFetch(`${APIURL}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ imageIds: ids })
        })

        const data = await response.json()
        if (!response.ok) {
            throw new Error(data.error || 'Error deleting image')
        }

        return data.message
    }

    return (
        <ImagesContext.Provider value={{
            loading,
            uploadImages,
            deleteImages
        }}>
            { children }
        </ImagesContext.Provider>
    )
}
