import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import routes from './routes/index.js';
import errors from './middleware/errors.js';

const app = express();
app.set('trust proxy', 1);
app.use(helmet(), cors({ origin: process.env.CLIENT_URL?.split(',') }), express.json({ limit: '20kb' }));
app.use('/api', routes);
app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use(errors);
export default app;
