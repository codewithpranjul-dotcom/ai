const express = require("express");
const router = express.Router();
const pool = require("./db");

router.get("/", async (req, res) => {

    console.log("Session ID: ", req.sessionID);
    console.log("Session data: ", req.session);
    console.log("User ID: ", req.session.userId);
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                loggedin: false,
                messsage: "Not logged in !"
            });
        }
        const result = await pool.query(
            `SELECT id, name, username, email FROM users WHERE id = $1`,
            [req.session.userId]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                loggedin: false
            });
        }
        res.status(200).json({
            loggedin: true,
            user: result.rows[0]
        });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Couldn't check session !"
        });
    }
});

module.exports = router;