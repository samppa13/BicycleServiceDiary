// Interface for a image
export interface IImage {
    _id: string
    name: string
    owner: string
    createdAt?: string
}

// Interface for a maintenance
export interface IMaintenance {
    _id: string
    title: string
    bicycle: string | IBicycle
    maintenanceDate: string
    mileage?: number
    cost?: number
    description?: string
    createdAt?: string
    updatedAt?: string
    images?: IImage[]
}

// Interface for a bicycle
export interface IBicycle {
    _id: string
    brand: string
    modelName: string
    bicycleType: string
    modelYear?: number
    description?: string
    serialNumber?: string
    purchaseDate?: string
    purchasePrice?: number
    color?: string
    frameSize?: string
    wheelSize?: string
    images?: IImage[]
    createdAt?: string
    updatedAt?: string
    maintenances?: IMaintenance[]
}

// Interface for bicycle maintenance cost summary
export interface IBicycleCost {
    id: string
    bicycle: string
    total: number
    count: number
}
