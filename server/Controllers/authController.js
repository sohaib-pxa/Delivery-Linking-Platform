const { validationResult } = require('express-validator');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { StatusCodes } = require('http-status-codes');
const prisma = require('../config/prismaClient');
const AppError = require('../utils/AppError');
const { sendverificationemail } = require('../mailtrap/emails.js');
const createNotifs = require('../utils/createNotifs');

const register = async (req, res, next) => {
    // Validate incoming fields
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        throw new AppError(
            'Validation failed',
            StatusCodes.BAD_REQUEST,
            'VALIDATION_ERROR'
        );
    }

    const { email, password, phone, type, role } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
        where: { email: email },
        select: { id: true },
    });

    if (existingUser) {
        throw new AppError(
            'User with this email already exists',
            StatusCodes.CONFLICT,
            'USER_EXISTS'
        );
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create verification token (6-digit random number) - generated server-side
    const verificationToken = Math.floor(
        100000 + Math.random() * 900000
    ).toString();
    const verificationTokenExpires = new Date(Date.now() + 1 * 60 * 60 * 1000); // 24 hours
    console.log('Generated verification token:', verificationToken); // Log the token for debugging
    // Save user in DB - try-catch for database-specific errors
    let user;
    try {
        user = await prisma.user.create({
            data: {
                email: email,
                password: hashedPassword,
                phone: phone,
                type: type,
                role: role || 'USER',
                status: 'ACTIVE',
                verificationToken: verificationToken,
                verificationTokenExpires: verificationTokenExpires,
            },
        });
    } catch (error) {
        console.error('Full error object:', JSON.stringify(error, null, 2)); // ADD THIS
        console.error('Error message:', error.message);
        console.error('Error code:', error.code);
        if (error.code === 'P2002') {
            throw new AppError(
                'Email already exists in database',
                StatusCodes.CONFLICT,
                'DUPLICATE_EMAIL'
            );
        }
        throw new AppError(
            'Failed to create user',
            StatusCodes.INTERNAL_SERVER_ERROR,
            'USER_CREATION_ERROR'
        );
    }

    let emailSent = true;
    let emailError = null;

    // Send verification email AFTER user creation.
    // In non-production, allow signup to continue even if SMTP delivery fails.
    try {
        await sendverificationemail(email, verificationToken);
    } catch (err) {
        emailSent = false;
        emailError = String(err?.message || 'Failed to send verification email');

        if (process.env.NODE_ENV === 'production') {
            throw new AppError(
                'Could not send verification email. Please try again.',
                StatusCodes.INTERNAL_SERVER_ERROR,
                'EMAIL_SEND_FAILED'
            );
        }

        console.warn('[DEV] Verification email failed:', emailError);
    }

    await createNotifs(
        user.id,
        'Account Created',
        'Account Created Successfully',
        'account',
        undefined,
        undefined
    )

    // Sign JWT for login
    const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    res.status(StatusCodes.CREATED).json({
        success: true,
        msg: 'Registration successful. Check your email to verify.',
        emailSent,
        token,
        user: {
            id: user.id,
            email: user.email,
            phone: user.phone,
            type: user.type,
            role: user.role,
            isVerified: user.isVerified,
        },
        ...(process.env.NODE_ENV !== 'production'
            ? {
                devVerificationCode: verificationToken,
                ...(emailError ? { emailError } : {}),
            }
            : {}),
    });
};
const login = async (req, res, next) => {
    const { email, password } = req.body;

    // Find user in DB
    const user = await prisma.user.findUnique({
        where: { email: email },
        select: {
            id: true,
            email: true,
            password: true,
            phone: true,
            type: true,
            role: true,
            isVerified: true,
        },
    });

    if (!user) {
        throw new AppError(
            'No account found with this email',
            StatusCodes.NOT_FOUND,
            'USER_NOT_FOUND'
        );
    }

    // Compare password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
        throw new AppError(
            'Invalid credentials',
            StatusCodes.UNAUTHORIZED,
            'WRONG_PASSWORD'
        );
    }

    // Sign JWT
    const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    res.status(StatusCodes.OK).json({
        success: true,
        msg: `Welcome back, ${user.email}`,
        token,
        user: {
            id: user.id,
            email: user.email,
            phone: user.phone,
            type: user.type,
            role: user.role,
            isVerified: user.isVerified,
        },
    });
};

const IndividualProfile = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        throw new AppError(
            'Validation failed',
            StatusCodes.BAD_REQUEST,
            'VALIDATION_ERROR'
        );
    }

    const userId = req.user.id;
    const { full_Name, nin, location, photo } = req.body;

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, type: true },
    });

    if (!user) {
        throw new AppError(
            'User not found',
            StatusCodes.NOT_FOUND,
            'USER_NOT_FOUND'
        );
    }

    if (user.type !== 'INDIVIDUAL') {
        throw new AppError(
            'This account is not an individual account',
            StatusCodes.BAD_REQUEST,
            'TYPE_MISMATCH'
        );
    }

    const existing = await prisma.individual.findUnique({
        where: { user_ID: userId },
        select: { user_ID: true },
    });

    if (existing) {
        throw new AppError(
            'Individual profile already exists',
            StatusCodes.CONFLICT,
            'PROFILE_EXISTS'
        );
    }

    const [profile] = await prisma.$transaction([
        prisma.individual.create({
            data: {
                user_ID: userId,
                full_Name,
                nin,
                location,
            },
        }),
        prisma.user.update({
            where: { id: userId },
            data: {
                ...(photo ? { profile_Photo: String(photo).trim() } : {}),
            },
        }),
    ]);

    await createNotifs(
        userId,
        'Individual Profile Created',
        'Individual Profile Created Successfully',
        'account',
        undefined,
        undefined
    )

    res.status(StatusCodes.CREATED).json({
        success: true,
        msg: 'Individual profile created successfully',
        data: profile,
    });
};

const BusinessProfile = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        throw new AppError(
            'Validation failed',
            StatusCodes.BAD_REQUEST,
            'VALIDATION_ERROR'
        );
    }

    const userId = req.user.id;
    const { business_Name, rc_Number, form, nif, nis, locations, photo } = req.body;

    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, type: true },
    });

    if (!user) {
        throw new AppError(
            'User not found',
            StatusCodes.NOT_FOUND,
            'USER_NOT_FOUND'
        );
    }

    if (user.type !== 'BUSINESS') {
        throw new AppError(
            'This account is not a business account',
            StatusCodes.BAD_REQUEST,
            'TYPE_MISMATCH'
        );
    }

    const existing = await prisma.business.findUnique({
        where: { user_ID: userId },
        select: { user_ID: true },
    });

    if (existing) {
        throw new AppError(
            'Business profile already exists',
            StatusCodes.CONFLICT,
            'PROFILE_EXISTS'
        );
    }

    const [profile] = await prisma.$transaction([
        prisma.business.create({
            data: {
                user_ID: userId,
                business_Name,
                rc_Number,
                form,
                nif: String(nif).trim(),
                nis: String(nis).trim(),
                locations,
            },
        }),
        prisma.user.update({
            where: { id: userId },
            data: {
                ...(photo ? { profile_Photo: String(photo).trim() } : {}),
            },
        }),
    ]);

    await createNotifs(
        userId,
        'Business Profile Created',
        'Business Profile Created Successfully',
        'account',
        undefined,
        undefined
    )

    res.status(StatusCodes.CREATED).json({
        success: true,
        msg: 'Business profile created successfully',
        data: profile,
    });
};

const logout = async (req, res, next) => {
    try {
        // Clear the JWT token from the client side by sending a response
        // Note: JWT tokens are stateless, so logout is handled on the client side
        // by deleting the token from local storage/cookies

        res.status(StatusCodes.OK).json({
            success: true,
            msg: 'Logout successful',
            token: null,
        });
    } catch (error) {
        throw new AppError(
            'Logout failed',
            StatusCodes.INTERNAL_SERVER_ERROR,
            'LOGOUT_ERROR'
        );
    }
};

const updateProfile = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        throw new AppError(
            'Validation failed',
            StatusCodes.BAD_REQUEST,
            'VALIDATION_ERROR'
        );
    }

    const {
        user: { id, type, email, ...userData } = {},
        profile: { user_ID, ...profileData } = {},
    } = req.body;

    if (id !== req.user.id) {
        throw new AppError(
            'Not authorized to update this Profile',
            StatusCodes.FORBIDDEN,
            'FORBIDDEN'
        );
    }

    const user = await prisma.user.findUnique({
        where: { id: id },
    });

    if (!user) {
        throw new AppError(
            'User not found',
            StatusCodes.NOT_FOUND,
            'USER_NOT_FOUND'
        );
    }

    if (user.type !== type) {
        throw new AppError(
            'Type Mismatch',
            StatusCodes.BAD_REQUEST,
            'TYPE_MISMATCH'
        );
    }

    const updateUser = await prisma.user.update({
        where: { id: id },
        data: userData,
    });

    if (user.type === 'INDIVIDUAL') {
        const indProfile = await prisma.individual.findUnique({
            where: { user_ID: id },
        });

        if (!indProfile) {
            throw new AppError(
                'No Profile with this ID',
                StatusCodes.NOT_FOUND,
                'PROFILE_NOT_FOUND'
            );
        }

        const updateProfile = await prisma.individual.update({
            where: { user_ID: id },
            data: profileData,
        });

        await createNotifs(
            id,
            'Profile Updated',
            'Profile Updated Successfully',
            'account',
            undefined,
            undefined
        )

        res.status(StatusCodes.OK).json({
            msg: 'Profile Data Updated Successfully',
            data: { user: updateUser, profile: updateProfile },
        });
    } else if (user.type === 'BUSINESS') {
        const busProfile = await prisma.business.findUnique({
            where: { user_ID: id },
        });

        if (!busProfile) {
            throw new AppError(
                'No Profile with this ID',
                StatusCodes.NOT_FOUND,
                'PROFILE_NOT_FOUND'
            );
        }

        const updateProfile = await prisma.business.update({
            where: { user_ID: id },
            data: profileData,
        });

        await createNotifs(
            id,
            'Profile Updated',
            'Profile Updated Successfully',
            'account',
            undefined,
            undefined
        )

        res.status(StatusCodes.OK).json({
            msg: 'Profile Data Updated Successfully',
            data: { user: updateUser, profile: updateProfile },
        });
    }
};

const verifyEmail = async (req, res, next) => {
    try {
        const { code } = req.body;

        if (!code) {
            throw new AppError(
                'Verification code is required',
                StatusCodes.BAD_REQUEST,
                'MISSING_CODE'
            );
        }

        const user = await prisma.user.findFirst({
            where: {
                verificationToken: code,
                verificationTokenExpires: {
                    gt: new Date(),
                },
            },
        });

        if (!user) {
            throw new AppError(
                'Invalid or expired verification code',
                StatusCodes.BAD_REQUEST,
                'INVALID_CODE'
            );
        }

        const { id } = user;

        await prisma.user.update({
            where: { id },
            data: {
                isVerified: true,
                verificationToken: null,
                verificationTokenExpires: null,
            },
        });

        await createNotifs(
            id,
            'Email Verified',
            'Email Verified Successfully',
            'account',
            undefined,
            undefined
        )

        res.status(StatusCodes.OK).json({
            success: true,
            msg: 'Email verified successfully',
        });
    } catch (error) {
        throw error;
    }
};

const resendVerification = async (req, res, next) => {
    const { email } = req.body;

    if (!email) {
        throw new AppError(
            'Email is required',
            StatusCodes.BAD_REQUEST,
            'MISSING_EMAIL'
        );
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
        throw new AppError(
            'No account found with this email',
            StatusCodes.NOT_FOUND,
            'USER_NOT_FOUND'
        );
    }

    if (user.isVerified) {
        return res.status(StatusCodes.OK).json({
            success: true,
            msg: 'This account is already verified.',
        });
    }

    const verificationToken = Math.floor(
        100000 + Math.random() * 900000
    ).toString();
    const verificationTokenExpires = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.user.update({
        where: { id: user.id },
        data: {
            verificationToken,
            verificationTokenExpires,
        },
    });

    let emailSent = true;
    let emailError = null;

    try {
        await sendverificationemail(email, verificationToken);
    } catch (err) {
        emailSent = false;
        emailError = String(err?.message || 'Failed to send verification email');

        if (process.env.NODE_ENV === 'production') {
            throw new AppError(
                'Could not resend verification email. Please try again.',
                StatusCodes.INTERNAL_SERVER_ERROR,
                'EMAIL_SEND_FAILED'
            );
        }

        console.warn('[DEV] Resend verification email failed:', emailError);
    }

    res.status(StatusCodes.OK).json({
        success: true,
        msg: emailSent
            ? 'Verification code resent successfully.'
            : 'Verification email could not be delivered. Use the dev code.',
        emailSent,
        ...(process.env.NODE_ENV !== 'production'
            ? {
                devVerificationCode: verificationToken,
                ...(emailError ? { emailError } : {}),
            }
            : {}),
    });
};

module.exports = {
    register,
    login,
    IndividualProfile,
    BusinessProfile,
    logout,
    updateProfile,
    verifyEmail,
    resendVerification,
};
