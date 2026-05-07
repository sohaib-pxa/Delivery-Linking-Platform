const { StatusCodes } = require('http-status-codes');
const prisma = require('../config/prismaClient');
const AppError = require('../utils/AppError');


const toArray = (x) => x ? [].concat(x) : null

const filterShipments = async (req,res,next) => {
    const {status, productTypes, possibleVehicles,
        origins, destinations, minPrice, maxPrice, beforeDate, afterDate, sortBy, sortOrder } = req.query

    const where = {}

    const exploreShipmentStatus = 'PENDING'
    if (status && status === exploreShipmentStatus) {
        where.status = status
    } else {
        where.status = exploreShipmentStatus
    }
    if (productTypes)    where.product_Type    = { in: toArray(productTypes) }
    if (possibleVehicles)where.possible_Veh = { in: toArray(possibleVehicles) }
    if (origins)         where.origin          = { in: toArray(origins) }
    if (destinations)    where.destination     = { in: toArray(destinations) }
    
    if (minPrice || maxPrice) where.price = {
        ...(minPrice && { gte: Number(minPrice) }),
        ...(maxPrice && { lte: Number(maxPrice) }),
    }
    
    if (beforeDate || afterDate) where.date = {
        ...(afterDate  && { gte: afterDate }),
        ...(beforeDate && { lte: beforeDate }),
    }
    
    const orderBy = sortBy ? {[sortBy]: sortOrder || 'asc'} : {createdAt: 'desc'}

    const filteredShipments = await prisma.shipment.findMany({where, orderBy, 
        include: {
            user: {
                select: {
                    id: true,
                    email: true,
                    profile_Photo: true,
                    individual: {
                        select: {
                            full_Name: true,
                        },
                    },
                    business: {
                        select: {
                            business_Name: true,
                        },
                    },
                },
            },
        }
    })

    res.status(StatusCodes.OK).json(filteredShipments)
    
}

// Add Filter For Capacity in filterRoutes + Solve Vehicle Type (this two are related to the vehicles, not routes)
// Change The Status definition in all the app


const filterRoutes = async (req,res,next) => {
    const { status, vehicleType, minCapacity, maxCapacity,
        origins, destinations, waypoints, region, beforeDate, afterDate, sortBy, sortOrder } = req.query

    const where = {}

    const exploreRouteStatuses = ['SCHEDULED', 'IN_PROGRESS']
    if (status && exploreRouteStatuses.includes(status)) {
        where.status = status
    } else {
        where.status = { in: exploreRouteStatuses }
    }
    if (region)  where.region = region

    if (vehicleType || minCapacity || maxCapacity) where.vehicle = {
            ...(vehicleType && { type: { in: toArray(vehicleType) } }),
            ...(( minCapacity || maxCapacity) && {
                capacity: {
                    ...(minCapacity && { gte: parseFloat(minCapacity) }),
                    ...(maxCapacity && { lte: parseFloat(maxCapacity) }),
                }
            }),
        }

    if (waypoints) {
        const waypointList = toArray(waypoints)
        where.AND = [
            ...(where.AND || []),
            {
                OR: [
                    { origin: { in: waypointList } },
                    { waypoints: { hasSome: waypointList } },
                ],
            },
        ]
    }
    if (origins)      where.origin      = { in: toArray(origins) }
    if (destinations) where.destination = { in: toArray(destinations) }

    if (beforeDate || afterDate) where.date = {
        ...(afterDate  && { gte: new Date(afterDate) }),
        ...(beforeDate && { lte: new Date(beforeDate) }),
    }
    
    const orderBy = sortBy ? {[sortBy]: sortOrder || 'asc'} : {createdAt: 'desc'}

    const filteredRoutes = await prisma.route.findMany({where, orderBy, 
        include: {
            vehicle: {
                select: {
                    plate_Number: true,
                    vehicle_Name: true,
                    type: true,
                    color: true,
                    year: true,
                    capacity: true,
                },
            },
            user: {
                select: {
                    id: true,
                    profile_Photo: true,
                    individual: {
                        select: {
                            full_Name: true,
                        },
                    },
                    business: {
                        select: {
                            business_Name: true,
                        },
                    },
                },
            },
        }
    })

    res.status(StatusCodes.OK).json(filteredRoutes)
}


module.exports = { filterShipments, filterRoutes }