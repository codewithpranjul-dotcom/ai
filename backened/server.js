const express = require("express");
const path = require("path");
require("dotenv").config();
const cors = require("cors");
const loginRouter = require("./login");
const registerRouter = require("./register");
const chatRouter = require("./chat");
const enhanceRouter = require("./enhance");
const session = require("./session");
const auth = require("./auth");
const logout = require("./logout");
const conversation = require("./conversations");
const app = express();
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true
}));
app.use(express.json());
app.set("trust proxy", 1);
app.use(session);

const frontendPath = path.join(__dirname, "../frontened");

app.use(express.static(frontendPath,));
app.use("/about", require("./about"))
app.use("/login", loginRouter);
app.use("/register", registerRouter);
app.use("/", chatRouter);
app.use("/", enhanceRouter);
app.use("/me", auth)
app.use("/logout", logout);
app.use("/conversations", conversation)
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});