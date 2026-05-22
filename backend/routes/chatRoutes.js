const express = require("express");
const Groq = require("groq-sdk");
const router = express.Router();

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

router.post("/", async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ message: "Message is required" });
        }

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are a helpful CRM assistant. You help users manage their sales leads, provide tips on closing deals, and explain CRM features. Keep your answers concise and professional."
                },
                {
                    role: "user",
                    content: message
                }
            ],
            model: "llama-3.3-70b-versatile",
            temperature: 0.2,
            max_tokens: 1024,
        });

        res.json({
            response: completion.choices[0]?.message?.content || "I'm sorry, I couldn't process that."
        });

    } catch (error) {
        console.error("Groq API Detailed Error:", error);
        res.status(500).json({
            message: "AI Assistant error",
            error: error.message
        });
    }
});

router.get("/", (req, res) => {
    res.send("CHAT GET ROUTE WORKING");
});

module.exports = router;