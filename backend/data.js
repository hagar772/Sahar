/* Owner: P2 -- seed data for the Destination collection */

// The 3 fixed packages. Every destination uses exactly one of them,
// with the same price (EGP per person) and number of nights.
// "includes" is the same for every destination of a package, so the
// booking page can group destinations by package and show one card each.
const PACKAGES = {
    'Stargazer Night': {
        price: 1800,
        duration: 1,
        includes: ['Desert camp & dinner', 'Guided constellation tour', 'Telescope session'],
    },
    'Milky Way Escape': {
        price: 3400,
        duration: 2,
        includes: ['Everything in Stargazer Night', '4x4 dune safari', 'Astrophotography workshop'],
    },
    'Deep Sky Expedition': {
        price: 5600,
        duration: 4,
        includes: ['Private astronomer guide', 'Premium tents', 'All meals & transfers'],
    },
};

function make(title, category, pkg, image, description, featured) {
    const p = PACKAGES[pkg];
    return {
        title,
        description,
        category,
        price: p.price,
        duration: p.duration,
        package: pkg,
        image,
        includes: p.includes.slice(),
        featured: !!featured,
    };
}

const destinations = [
    // --- the 4 destinations that were hand-written on the listing page (same data) ---
    make('Bahariya Oasis', 'oasis', 'Stargazer Night', '/images/destinations/bahariya.jpg',
        'A close desert camp with wide open skies. The easiest first trip from Cairo.', true),
    make('White Desert', 'desert', 'Milky Way Escape', '/images/destinations/white-desert.jpg',
        'Chalk rock formations, dune safaris and the Milky Way overhead.', true),
    make('Siwa Oasis', 'oasis', 'Deep Sky Expedition', '/images/destinations/siwa.jpg',
        'Palm groves and salt lakes far from city light, with a private astronomer guide.', true),
    make('Farafra', 'desert', 'Deep Sky Expedition', '/images/destinations/farafra.jpg',
        'A quiet desert stop with some of the darkest skies on the route.', true),

    // --- new destinations (images re-used from /images) ---
    make('Great Sand Sea', 'desert', 'Deep Sky Expedition', '/images/sunset.jpg',
        'Endless dunes in the far western desert. Watch the sunset turn gold, then the stars take over.', true),
    make('Black Desert', 'desert', 'Stargazer Night', '/images/stargazing.jpg',
        'Dark volcanic hills near Bahariya. A short night trip with a very clear view of the sky.', false),
    make('Wadi El Rayan', 'desert', 'Stargazer Night', '/images/camping.jpg',
        'Dunes, lakes and quiet camps in Fayoum, a short drive from Cairo.', false),
    make('Dakhla Oasis', 'oasis', 'Milky Way Escape', '/images/telescope.jpg',
        'Old mud-brick villages and hot springs, with telescope sessions after dark.', false),
    make('Kharga Oasis', 'oasis', 'Milky Way Escape', '/images/hero.jpg',
        'The largest oasis of the Western Desert, with wide horizons and low light pollution.', false),
    make('Gilf Kebir', 'desert', 'Deep Sky Expedition', '/images/why-us.jpg',
        'A remote sandstone plateau in the south-west. Very few people, and some of the darkest skies in Egypt.', false),
];

module.exports = { PACKAGES, destinations };