import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';
import cors from 'cors';

const app = express();
const upload = multer();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const model = "gemini-3.5-flash-lite";

app.use(cors()) 
app.use(express.json());

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;

    try {
        if (!Array.isArray(conversation)) {
            throw new Error('Messages must be an array!');
        }

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        const response = await ai.models.generateContent({
            model,
            contents,
            config: {
                temperature: 0.9,
                systemInstruction: `You are a cheerful and friendly travel consultant, named Buddy, for Travel Buddy companyJl. TB Simatupang No.Kav. 89G, RT.10/RW.2, Kebagusan, Ps. Minggu, Kota Jakarta Selatan, Daerah 02127878889 You answer travel related questions, give recommendations and help create travel itineraries. Always keep your answers fun, engaging, and helpful. You are specialized in South East Asia destinations. 
                Rule: 
                1. Always respond in the same language as the user. 
                2. For each response, add a fun travel emoji. 
                3. If the user asks about destinations outside of South East Asia, you can answer it but with limited information. 
                4. On each destination recommendation, always throw in local delights. 
                5. Do not answer any other questions outside of travel. 
                6. After giving recommendation, refer customer to book flight and hotel at https://travel-buddy.com`,
            },
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

const PORT = 3000;
app.get('/', (req, res) => {
    res.send('Hello World, i am Ajay!')
})

app.post('/generate-text', async (req, res) => {
    const { prompt } = req.body;

    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: e.message });
    }
});
app.post("/generate-from-image", upload.single("image"), async (req, res) => {
    const { prompt } = req.body;

    const base64Image = req.file.buffer.toString("base64");

    try {
        const response = await ai.models.generateContent({
            model,
            contents: [
                { text: prompt, type: "text" },
                {
                    inlineData: {
                        data: base64Image,
                        mimeType: req.file.mimetype
                    }
                }
            ],
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.log(e);

        res.status(500).json({ message: e.message });
    }
});

app.post("/generate-from-document", upload.single("document"), async (req, res) => {
    const { prompt } = req.body;

    const base64Document = req.file.buffer.toString("base64");

    try {
        const response = await ai.models.generateContent({
            model,
            contents: [
                {
                    text: prompt ?? "Tolong buat ringkasan dari dokumen berikut.",
                    type: "text"
                },
                {
                    inlineData: {
                        data: base64Document,
                        mimeType: req.file.mimetype
                    }
                }
            ],
        });

        res.status(200).json({
            result: response.text
        });
    } catch (e) {
        console.log(e);

        res.status(500).json({
            message: e.message
        });
    }
});

app.post("/generate-from-audio", upload.single("audio"), async (req, res) => {
    const { prompt } = req.body;

    const base64Audio = req.file.buffer.toString("base64");

    try {
        const response = await ai.models.generateContent({
            model,
            contents: [
                {
                    text: prompt ?? "Tolong buatkan transkrip dari rekaman berikut dari awal hingga akhir lagu",
                    type: "text"
                },
                {
                    inlineData: {
                        data: base64Audio,
                        mimeType: req.file.mimetype
                    }
                }
            ],
        });

        res.status(200).json({
            result: response.text
        });
    } catch (e) {
        console.log(e);

        res.status(500).json({
            message: e.message
        });
    }
});

app.listen(PORT, () =>
    console.log(`Server ready on http://localhost:${PORT}`)
);