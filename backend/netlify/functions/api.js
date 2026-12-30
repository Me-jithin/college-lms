const serverless = require("serverless-http");
const { app, connectDB } = require("../../app");

const serverlessHandler = serverless(app);

exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;
  await connectDB();
  return serverlessHandler(event, context);
};
