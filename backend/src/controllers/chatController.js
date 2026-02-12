import prisma from '../services/dbService.js';
import { handleMultiAgentChat } from '../services/aiService.js';

const chatController = {
    sendMessage: async (c) => {
        try {
            const { messages, conversationId } = await c.req.json();

            let conversation = await prisma.conversation.findUnique({
                where: { id: conversationId }
            });

            if (!conversation) {
                conversation = await prisma.conversation.create({
                    data: { id: conversationId }
                });
            }

            const lastMessage = messages[messages.length - 1];
            await prisma.message.create({
                data: {
                    role: 'user',
                    content: lastMessage.content,
                    conversationId: conversation.id
                }
            });

            const result = await handleMultiAgentChat(messages, conversation.id);

            return c.json(result);

        } catch (error) {
            console.error('Chat Controller Error:', error);
            return c.json({ error: error.message }, 500);
        }
    },


    getHistory: async (c) => {
        const id = c.req.param('id');
        const history = await prisma.conversation.findUnique({
            where: { id },
            include: { messages: { orderBy: { createdAt: 'asc' } } } 
        });
        return c.json(history);
    },

    listConversations: async (c) => {
        const list = await prisma.conversation.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return c.json(list);
    }
};

export default chatController;
