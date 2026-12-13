/* Owner: P2 -- clears the Destination collection and inserts the seed data */
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// .env can be in backend/ (next to .env.example) or in the repo root
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const Destination = require('./models/Destination');
const { destinations } = require('./data');

async function seed() {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is missing. Copy .env.example to .env and set it.');
    }
    await mongoose.connect(process.env.MONGO_URI);

    await Destination.deleteMany({});
    const created = await Destination.insertMany(destinations);

    const featured = created.filter(function (d) { return d.featured; }).length;
    console.log('Seeded ' + created.length + ' destinations (' + featured + ' featured).');
}

seed()
    .then(function () { return mongoose.disconnect(); })
    .catch(function (err) {
        console.error('Seed failed:', err.message);
        return mongoose.disconnect().finally(function () { process.exit(1); });
    });