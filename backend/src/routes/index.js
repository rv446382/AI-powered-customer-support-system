import { Hono } from 'hono';
import chatController from '../controllers/chatController.js';

const api = new Hono();


api.post('/chat/messages', chatController.sendMessage);
api.get('/chat/conversations/:id', chatController.getHistory);
api.get('/chat/conversations', chatController.listConversations);


api.get('/agents', (c) =>
    c.json([
        { type: 'support', tools: ['history'] },
        { type: 'order', tools: ['order_details'] },
        { type: 'billing', tools: ['invoice_lookup'] }
    ])
);

export default api;
