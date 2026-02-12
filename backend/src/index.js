import 'dotenv/config';
import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import apiRoutes from './routes/index.js';
import errorHandler from './middleware/errorHandler.js';
import prisma from './services/dbService.js'; 

const app = new Hono();

app.use('*', cors());

app.onError(errorHandler);

app.get('/health', (c) =>
    c.json({ status: 'ok', timestamp: new Date() })
);

app.route('/api', apiRoutes);

async function startServer() {
    try {
        await prisma.$connect(); 
        console.log('Database connected successfully');

        const port = process.env.PORT || 3000; 
        console.log(`Server is live on http://localhost:${port}`);
        serve({ fetch: app.fetch, port });
    } catch (err) {
        console.error('Database connection failed:', err.message);
        process.exit(1);
    }
}

startServer();
