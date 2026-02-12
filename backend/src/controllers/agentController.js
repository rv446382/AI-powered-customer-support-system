const agentController = {
    listAgents: async (c) => {
        const agents = [
            {
                id: 'support_01',
                name: 'Support Agent',
                type: 'support',
                description: 'Handles general FAQs and troubleshooting.'
            },
            {
                id: 'order_02',
                name: 'Order Agent',
                type: 'order',
                description: 'Manages order tracking, status, and modifications.'
            },
            {
                id: 'billing_03',
                name: 'Billing Agent',
                type: 'billing',
                description: 'Handles payments, invoices, and refund queries.'
            }
        ];
        return c.json(agents);
    },

    getCapabilities: async (c) => {
        const type = c.req.param('type');

        const capabilitiesMap = {
            support: {
                tools: ['query_history', 'faq_search'],
                permissions: ['read_history']
            },
            order: {
                tools: ['fetch_order_details', 'check_delivery_status', 'cancel_order'],
                permissions: ['read_orders', 'write_orders']
            },
            billing: {
                tools: ['get_invoice_details', 'check_refund_status'],
                permissions: ['read_billing', 'process_refunds']
            }
        };

        const capability = capabilitiesMap[type.toLowerCase()];

        if (!capability) {
            return c.json({ error: 'Agent type not found' }, 404);
        }

        return c.json({ type, ...capability });
    }
};

module.exports = agentController;