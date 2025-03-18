import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import cookieParser from "cookie-parser";
import session from "express-session";
import { connectDB } from "./app/config/dBConfig.js";
import passport from "./app/config/googleAuth.js";
// import authRoutes from "./app/routes/authRoutes.js";
import routes from "./app/routes/index.js";

dotenv.config();
const app = express();


const port = process.env.PORT || 5050;
const host = process.env.HOST || "localhost";




app.use(cors({ 
  origin: "http://localhost:3000", 
  credentials: true 
  }));



app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));



app.use(cookieParser());
app.use(session({ secret: process.env.JWT_SECRET, resave: false, saveUninitialized: false }));
app.use(passport.initialize());
app.use(passport.session());

app.use(routes);

app.get("/", (req, res) => {

    return res.status(200).send({
      error: false,
      message: "Welcome To Dripify.IO",
    });
  });

connectDB().then(() => {
  app.listen(port, () => {
    console.log(`🚀 Server running at http://${host}:${port}`);
  });
});
