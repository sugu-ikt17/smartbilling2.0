import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/invoices - Get all invoices for authenticated user's business
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get user's business
        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { business: true }
        });

        if (!user?.business) {
            return NextResponse.json({ error: 'Business not found' }, { status: 404 });
        }

        // Fetch all invoices with relations
        const invoices = await prisma.invoice.findMany({
            where: { businessId: user.business.id },
            include: {
                client: true,
                items: true,
                reminders: true
            },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json(invoices);
    } catch (error) {
        console.error('GET /api/invoices error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST /api/invoices - Create new invoice
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const user = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { business: true }
        });

        if (!user?.business) {
            return NextResponse.json({ error: 'Business not found' }, { status: 404 });
        }

        const data = await request.json();

        // Create invoice with items
        const invoice = await prisma.invoice.create({
            data: {
                number: data.number,
                status: data.status,
                issueDate: new Date(data.issueDate),
                dueDate: new Date(data.dueDate),
                subtotal: data.subtotal,
                taxTotal: data.taxTotal,
                total: data.total,
                currency: data.currency,
                region: data.region,
                businessId: user.business.id,
                clientId: data.clientId,
                items: {
                    create: data.items.map((item: any) => ({
                        description: item.description,
                        quantity: item.quantity,
                        unitPrice: item.unitPrice,
                        taxRate: item.taxRate,
                        lineTotal: item.lineTotal
                    }))
                }
            },
            include: {
                client: true,
                items: true
            }
        });

        return NextResponse.json(invoice, { status: 201 });
    } catch (error) {
        console.error('POST /api/invoices error:', error);
        return NextResponse.json(
            { error: 'Failed to create invoice' },
            { status: 500 }
        );
    }
}
