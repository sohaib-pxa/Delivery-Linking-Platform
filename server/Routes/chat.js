const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const checkToken = require('../Middlewares/checkToken');
const asyncHandler = require('../utils/asyncHandler');
const checkActivate = require('../Middlewares/CheckActivate');

const {getContacts, getMessages} = require("../Controllers/chatControllers")

router.get("/contacts", checkToken, checkActivate, asyncHandler(getContacts))
router.get("/messages", checkToken, checkActivate, asyncHandler(getMessages))


module.exports = router