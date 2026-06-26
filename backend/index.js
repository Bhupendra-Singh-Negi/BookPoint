import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";

// import routers
import authRouter from "./routes/auth.route.js";
import cookieParser from "cookie-parser";

const port = process.env.PORT || 5000;
const app = express();

// middleware
app.use(
  cors({
    origin: "http://localhost:5000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser())

// db

connectDB()

// routers
app.use("/api/auth",authRouter)

app.get("/", (req, res) => {
  res.send("hello from Book Point");
});

app.listen(port, () => console.log(`server is running ${port}`));
