import { generateText } from 'ai';
import { createGroq } from '@ai-sdk/groq';
import prisma from './dbService.js';


const groq = createGroq({
    apiKey: process.env.GROQ_API_KEY,
});

export const handleMultiAgentChat = async (messages, conversationId) => {
   
    const lastMessage = messages[messages.length - 1];
    const lastUserMessage = lastMessage?.content || '';

    const orderIdMatch = lastUserMessage.match(/[A-Z]+-\d+/);
    const orderId = orderIdMatch ? orderIdMatch[0] : null;
    
    let intent = 'support';
    if (/order|track|ship/i.test(lastUserMessage)) intent = 'order';
    if (/invoice|payment|billing|refund/i.test(lastUserMessage)) intent = 'billing';

    
    let toolResult = [];

    try {
        if (intent === 'order' && orderId) {
            const order = await prisma.order.findUnique({
                where: { id: orderId }, 
            });

            toolResult = order ? [order] : [{ error: 'Order not found' }];
        }

        if (intent === 'billing' && orderId) {
            const invoices = await prisma.invoice.findMany({
                where: { orderId }, 
            });

            toolResult = invoices.length
                ? invoices
                : [{ error: 'No invoices found' }];
        }
    } catch (err) {
        console.error("DB Error:", err);
        toolResult = [{ error: 'Database error' }];
    }

    const messagesForAI = [
        {
            role: 'system',
            content: `You are a helpful support assistant.
Relevant data: ${JSON.stringify(toolResult)}`,
        },
        ...messages,
    ];

    let aiMessage = '';
    try {
        const result = await generateText({
            model: groq('llama-3.3-70b-versatile'),
            messages: messagesForAI,
        });

        aiMessage = result.text;
        await prisma.message.create({
            data: {
                role: 'assistant',
                content: aiMessage,
                conversationId,
            },
        });

    } catch (err) {
        console.error("GROQ / AI Error:", err);
        aiMessage = "Sorry, I couldn't process your request right now.";
    }

    return {
        body: {
            conversationId,
            aiMessage,
            toolResult,
        },
    };
};
