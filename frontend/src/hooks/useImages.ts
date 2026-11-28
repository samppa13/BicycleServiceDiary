import { useContext } from 'react'
import { ImagesContext } from '../context/ImagesContext'

export const useImages = () => {
    const imagesContext = useContext(ImagesContext)

    // Throw an error if the hook is used outside ImagesProvider
    if (!imagesContext) {
        throw new Error('useImages must be used within ImagesProvider')
    }

    return imagesContext
}
