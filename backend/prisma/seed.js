import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const seedData = [
        { id: "ORD-101", status: "Shipped", total: 1200, email: "user1@mail.com", invoiceStatus: "Paid" },
        { id: "ORD-102", status: "Processing", total: 2450, email: "user2@mail.com", invoiceStatus: "Pending" },
        { id: "ORD-103", status: "Delivered", total: 999, email: "user3@mail.com", invoiceStatus: "Paid" },
        { id: "ORD-104", status: "Cancelled", total: 1800, email: "user4@mail.com", invoiceStatus: "Refunded" },
        { id: "ORD-105", status: "Shipped", total: 3200, email: "user5@mail.com", invoiceStatus: "Paid" },
        { id: "ORD-106", status: "Delivered", total: 4500, email: "user6@mail.com", invoiceStatus: "Paid" },
        { id: "ORD-107", status: "Processing", total: 2100, email: "user7@mail.com", invoiceStatus: "Pending" },
        { id: "ORD-108", status: "Shipped", total: 1750, email: "user8@mail.com", invoiceStatus: "Paid" },
        { id: "ORD-109", status: "Returned", total: 2600, email: "user9@mail.com", invoiceStatus: "Refunded" },
        { id: "ORD-110", status: "Delivered", total: 3899, email: "user10@mail.com", invoiceStatus: "Paid" }
    ];

    for (const item of seedData) {
        const order = await prisma.order.create({
            data: {
                id: item.id,
                status: item.status,
                total: item.total,
                userEmail: item.email
            }
        });

        await prisma.invoice.create({
            data: {
                amount: item.total,
                status: item.invoiceStatus,
                orderId: order.id
            }
        });
    }

    console.log("✅ 10 Orders + Invoices + Billing data seeded successfully!");
}

main()
    .catch(err => console.error("❌ Seed error:", err))
    .finally(async () => {
        await prisma.$disconnect();
    });
