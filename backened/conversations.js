const express = require("express");
const pool = require("./db");
const router = express.Router();
const Groq = require("groq-sdk");
require("dotenv").config();

router.use(express.json());
const groq = new Groq({
    apiKey: process.env.TITLE_API
});

router.get("/", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                success: false,
                message: "Login first then try again !"
            });
        }
        const result = await pool.query(
            `SELECT id, title, created_at, updated_at 
             FROM conversations 
             WHERE user_id = $1
             ORDER BY updated_at DESC`,
            [req.session.userId]
        );
        res.status(200).json({
            success: true,
            conversations: result.rows
        });
    }
    catch (error) {
        console.log("Coversations fetching error:", error)
        return res.status(500).json({
            success: false,
            message: "Unable to fetch conversations !"
        });
    }
});
async function generatetitle(message) {
    try {
        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-20b",
            messages: [
                {
                    role: "system",
                    content: `
                    You are a conversation title generator.
                    Generate a short, meaningful title based on the user's first message.
                    RULES: 
                    - Keep the title between 3 and 7 words.
                    - Capture the main topic of the message.
                    - Use simple and natural language.
                    - Do not answer the user's question.
                    - Do not use quotation marks or emojis.
                    - Do not include "Title:" or explanations.
                    - Return only the title.`
                },
                {
                    role: "user",
                    content: message
                }
            ],
            temperature: 0.3
        });
        return response.choices[0].message.content.trim().replace(/^["']|["']$/g, "").replace(/\s+/g, " ").slice(0, 60);
    }
    catch (error) {
        console.error("Title generation error:", error);
        return message.trim().slice(0, 50);
    }
}
router.post("/create", async (req, res) => {
    console.log("Session ID:", req.sessionID);
    console.log("User ID:", req.session.userId);
    console.log("Cookies:", req.headers.cookie);
    try {
        const { message } = req.body;
        if (!message || typeof message != "string" || !message.trim()) {

            console.log("I want a first user message!");
            return res.status(400).json({
                success: false,
                message: "I want a first user message!"
            });
        }

        if (!req.session.userId) {
            return res.status(401).json({
                success: false,
                message: "Login first then try again !"
            });
        }
        const title = await generatetitle(message.trim());
        const result = await pool.query(`
            INSERT INTO conversations(user_id, title)
            VALUES($1, $2)
            RETURNING *`,
            [req.session.userId, title || "New Chat"]
        );
        res.status(201).json({
            success: true,
            message: "Conversation created successfully !",
            conversations: result.rows[0]
        });

    }
    catch (error) {
        console.log("Conversation creating error:", error)
        return res.status(500).json({
            success: false,
            message: "Unable to create conversation !"
        });
    }
});

router.get("/:id/messages", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                success: false,
                message: "Login first"
            });
        }
        const conversations = await pool.query(`
        SELECT id FROM conversations
        WHERE user_id = $1 AND id=$2`,
            [req.session.userId, req.params.id])

        if (conversations.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found (404 error) !"
            });
        }

        const result = await pool.query(`
        SELECT conversations.id AS conversation_id,
        conversations.title,
        messages.id AS message_id,
        messages.role,
        messages.content,
        messages.created_at
        FROM conversations
        
        INNER JOIN messages
        ON conversations.id = messages.conversation_id
        
        WHERE conversations.id = $1 AND conversations.user_id = $2
        ORDER BY messages.created_at ASC`,
            [req.params.id, req.session.userId]);

        res.status(200).json({
            success: true,
            result: result.rows
        });
    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve messages from the conversations !"
        });
    }
});

module.exports = router;