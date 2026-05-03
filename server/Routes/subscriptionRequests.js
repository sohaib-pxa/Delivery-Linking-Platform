const router = require("express").Router();
const asyncHandler = require("../utils/asyncHandler");
const checkToken = require("../Middlewares/checkToken");
const checkAdmin = require("../Middlewares/checkPermissions");
const requireProfile = require("../Middlewares/requireProfile");
const { check } = require('express-validator');

const {
    createRequest,
    listRequests,
    getMyRequest,
    acceptRequest,
    rejectRequest,
    refreshSubscription,
} = require("../Controllers/subscriptionRequestController");

// User: create a subscription request
router.post(
    '/',
    checkToken,
    requireProfile,
    [
        check('tier', 'Tier must be INDIVIDUAL or BUSINESS').isIn(['INDIVIDUAL', 'BUSINESS']),
    ],
    asyncHandler(createRequest)
);

// User: get own latest request
router.get('/me', checkToken, asyncHandler(getMyRequest));

// Admin: list all requests (optional ?status= filter)
router.get('/', checkToken, checkAdmin, asyncHandler(listRequests));

// Admin: accept a request
router.patch('/:id/accept', checkToken, checkAdmin, asyncHandler(acceptRequest));

// Admin: reject a request
router.patch('/:id/reject', checkToken, checkAdmin, asyncHandler(rejectRequest));

// Admin: refresh a subscription (reset dates and counters)
router.patch('/refresh/:id', checkToken, checkAdmin, asyncHandler(refreshSubscription));

module.exports = router;
