const express = require("express");
const path = require("path");

const loginRouter = require("./login");
const registerRouter = require("./register");
const chatRouter = require("./chat");
const enhanceRouter = require("./enhance");
const session = require("./session");
const auth = require("./auth");
const logout = require("./logout");
const conversation = require("./conversations");
const app = express();

app.use(express.json());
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
app.listen(3000, "0.0.0.0", () => {
    console.log("Server running on port 3000");
});