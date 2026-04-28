const path = require('path');
const bcrypt = require('bcrypt');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const prisma = require('../config/prismaClient');

const SEED_EMAIL_PREFIX = 'filterseed+';
const DEFAULT_PASSWORD = process.env.SEED_TEST_PASSWORD || 'Test1234!';

const toDateString = (offsetDays) => {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    return date.toISOString().slice(0, 10);
};

const usersBlueprint = [
    {
        email: `${SEED_EMAIL_PREFIX}ali@example.com`,
        phone: '0550000001',
        type: 'INDIVIDUAL',
        role: 'USER',
        status: 'ACTIVE',
        profile: {
            kind: 'individual',
            full_Name: 'Ali Benyahia',
            nin: '100000000000000001',
            location: 'Algiers',
        },
        subscriptionTier: 'Starter',
    },
    {
        email: `${SEED_EMAIL_PREFIX}sara@example.com`,
        phone: '0550000002',
        type: 'INDIVIDUAL',
        role: 'USER',
        status: 'ACTIVE',
        profile: {
            kind: 'individual',
            full_Name: 'Sara Boudiaf',
            nin: '100000000000000002',
            location: 'Oran',
        },
        subscriptionTier: 'Pro',
    },
    {
        email: `${SEED_EMAIL_PREFIX}atlas@example.com`,
        phone: '0550000003',
        type: 'BUSINESS',
        role: 'USER',
        status: 'ACTIVE',
        profile: {
            kind: 'business',
            business_Name: 'Atlas Logistics',
            rc_Number: '123456789012',
            form: 'SARL',
            nif: '123456789012345',
            nis: '123456789012345',
            locations: ['Algiers', 'Setif', 'Oran'],
        },
        subscriptionTier: 'Enterprise',
    },
];

const vehiclesBlueprint = [
    {
        plate_Number: '90001-111-16',
        userEmail: `${SEED_EMAIL_PREFIX}ali@example.com`,
        vehicle_Name: 'Small Van',
        type: 'Urban',
        color: 'White',
        year: 2021,
        capacity: 2.5,
        size: 11,
        photo: '/uploads/seed-small-van.jpg',
        status: 'Available',
    },
    {
        plate_Number: '90002-222-16',
        userEmail: `${SEED_EMAIL_PREFIX}sara@example.com`,
        vehicle_Name: 'Refrigerated Truck',
        type: 'Cold Chain',
        color: 'Blue',
        year: 2020,
        capacity: 8,
        size: 29,
        photo: '/uploads/seed-frigo.jpg',
        status: 'Available',
    },
    {
        plate_Number: '90003-333-16',
        userEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`,
        vehicle_Name: 'Semi-trailer',
        type: 'Long Haul',
        color: 'Gray',
        year: 2022,
        capacity: 18,
        size: 45,
        photo: '/uploads/seed-semi.jpg',
        status: 'Available',
    },
];

const shipmentsBlueprint = [
    {
        userEmail: `${SEED_EMAIL_PREFIX}ali@example.com`,
        title: 'Furniture set for office',
        product_Type: 'Furniture',
        possible_Veh: 'Fourgon',
        origin: 'Algiers',
        destination: 'Oran',
        volume: 12,
        weight: 950,
        quantity: 35,
        price: 52000,
        date: toDateString(2),
        time: '09:30',
        priority: 'Normal',
        status: 'In-Stock',
        special_Information: 'Handle with care',
    },
    {
        userEmail: `${SEED_EMAIL_PREFIX}sara@example.com`,
        title: 'Fresh products cold delivery',
        product_Type: 'Perishables / Food',
        possible_Veh: 'Refrigerated Truck',
        origin: 'Oran',
        destination: 'Mostaganem',
        volume: 7,
        weight: 1400,
        quantity: 120,
        price: 68000,
        date: toDateString(1),
        time: '06:45',
        priority: 'High',
        status: 'In-Delivery',
        special_Information: 'Keep temperature below 4C',
    },
    {
        userEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`,
        title: 'Construction materials batch',
        product_Type: 'Construction Materials',
        possible_Veh: 'Dropside Truck',
        origin: 'Setif',
        destination: 'Constantine',
        volume: 18,
        weight: 3200,
        quantity: 200,
        price: 110000,
        date: toDateString(5),
        time: '14:00',
        priority: 'Urgent',
        status: 'Pending',
        special_Information: 'Delivery window between 14:00 and 18:00',
    },
    {
        userEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`,
        title: 'Bulk industrial components',
        product_Type: 'Industrial / Bulk',
        possible_Veh: 'Semi-trailer',
        origin: 'Annaba',
        destination: 'Algiers',
        volume: 28,
        weight: 7800,
        quantity: 400,
        price: 210000,
        date: toDateString(8),
        time: '11:20',
        priority: 'Normal',
        status: 'Delivered',
        special_Information: 'Unloading assistance required',
    },
];

const routesBlueprint = [
    {
        userEmail: `${SEED_EMAIL_PREFIX}ali@example.com`,
        vehiclePlate: '90001-111-16',
        name: 'Algiers Urban Loop',
        origin: 'Algiers',
        destination: 'Blida',
        waypoints: ['Birkhadem', 'Boufarik'],
        region: null,
        date: toDateString(2),
        post_type: 'ORIGIN_DESTINATION',
        date_type: 'DAY',
        interval_start: null,
        interval_end: null,
        status: 'Active',
        more_Information: 'Morning departures available',
    },
    {
        userEmail: `${SEED_EMAIL_PREFIX}sara@example.com`,
        vehiclePlate: '90002-222-16',
        name: 'West Coast Cold Chain',
        origin: 'Oran',
        destination: 'Chlef',
        waypoints: ['Mostaganem'],
        region: null,
        date: toDateString(3),
        post_type: 'ORIGIN_DESTINATION',
        date_type: 'DAY',
        interval_start: null,
        interval_end: null,
        status: 'Pending',
        more_Information: 'Reserved for refrigerated cargo',
    },
    {
        userEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`,
        vehiclePlate: '90003-333-16',
        name: 'East Freight Corridor',
        origin: 'Setif',
        destination: 'Annaba',
        waypoints: ['Mila', 'Guelma'],
        region: null,
        date: null,
        post_type: 'ORIGIN_DESTINATION',
        date_type: 'INTERVAL',
        interval_start: toDateString(4),
        interval_end: toDateString(9),
        status: 'Active',
        more_Information: 'Long-haul route with stops',
    },
];

const cleanupPreviousSeedData = async () => {
    const seedUsers = await prisma.user.findMany({
        where: {
            email: {
                startsWith: SEED_EMAIL_PREFIX,
            },
        },
        select: { id: true },
    });

    if (!seedUsers.length) {
        return;
    }

    const userIds = seedUsers.map((user) => user.id);

    await prisma.notification.deleteMany({ where: { user_ID: { in: userIds } } });
    await prisma.route.deleteMany({ where: { user_ID: { in: userIds } } });
    await prisma.shipment.deleteMany({ where: { user_ID: { in: userIds } } });
    await prisma.subscription.deleteMany({ where: { user_ID: { in: userIds } } });
    await prisma.vehicle.deleteMany({ where: { user_ID: { in: userIds } } });
    await prisma.individual.deleteMany({ where: { user_ID: { in: userIds } } });
    await prisma.business.deleteMany({ where: { user_ID: { in: userIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
};

const createUsers = async () => {
    const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
    const usersByEmail = new Map();

    for (const blueprint of usersBlueprint) {
        const user = await prisma.user.create({
            data: {
                email: blueprint.email,
                password: passwordHash,
                phone: blueprint.phone,
                type: blueprint.type,
                role: blueprint.role,
                status: blueprint.status,
                isVerified: true,
            },
        });

        if (blueprint.profile.kind === 'individual') {
            await prisma.individual.create({
                data: {
                    user_ID: user.id,
                    full_Name: blueprint.profile.full_Name,
                    nin: blueprint.profile.nin,
                    location: blueprint.profile.location,
                },
            });
        }

        if (blueprint.profile.kind === 'business') {
            await prisma.business.create({
                data: {
                    user_ID: user.id,
                    business_Name: blueprint.profile.business_Name,
                    rc_Number: blueprint.profile.rc_Number,
                    form: blueprint.profile.form,
                    nif: blueprint.profile.nif,
                    nis: blueprint.profile.nis,
                    locations: blueprint.profile.locations,
                },
            });
        }

        await prisma.subscription.create({
            data: {
                user_ID: user.id,
                tier: blueprint.subscriptionTier,
                isActive: true,
            },
        });

        usersByEmail.set(blueprint.email, user);
    }

    return usersByEmail;
};

const createVehicles = async (usersByEmail) => {
    for (const blueprint of vehiclesBlueprint) {
        const user = usersByEmail.get(blueprint.userEmail);
        await prisma.vehicle.create({
            data: {
                plate_Number: blueprint.plate_Number,
                vehicle_Name: blueprint.vehicle_Name,
                type: blueprint.type,
                color: blueprint.color,
                year: blueprint.year,
                capacity: blueprint.capacity,
                size: blueprint.size,
                photo: blueprint.photo,
                status: blueprint.status,
                user_ID: user.id,
            },
        });
    }
};

const createShipments = async (usersByEmail) => {
    for (const blueprint of shipmentsBlueprint) {
        const user = usersByEmail.get(blueprint.userEmail);
        await prisma.shipment.create({
            data: {
                user_ID: user.id,
                title: blueprint.title,
                product_Type: blueprint.product_Type,
                possible_Veh: blueprint.possible_Veh,
                origin: blueprint.origin,
                destination: blueprint.destination,
                volume: blueprint.volume,
                weight: blueprint.weight,
                quantity: blueprint.quantity,
                price: blueprint.price,
                date: blueprint.date,
                time: blueprint.time,
                priority: blueprint.priority,
                status: blueprint.status,
                special_Information: blueprint.special_Information,
            },
        });
    }
};

const createRoutes = async (usersByEmail) => {
    for (const blueprint of routesBlueprint) {
        const user = usersByEmail.get(blueprint.userEmail);
        await prisma.route.create({
            data: {
                user_ID: user.id,
                vehicle_plate: blueprint.vehiclePlate,
                name: blueprint.name,
                origin: blueprint.origin,
                destination: blueprint.destination,
                waypoints: blueprint.waypoints,
                region: blueprint.region,
                date: blueprint.date,
                post_type: blueprint.post_type,
                date_type: blueprint.date_type,
                interval_start: blueprint.interval_start,
                interval_end: blueprint.interval_end,
                status: blueprint.status,
                more_Information: blueprint.more_Information,
            },
        });
    }
};

const main = async () => {
    console.log('Cleaning old filter seed data...');
    await cleanupPreviousSeedData();

    console.log('Creating users, profiles, and subscriptions...');
    const usersByEmail = await createUsers();

    console.log('Creating vehicles...');
    await createVehicles(usersByEmail);

    console.log('Creating shipments...');
    await createShipments(usersByEmail);

    console.log('Creating routes...');
    await createRoutes(usersByEmail);

    console.log('Seed complete. Test users:');
    for (const blueprint of usersBlueprint) {
        console.log(`- ${blueprint.email} / ${DEFAULT_PASSWORD}`);
    }
};

main()
    .catch((error) => {
        console.error('Seed failed:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
