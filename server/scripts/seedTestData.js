const path = require('path');
const bcrypt = require('bcrypt');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const prisma = require('../config/prismaClient');

const SEED_EMAIL_PREFIX = 'filterseed+';
const DEFAULT_PASSWORD = process.env.SEED_TEST_PASSWORD || 'Test123456';

const toDateValue = (offsetDays) => {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    return date;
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
    {
        email: `${SEED_EMAIL_PREFIX}karim@example.com`,
        phone: '0550000004',
        type: 'INDIVIDUAL',
        role: 'USER',
        status: 'ACTIVE',
        profile: {
            kind: 'individual',
            full_Name: 'Karim Hadj',
            nin: '100000000000000004',
            location: 'Constantine',
        },
        subscriptionTier: 'Starter',
    },
    {
        email: `${SEED_EMAIL_PREFIX}amina@example.com`,
        phone: '0550000005',
        type: 'INDIVIDUAL',
        role: 'USER',
        status: 'ACTIVE',
        profile: {
            kind: 'individual',
            full_Name: 'Amina Zergui',
            nin: '100000000000000005',
            location: 'Annaba',
        },
        subscriptionTier: 'Pro',
    },
    {
        email: `${SEED_EMAIL_PREFIX}fast@example.com`,
        phone: '0550000006',
        type: 'BUSINESS',
        role: 'USER',
        status: 'ACTIVE',
        profile: {
            kind: 'business',
            business_Name: 'Fast Transport SA',
            rc_Number: '987654321098',
            form: 'SPA',
            nif: '987654321098765',
            nis: '987654321098765',
            locations: ['Oran', 'Mostaganem'],
        },
        subscriptionTier: 'Enterprise',
    },
    {
        email: `${SEED_EMAIL_PREFIX}youssef@example.com`,
        phone: '0550000007',
        type: 'INDIVIDUAL',
        role: 'USER',
        status: 'ACTIVE',
        profile: {
            kind: 'individual',
            full_Name: 'Youssef Kaci',
            nin: '100000000000000007',
            location: 'Blida',
        },
        subscriptionTier: 'Starter',
    },
    {
        email: `${SEED_EMAIL_PREFIX}nadia@example.com`,
        phone: '0550000008',
        type: 'INDIVIDUAL',
        role: 'USER',
        status: 'ACTIVE',
        profile: {
            kind: 'individual',
            full_Name: 'Nadia Merabet',
            nin: '100000000000000008',
            location: 'Setif',
        },
        subscriptionTier: 'Pro',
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
        photo: '/uploads/seed-small-van.jpg',
        status: 'AVAILABLE',
    },
    {
        plate_Number: '90002-222-16',
        userEmail: `${SEED_EMAIL_PREFIX}sara@example.com`,
        vehicle_Name: 'Refrigerated Truck',
        type: 'Cold Chain',
        color: 'Blue',
        year: 2020,
        capacity: 8,
        photo: '/uploads/seed-frigo.jpg',
        status: 'AVAILABLE',
    },
    {
        plate_Number: '90003-333-16',
        userEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`,
        vehicle_Name: 'Semi-trailer',
        type: 'Long Haul',
        color: 'Gray',
        year: 2022,
        capacity: 18,
        photo: '/uploads/seed-semi.jpg',
        status: 'AVAILABLE',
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
        date: toDateValue(2),
        time: '09:30',
        priority: 'Normal',
        status: 'PENDING',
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
        date: toDateValue(1),
        time: '06:45',
        priority: 'High',
        status: 'IN_TRANSIT',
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
        date: toDateValue(5),
        time: '14:00',
        priority: 'Urgent',
        status: 'PENDING',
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
        date: toDateValue(8),
        time: '11:20',
        priority: 'Normal',
        status: 'DELIVERED',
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
        date: toDateValue(2),
        post_type: 'ORIGIN_DESTINATION',
        date_type: 'DAY',
        interval_start: null,
        interval_end: null,
        status: 'SCHEDULED',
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
        date: toDateValue(3),
        post_type: 'ORIGIN_DESTINATION',
        date_type: 'DAY',
        interval_start: null,
        interval_end: null,
        status: 'CANCELLED',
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
        interval_start: toDateValue(4),
        interval_end: toDateValue(9),
        status: 'IN_PROGRESS',
        more_Information: 'Long-haul route with stops',
    },
];

// Chat data - contacts and messages
const contactsBlueprint = [
    // Ali's contacts
    { userEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}sara@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}atlas@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}karim@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}amina@example.com` },
    // Sara's contacts
    { userEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}ali@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}fast@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}nadia@example.com` },
    // Atlas contacts
    { userEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}ali@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}karim@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}amina@example.com` },
    // Karim's contacts
    { userEmail: `${SEED_EMAIL_PREFIX}karim@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}ali@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}karim@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}atlas@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}karim@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}youssef@example.com` },
    // Amina's contacts
    { userEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}ali@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}atlas@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}nadia@example.com` },
    // Fast Transport contacts
    { userEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}sara@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}youssef@example.com` },
    // Youssef's contacts
    { userEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}karim@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}fast@example.com` },
    // Nadia's contacts
    { userEmail: `${SEED_EMAIL_PREFIX}nadia@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}sara@example.com` },
    { userEmail: `${SEED_EMAIL_PREFIX}nadia@example.com`, contactEmail: `${SEED_EMAIL_PREFIX}amina@example.com` },
];

const messagesBlueprint = [
    // Ali <-> Sara conversation (rich history)
    { fromEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, toEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, msg: 'Hi Sara, are you available for a delivery next week?', image: null, offsetHours: -168 },
    { fromEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, toEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, msg: 'Hello Ali! Yes, I have availability. What route?', image: null, offsetHours: -167 },
    { fromEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, toEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, msg: 'From Algiers to Oran, about 500kg of electronics', image: null, offsetHours: -166 },
    { fromEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, toEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, msg: 'Perfect! I can do that. Here is my refrigerated truck.', image: '/uploads/seed-frigo.jpg', offsetHours: -165 },
    { fromEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, toEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, msg: 'Great! Sending the details shortly.', image: null, offsetHours: -164 },
    { fromEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, toEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, msg: null, image: '/uploads/seed-small-van.jpg', offsetHours: -50 },
    { fromEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, toEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, msg: 'Thanks for the photo! Looking good.', image: null, offsetHours: -48 },
    { fromEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, toEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, msg: 'Are we still on for tomorrow?', image: null, offsetHours: -24 },
    { fromEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, toEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, msg: 'Yes, confirmed! 9 AM pickup?', image: null, offsetHours: -23 },
    { fromEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, toEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, msg: 'Perfect, see you then!', image: null, offsetHours: -22 },
    
    // Ali <-> Atlas conversation
    { fromEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, toEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, msg: 'Hello Mr. Ali, Atlas Logistics here. We have a business proposal.', image: null, offsetHours: -120 },
    { fromEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, toEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, msg: 'Hi Atlas team, I am listening.', image: null, offsetHours: -119 },
    { fromEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, toEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, msg: 'We can offer you 15% discount on all long-haul shipments.', image: null, offsetHours: -118 },
    { fromEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, toEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, msg: 'That sounds interesting. Let me discuss with my team.', image: null, offsetHours: -100 },
    { fromEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, toEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, msg: 'Sure, take your time. Here is our fleet overview.', image: '/uploads/seed-semi.jpg', offsetHours: -96 },
    { fromEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, toEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, msg: null, image: '/uploads/1775507137049-277254689.jpg', offsetHours: -12 },
    
    // Ali <-> Karim conversation (short)
    { fromEmail: `${SEED_EMAIL_PREFIX}karim@example.com`, toEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, msg: 'Hey Ali, got your number from Sara.', image: null, offsetHours: -72 },
    { fromEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, toEmail: `${SEED_EMAIL_PREFIX}karim@example.com`, msg: 'Hi Karim! What can I do for you?', image: null, offsetHours: -71 },
    { fromEmail: `${SEED_EMAIL_PREFIX}karim@example.com`, toEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, msg: 'Need a quick transport from Constantine to Algiers. Urgent!', image: null, offsetHours: -70 },
    { fromEmail: `${SEED_EMAIL_PREFIX}ali@example.com`, toEmail: `${SEED_EMAIL_PREFIX}karim@example.com`, msg: 'I can help. What is the cargo?', image: null, offsetHours: -69 },
    
    // Sara <-> Fast Transport conversation
    { fromEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, toEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, msg: 'Ms. Sara, we have a refrigerated cargo opportunity.', image: null, offsetHours: -96 },
    { fromEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, toEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, msg: 'Tell me more about it.', image: null, offsetHours: -94 },
    { fromEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, toEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, msg: 'Oran to Mostaganem, 2 tons of frozen fish, needs -18C.', image: null, offsetHours: -92 },
    { fromEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, toEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, msg: 'I can handle that. When?', image: null, offsetHours: -90 },
    { fromEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, toEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, msg: 'Tomorrow morning 6 AM.', image: null, offsetHours: -88 },
    { fromEmail: `${SEED_EMAIL_PREFIX}sara@example.com`, toEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, msg: 'I am booked then. Sorry!', image: null, offsetHours: -86 },
    
    // Amina <-> Nadia conversation (casual)
    { fromEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, toEmail: `${SEED_EMAIL_PREFIX}nadia@example.com`, msg: 'Hi Nadia! How is the logistics business going?', image: null, offsetHours: -240 },
    { fromEmail: `${SEED_EMAIL_PREFIX}nadia@example.com`, toEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, msg: 'Hey Amina! Going great, just landed a big contract.', image: null, offsetHours: -238 },
    { fromEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, toEmail: `${SEED_EMAIL_PREFIX}nadia@example.com`, msg: 'Congrats! We should celebrate.', image: null, offsetHours: -236 },
    { fromEmail: `${SEED_EMAIL_PREFIX}nadia@example.com`, toEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, msg: 'Absolutely! Coffee next week?', image: null, offsetHours: -234 },
    { fromEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, toEmail: `${SEED_EMAIL_PREFIX}nadia@example.com`, msg: 'Deal! Also, can you recommend a good carrier?', image: null, offsetHours: -232 },
    { fromEmail: `${SEED_EMAIL_PREFIX}nadia@example.com`, toEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, msg: 'Try Atlas Logistics, they are reliable.', image: null, offsetHours: -230 },
    { fromEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, toEmail: `${SEED_EMAIL_PREFIX}nadia@example.com`, msg: 'Thanks! Will contact them.', image: null, offsetHours: -6 },
    
    // Karim <-> Youssef conversation (image heavy)
    { fromEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, toEmail: `${SEED_EMAIL_PREFIX}karim@example.com`, msg: 'Karim, check out this new truck I bought!', image: null, offsetHours: -48 },
    { fromEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, toEmail: `${SEED_EMAIL_PREFIX}karim@example.com`, msg: null, image: '/uploads/1775508223575-325104752.jpg', offsetHours: -48 },
    { fromEmail: `${SEED_EMAIL_PREFIX}karim@example.com`, toEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, msg: 'Wow! Nice ride. What capacity?', image: null, offsetHours: -46 },
    { fromEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, toEmail: `${SEED_EMAIL_PREFIX}karim@example.com`, msg: '5 tons, perfect for city deliveries.', image: '/uploads/1775509657224-406608933.avif', offsetHours: -45 },
    { fromEmail: `${SEED_EMAIL_PREFIX}karim@example.com`, toEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, msg: 'Impressive! Let me know if you need routes.', image: null, offsetHours: -44 },
    
    // Atlas <-> Amina conversation (business)
    { fromEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, toEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, msg: 'Good morning, I am looking for a partner in Annaba.', image: null, offsetHours: -144 },
    { fromEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, toEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, msg: 'Good morning Ms. Amina. We operate there extensively.', image: null, offsetHours: -142 },
    { fromEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, toEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, msg: 'Can you handle 10 weekly shipments?', image: null, offsetHours: -140 },
    { fromEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, toEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, msg: 'Easily. Let us schedule a meeting.', image: null, offsetHours: -138 },
    { fromEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, toEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, msg: 'Tomorrow 2 PM at your office?', image: null, offsetHours: -136 },
    { fromEmail: `${SEED_EMAIL_PREFIX}atlas@example.com`, toEmail: `${SEED_EMAIL_PREFIX}amina@example.com`, msg: 'Perfect. See you then!', image: null, offsetHours: -134 },
    
    // Fast <-> Youssef conversation
    { fromEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, toEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, msg: 'Mr. Youssef, we need a driver for Friday.', image: null, offsetHours: -60 },
    { fromEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, toEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, msg: 'I am available. What route?', image: null, offsetHours: -58 },
    { fromEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, toEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, msg: 'Oran to Mostaganem return trip.', image: null, offsetHours: -56 },
    { fromEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, toEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, msg: 'I will take it. Rate?', image: null, offsetHours: -55 },
    { fromEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, toEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, msg: '8000 DZD for the day.', image: null, offsetHours: -54 },
    { fromEmail: `${SEED_EMAIL_PREFIX}youssef@example.com`, toEmail: `${SEED_EMAIL_PREFIX}fast@example.com`, msg: 'Deal! Send me the details.', image: null, offsetHours: -52 },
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

    // Delete chat data first (messages and contacts)
    await prisma.message.deleteMany({
        where: {
            OR: [
                { fromUser: { in: userIds } },
                { toUser: { in: userIds } }
            ]
        }
    });
    await prisma.contact.deleteMany({
        where: {
            OR: [
                { user: { in: userIds } },
                { contactOf: { in: userIds } }
            ]
        }
    });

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

const createContacts = async (usersByEmail) => {
    for (const blueprint of contactsBlueprint) {
        const user = usersByEmail.get(blueprint.userEmail);
        const contactUser = usersByEmail.get(blueprint.contactEmail);
        
        if (!user || !contactUser) {
            console.warn(`Skipping contact: user not found for ${blueprint.userEmail} -> ${blueprint.contactEmail}`);
            continue;
        }

        // Check if contact already exists to avoid duplicates
        const existingContact = await prisma.contact.findUnique({
            where: {
                user_contactOf: {
                    user: user.id,
                    contactOf: contactUser.id
                }
            }
        });

        if (!existingContact) {
            await prisma.contact.create({
                data: {
                    user: user.id,
                    contactOf: contactUser.id,
                },
            });
        }
    }
};

const createMessages = async (usersByEmail) => {
    for (const blueprint of messagesBlueprint) {
        const fromUser = usersByEmail.get(blueprint.fromEmail);
        const toUser = usersByEmail.get(blueprint.toEmail);
        
        if (!fromUser || !toUser) {
            console.warn(`Skipping message: user not found`);
            continue;
        }

        const createdAt = new Date();
        createdAt.setHours(createdAt.getHours() + blueprint.offsetHours);

        await prisma.message.create({
            data: {
                from: { connect: { id: fromUser.id } },
                to: { connect: { id: toUser.id } },
                msg: blueprint.msg,
                image: blueprint.image,
                createdAt: createdAt,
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

    console.log('Creating contacts...');
    await createContacts(usersByEmail);

    console.log('Creating messages...');
    await createMessages(usersByEmail);

    console.log('\n✅ Seed complete!');
    console.log('\n📧 Test Users (login with email/password):');
    for (const blueprint of usersBlueprint) {
        console.log(`   ${blueprint.email} / ${DEFAULT_PASSWORD}`);
    }
    console.log(`\n💬 Chat Data Created:`);
    console.log(`   - ${contactsBlueprint.length} contacts`);
    console.log(`   - ${messagesBlueprint.length} messages across multiple conversations`);
    console.log(`\n🔑 Ali's account has the most conversations for testing.`);
};

main()
    .catch((error) => {
        console.error('Seed failed:', error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
