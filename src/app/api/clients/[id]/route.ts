import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

type Params = {
    params: {
        id: string;
    };
};

// GET /api/clients/[id]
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

        const client = await prisma.client.findFirst({
            where: {
                id: params.id,
                businessId: user.business.id
            },
            include: {
                invoices: true
            }
        });

        if (!client) {
            return NextResponse.json({ error: 'Client not found' }, { status: 404 });
        }

        return NextResponse.json(client);
    } catch (error) {
        console.error('GET /api/clients/[id] error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// PUT /api/clients/[id]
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

        const existingClient = await prisma.client.findFirst({
            where: {
                id: params.id,
                businessId: user.business.id
            }
        });

        if (!existingClient) {
            return NextResponse.json({ error: 'Client not found' }, { status: 404 });
        }

        const data = await request.json();

        const client = await prisma.client.update({
            where: { id: params.id },
            data: {
                name: data.name,
                email: data.email,
                phone: data.phone,
                address: data.address
            }
        });

        return NextResponse.json(client);
    } catch (error) {
        console.error('PUT /api/clients/[id] error:', error);
        return NextResponse.json(
            { error: 'Failed to update client' },
            { status: 500 }
        );
    }
}

// DELETE /api/clients/[id]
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

        const existingClient = await prisma.client.findFirst({
            where: {
                id: params.id,
                businessId: user.business.id
            }
        });

        if (!existingClient) {
            return NextResponse.json({ error: 'Client not found' }, { status: 404 });
        }

        await prisma.client.delete({
            where: { id: params.id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('DELETE /api/clients/[id] error:', error);
        return NextResponse.json(
            { error: 'Failed to delete client' },
            { status: 500 }
        );
    }
}
