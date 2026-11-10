const { MongoClient } = require('mongodb');

let client;

const getConnectionString = () => {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  const password = encodeURIComponent(process.env.MONGO_PASSWORD);
  const isLocal = process.env.IS_LOCAL === 'true';
  
  if (isLocal) {
    return `mongodb://root:${password}@mongodb:27017`;
  } else {
    return `mongodb://root:${password}@mongodb.default.svc.cluster.local:27017`;
  }
};

const connect = async () => {
  if (!client) client = new MongoClient(getConnectionString());
  await client.connect();
  return process.env.MONGODB_URI ? client.db() : client.db('days-since');
};

const close = async () => {
  if (client) {
    await client.close();
    client = null;
    console.log('MongoDB connection closed');
  }
};

module.exports = { connect, close };
