import express, { json } from "express";
import { generate } from "./chat-bot.js";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();
console.log("Starting server...");
const app = express();
const PORT = 3000;
app.use(cors({
    origin: [
        'http://localhost:3000',
        'http://localhost:3001',
        'http://127.0.0.1:3000',
       

        'https://chatbot-backend-r53m.onrender.com'
    ],
    credentials: true
}));
app.use(express.json());
app.get("/", (req, res) => {
    res.send("Welcome to MyGpt");

})
app.post("/chat", async (req, res) => {
    try {
        const { message, threadId } = req.body;
        console.log("Message", message);

        const result = await generate(message, threadId);

        console.log("after result Message", message, threadId);

        res.json({
            message: result,
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            error: err.message
        });
    }
});
app.listen(PORT, () => {
    console.log(`Server is Running on ${PORT}`);
});