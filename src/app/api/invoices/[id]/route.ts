import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

type Params = {
    params: {
        id: string;
    };
};

// GET /api/invoices/[id] - Get single invoice
export async function GET(request: NextRequest, { params }: Params) {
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

        const invoice = await prisma.invoice.findFirst({
            where: {
                id: params.id,
                businessId: user.business.id
            },
            include: {
                client: true,
                items: true,
                reminders: true
            }
        });

        if (!invoice) {
            return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
        }

        return NextResponse.json(invoice);
    } catch (error) {
        console.error('GET /api/invoices/[id] error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PUT /api/invoices/[id] - Update invoice
export async function PUT(request: NextRequest, { params }: Params) {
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

        // Verify invoice belongs to user's business
        const existingInvoice = await prisma.invoice.findFirst({
            where: {
                id: params.id,
                businessId: user.business.id
            }
        });

        if (!existingInvoice) {
            return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
        }

        const data = await request.json();

        // Update invoice
        const invoice = await prisma.invoice.update({
            where: { id: params.id },
            data: {
                status: data.status,
                subtotal: data.subtotal,
                taxTotal: data.taxTotal,
                total: data.total,
                // Add other fields as needed
            },
            include: {
                client: true,
                items: true
            }
        });

        return NextResponse.json(invoice);
    } catch (error) {
        console.error('PUT /api/invoices/[id] error:', error);
        return NextResponse.json(
            { error: 'Failed to update invoice' },
            { status: 500 }
        );
    }
}

// DELETE /api/invoices/[id] - Delete invoice
export async function DELETE(request: NextRequest, { params }: Params) {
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

        // Verify invoice belongs to user's business
        const existingInvoice = await prisma.invoice.findFirst({
            where: {
                id: params.id,
                businessId: user.business.id
            }
        });

        if (!existingInvoice) {
            return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
        }

        // Delete invoice (cascade will delete items and reminders)
        await prisma.invoice.delete({
            where: { id: params.id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('DELETE /api/invoices/[id] error:', error);
        return NextResponse.json(
            { error: 'Failed to delete invoice' },
            { status: 500 }
        );
    }
}
