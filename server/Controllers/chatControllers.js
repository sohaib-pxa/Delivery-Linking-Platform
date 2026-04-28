const prisma = require('../config/prismaClient');
const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');
const { StatusCodes } = require('http-status-codes');
const createNotifs = require('../utils/createNotifs');

const getContacts = async (req,res,next) => {
    
    const id = req.user.id
    const user = await prisma.user.findUnique({ where: { id } })

    if (!user) {
        throw new AppError("No User Found", StatusCodes.UNAUTHORIZED, "USER_NOT_FOUND")
    }

    const contacts = await prisma.contact.findMany({
        where: { user: id }
    })

    res.status(StatusCodes.OK).json(contacts)

}

const getMessages = async (req,res,next) => {

    const id = req.user.id
    const user = await prisma.user.findUnique({ where: { id } })

    if (!user) {
        throw new AppError("No User Found", StatusCodes.UNAUTHORIZED, "USER_NOT_FOUND")
    }

    const {fromUser, toUser, msg, image } = req.body

    const messages = await prisma.message.findMany({
        where: {
            fromUser,
            toUser,
            msg,
            image
        },
        orderBy: { createdAt: "asc" }
    })

    res.status(StatusCodes.OK).json(messages)
}

module.exports = { getContacts, getMessages }