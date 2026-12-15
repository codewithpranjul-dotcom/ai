// const express = require("express");
// const session = require("express-session");
// const pgSession = require("connect-pg-simple")(session);
// const app = express();
// const pool = require("./db");
// require("dotenv").config();
// app.use(express.json());



// const sessionMiddleware = session({
//     name: "context.sid",
//     secret: process.env.SESSION_SECRET,
//     resave: false,
//     saveUninitialized: false,
//     rolling: true,
//     store: new pgSession({
//         pool: pool,
//         tableName: "session",
//         createTableIfMissing: true,
//         ttl: 30 * 365 * 24 * 60 * 60
//     }),
//     cookie: {
//         maxAge: 30 * 365 * 24 * 60 * 60 * 1000,
//         secure: process.env.NODE_ENV === "production",
//         httpOnly: true,
//         sameSite: "lax"
//     }
// });

// module.exports = sessionMiddleware;

const session = require("express-session");
const pgSession = require("connect-pg-simple")(session);

require("dotenv").config();

const pool = require("./db");

if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing from .env");
}

const sessionMiddleware = session({
    name: "context.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,

    store: new pgSession({
        pool: pool,
        tableName: "session",
        createTableIfMissing: true,
        ttl: 30 * 365 * 24 * 60 * 60
    }),

    cookie: {
        maxAge: 30 * 365 * 24 * 60 * 60 * 1000,
        secure: false,
        httpOnly: true,
        sameSite: "lax"
    }
});

module.exports = sessionMiddleware;