require("dotenv").config();

const { validateEnvironment } = require("./config/environment");
const { connectDatabase } = require("./config/database");
const app = require("./app");

async function start() {
  const config = validateEnvironment(process.env);
  await connectDatabase(config.mongodbUri);

  app.listen(config.port, () => {
    console.log(`JobTrackr API listening on port ${config.port}`);
  });
}

start().catch((error) => {
  console.error(`JobTrackr API startup failed: ${error.message}`);
  process.exitCode = 1;
});
