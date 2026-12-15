const express = require("express");
const path = require("path");
const router = express.Router();
const pool = require("./db");
const bcrypt = require("bcrypt");

router.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontened/login.html"));
});

router.post("/", async (req, res) => {
    try{

        const { username, password } = req.body;
        if (typeof username !== "string" || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid Input format"
            })
        }
        if (!username.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required !"
            });
        }
        const normalusername = username.trim().toLowerCase();
        const existuser = await pool.query(`
        SELECT id, password FROM users WHERE username = $1`,
            [normalusername]);
        if (existuser.rows.length === 0) {
            return res.status(401).json({
                success: false,
                field: "username",
                message: "Username not found !"
            });
        }
        const user = existuser.rows[0];
        const match = await bcrypt.compare(password, user.password);
    
        if (!match) {
            return res.status(401).json({
                success: false,
                message: "Incorrect password ",
                field: "password"
            });
        }
        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    success: false,
                    message: "Login successful but, session creation failed !"
                });
            }
            req.session.userId = user.id
            req.session.save((error) => {
                if (error) {
                    return res.status(500).json({
                        success: false,
                        message: "Login successful but, session saving failed !"
                    });
                }
                res.status(200).json({
                    success: true,
                    message: "Login Successful",
                    user: user
                });
            })
        });
    }
    catch(error){
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Login failed !"
        });
    }

})
module.exports = router;