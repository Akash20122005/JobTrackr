const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;

beforeAll(async () => {
  process.env.NODE_ENV = "test";
  process.env.JWT_SECRET = "test-only-secret-that-is-at-least-32-characters";
  process.env.CLIENT_ORIGIN = "http://localhost:5173";

  if (process.env.MONGODB_TEST_URI) {
    const databaseName = new URL(process.env.MONGODB_TEST_URI).pathname.slice(1);
    if (!databaseName.toLowerCase().includes("test")) {
      throw new Error("MONGODB_TEST_URI must use a database name containing 'test'");
    }
    process.env.MONGODB_URI = process.env.MONGODB_TEST_URI;
    await mongoose.connect(process.env.MONGODB_TEST_URI);
  } else {
    mongoServer = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongoServer.getUri();
    await mongoose.connect(process.env.MONGODB_URI);
  }
}, 60000);

beforeEach(async () => {
  const collections = mongoose.connection.collections;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({})),
  );
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});
