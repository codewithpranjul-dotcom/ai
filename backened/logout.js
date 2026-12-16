const express = require("express");
const router = express.Router();
const pool = require("./db");

router.post("/", async (req, res) => {
    if (!req.session) {
        return res.status(401).json({
            success: false,
            message: "No active session found!"
        });
    }
    try {
        req.session.destroy((error) => {
            if (error) {
                res.status(500).json({
                    success: false,
                    message: "Logout failed !"
                })
            }
            res.clearCookie("context.sid", {
                path: "/",
                httpOnly: true,
                sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
                secure: process.env.NODE_ENV === "production"
            });
            res.json({
                success: true,
                message: "Logout Successfully !"
            });
        })
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to logout your account ! Try again in few minutes "
        });
    }
});

module.exports = router;