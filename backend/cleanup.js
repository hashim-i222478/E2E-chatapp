const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, './.env') });

async function cleanup() {
  try {
    console.log('[CLEANUP] Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('[CLEANUP] Connected to MongoDB');

    // Clean up Users collection
    console.log('[CLEANUP] Cleaning users collection...');
    await mongoose.connection.collection('users').deleteMany({});
    console.log('[CLEANUP] Users collection cleaned');

    // Clean up KeyExchange collection
    console.log('[CLEANUP] Cleaning keyexchanges collection...');
    await mongoose.connection.collection('keyexchanges').deleteMany({});
    console.log('[CLEANUP] KeyExchange collection cleaned');

    // Clean up SessionKey collection
    console.log('[CLEANUP] Cleaning sessionkeys collection...');
    await mongoose.connection.collection('sessionkeys').deleteMany({});
    console.log('[CLEANUP] SessionKey collection cleaned');

    // Drop old indexes if they exist
    console.log('[CLEANUP] Dropping old indexes...');
    try {
      await mongoose.connection.collection('users').dropIndex('email_1');
      console.log('[CLEANUP] Dropped email index');
    } catch (err) {
      console.log('[CLEANUP] Email index not found (expected)');
    }

    // Drop KeyExchange indexes
    try {
      await mongoose.connection.collection('keyexchanges').dropAllIndexes();
      console.log('[CLEANUP] Dropped all KeyExchange indexes');
    } catch (err) {
      console.log('[CLEANUP] KeyExchange indexes not found (expected)');
    }

    // Drop SessionKey indexes
    try {
      await mongoose.connection.collection('sessionkeys').dropAllIndexes();
      console.log('[CLEANUP] Dropped all SessionKey indexes');
    } catch (err) {
      console.log('[CLEANUP] SessionKey indexes not found (expected)');
    }

    console.log('[CLEANUP] ✓ All collections cleaned successfully!');
    console.log('[CLEANUP] Ready to start fresh with new data.');
    process.exit(0);
  } catch (error) {
    console.error('[CLEANUP] Error:', error.message);
    process.exit(1);
  }
}

cleanup();
