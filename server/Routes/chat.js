const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const checkToken = require('../Middlewares/checkToken');
const asyncHandler = require('../utils/asyncHandler');
const checkActivate = require('../Middlewares/CheckActivate');

const {getContacts, getMessages, sendMessage, addContact} = require("../Controllers/chatControllers")

router.post("/contacts/add", checkToken, checkActivate, asyncHandler(addContact))
router.get("/contacts", checkToken, checkActivate, asyncHandler(getContacts))
router.get("/messages", checkToken, checkActivate, asyncHandler(getMessages))
router.post("/messages/:receiverId", checkToken, checkActivate, asyncHandler(sendMessage))


module.exports = router