const mongoose = require('mongoose');

async function connectMongo(uri) {
  try {
    await mongoose.connect(uri, { dbName: 'ecommerce' });
    console.log('✅ Conectado a MongoDB');
  } catch (err) {
    console.error('❌ Error conectando a MongoDB:', err.message);
    process.exit(1);  
    
  }
}

module.exports = { connectMongo };
