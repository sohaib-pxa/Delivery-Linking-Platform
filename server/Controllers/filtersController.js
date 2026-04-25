const { StatusCodes } = require('http-status-codes');
const prisma = require('../config/prismaClient');
const AppError = require('../utils/AppError');

// Express gives a plain string when one value is sent, an array when multiple
// are sent. [].concat(x) normalises both cases into an array so Prisma's
// { in: [...] } always receives String[] instead of a bare String.
const toArray = (x) => x ? [].concat(x) : null

const filterShipments = async (req,res,next) => {
    const {status, productTypes, possibleVehicles,
        origins, destinations, minPrice, maxPrice, beforeDate, afterDate, sortBy, sortOrder } = req.query

    const where = {}

    if (status)          where.status          = status
    if (productTypes)    where.productTypes    = { in: toArray(productTypes) }
    if (possibleVehicles)where.possibleVehicles= { in: toArray(possibleVehicles) }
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

const filterRoutes = async (req,res,next) => {
    const {status, vehicleType,
        origins, destinations, waypoints, region, beforeDate, afterDate, sortBy, sortOrder } = req.query

    const where = {}

    if (status)  where.status = status
    if (region)  where.region = region

    // vehicleType also comes in as a string or array depending on how many
    // values are sent — normalise to array and use { in: [...] } for consistency
    if (vehicleType) where.vehicleType = { in: toArray(vehicleType) }

    if (waypoints)    where.waypoints   = { in: toArray(waypoints) }
    if (origins)      where.origin      = { in: toArray(origins) }
    if (destinations) where.destination = { in: toArray(destinations) }

    if (beforeDate || afterDate) where.date = {
        ...(afterDate  && { gte: afterDate }),
        ...(beforeDate && { lte: beforeDate }),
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