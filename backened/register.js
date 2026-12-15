const express = require("express");
const path = require("path");
const app = express();
const router = express.Router();
const pool = require("./db");
const bcrypt = require("bcrypt");
const session = require("express-session");

app.use(express.json());

router.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontened/create.html"));
});

router.post("/", async (req, res) => {
    try {
        const { username, email, password, name } = req.body;
        if (!username || !email || !password || !name) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }
        if (password.length < 8) {
            return res.status(400).json({
                field: "password",
                success: false,
                message: "Password must be at least 8 characters long"
            });
        }
        if (username.trim().length < 3) {
            return res.status(400).json({
                field: "username",
                success: false,
                message: "Username must be at least 3 characters long"
            });
        }
        const normalusername = username.trim().toLowerCase();
        const normalemail = email.trim().toLowerCase();
        const existusername = await pool.query(
            "SELECT id FROM users WHERE username = $1",
            [normalusername]
        );
        const existemail = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [normalemail]
        );
        if (existusername.rows.length > 0) {
            return res.status(409).json({
                field: "username",
                success: false,
                message: "Username already exists"
            });
        }
        if (existemail.rows.length > 0) {
            return res.status(409).json({
                field: "email",
                success: false,
                message: "Email already exists"
            });
        }
        const hashedpassword = await bcrypt.hash(password, 12);
        const result = await pool.query(
            `INSERT INTO users (username, email, password, name)
             VALUES ($1, $2, $3, $4)
             RETURNING id, username, email, name`,
            [normalusername, normalemail, hashedpassword, name]
        );
        const user = result.rows[0];

        req.session.regenerate((error) => {
            if (error) {
                console.log(error);
                return res.status(500).json({
                    success: false,
                    message: "Account created but, session creation failed !"
                });
            }
            req.session.userId = user.id;

            req.session.save((error) => {
                if (error) {
                    console.log(error);
                    return res.status(500).json({
                        success: false,
                        message: "Account created but, saving session failed !"
                    });
                }
                res.status(201).json({
                    success: true,
                    message: "Registration Successful !",
                    user: user
                });
            });
        })
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Registration failed !"
        });
    }
})
module.exports = router;