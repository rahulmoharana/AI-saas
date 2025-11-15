import express from 'express';
import cors from 'cors';
import 'dotenv/config.js';
import { clerkMiddleware } from '@clerk/express';
import aiRouter from './routes/aiRoutes.js';
import userRouter from './routes/userRoutes.js';
import connectCloudinary from './configs/cloudinary.js';

const app = express();
await connectCloudinary();

app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(clerkMiddleware()); // ✅ ONLY THIS

// ❌ REMOVE app.use(requireAuth());

app.get('/', (req, res) => {
  res.send("Server is live");
});

app.use('/api/ai', aiRouter);
app.use('/api/user', userRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("App running on port", PORT);
});
