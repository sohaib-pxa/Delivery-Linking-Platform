const prisma = require('../config/prismaClient');
const AppError = require('../utils/AppError');
const { StatusCodes } = require('http-status-codes');

function orderedInclusion (shipmentCoordinates, routesWaypoints) {

    let i = 0;
    let j = 0;

    while (i < shipmentCoordinates.length && j < routesWaypoints.length) {
        if (shipmentCoordinates[i] === routesWaypoints[j]) {
            i++;
        }
        j++;
    }
    return i === shipmentCoordinates.length
}

const suggestRoutes = async (req,res,next) => {

    const { origin, destination } = req.query

    if (!origin || !destination) {
        throw new AppError('Origin and destination are required', StatusCodes.BAD_REQUEST, 'MISSING_PARAMETERS')
    }

    const shipmentsCoordinates = [origin, destination]

    const candidates = await prisma.route.findMany({
        where:{
            waypoints:{
                hasEvery: shipmentsCoordinates
            }
        }
    })

    const suggestedRoutes = candidates.filter(route => orderedInclusion(shipmentsCoordinates, route.waypoints))

    const availableTrucks = await prisma.user.findMany({
        where: {
            vehicles: {
                some: {
                    status: "AVAILABLE"
                }
            }
        },
        include: {
            individual: true,
            business: true,
            vehicles: {
                where: {
                    status: "AVAILABLE"
                }
            }
        }
    })
    const counter = suggestedRoutes.length + availableTrucks.length
    res.status(StatusCodes.OK).json({
        availableTrucks,
        suggestedRoutes,
        counter,
    })
}

const suggestShipments = async (req,res,next) => {

    const { origin, waypoints, destination } = req.query
    const stops = [origin, ...(waypoints ? JSON.parse(waypoints) : []), destination]

    const suggestions = await prisma.shipment.findMany({
        where: {
            OR: [
                { origin: { in: stops } },
                { destination: { in: stops } },
            ]
        },
        orderBy: { shipment_ID: 'desc' },
    })

    const counter = suggestions.length
    res.status(StatusCodes.OK).json({ suggestions, counter })

}


module.exports = {suggestRoutes, suggestShipments}