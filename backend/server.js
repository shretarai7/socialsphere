import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import 'dotenv/config';
import app from './app.js';
import connect from './config/db.js';

for (const k of ['MONGO_URI', 'JWT_SECRET']) if (!process.env[k]) throw new Error(`${k} is missing`);
await connect();
app.listen(process.env.PORT || 5000, () => console.log('API running'));
