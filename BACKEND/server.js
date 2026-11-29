import app from "./src/app.js";
import connectToDb from "./src/config/db.js";
import { config } from "./src/config/config.js";

process.on("unhandledRejection", (err) => {
  console.log("Unhandled rejection:", err);
});

const start = async () => {
  try {
    await connectToDb();
    app.listen(config.PORT, () => {
      console.log(`Server is live on port ${config.PORT}`);
    });
  } catch (err) {
    console.log("Error in starting the server", err.message);
    process.exit(1);
  }
};

start();


// this whole code is written for starting the backend of the server for the firsy time.
