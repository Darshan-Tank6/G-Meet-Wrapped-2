// server.js
require("dotenv").config();
const express = require("express");
const path = require("path");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const passport = require("passport");
const bodyParser = require("body-parser");

const { connectToDb } = require("./db");
connectToDb(); // connect to MongoDB

// import passport config (defines strategy and serialization)
require("./auth");

const app = express();

// view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// static + body parsing
app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());

// session (stored in Mongo)
app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 }, // 1 day
  })
);

// passport
app.use(passport.initialize());
app.use(passport.session());

// start scheduler (after DB connected)
require("./scheduler").startScheduler();

// routes
const apiRoutes = require("./routes/api");
const pageRoutes = require("./routes/pages");
const authRoutes = require("./routes/auth");

// mount auth (auth routes are public)
app.use("/auth", authRoutes);

// protect following routes
function ensureAuth(req, res, next) {
  if (req.isAuthenticated && req.isAuthenticated()) return next();
  // redirect to google login
  return res.redirect("/auth/google");
}

// pages + apis protected
app.use("/api", ensureAuth, apiRoutes);
app.use("/", ensureAuth, pageRoutes);

// root redirect to meetings or login
app.get("/", (req, res) => {
  if (req.isAuthenticated && req.isAuthenticated())
    return res.redirect("/meetings");
  return res.redirect("/auth/google");
});

module.exports = app;
