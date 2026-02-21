import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/reports/analytics
export async function GET(request: NextRequest) {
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

        const { searchParams } = new URL(request.url);
        const dateRange = searchParams.get('range') || '30'; // days

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(dateRange));

        // Get invoices
        const invoices = await prisma.invoice.findMany({
            where: {
                businessId: user.business.id,
                createdAt: { gte: startDate }
            }
        });

        // Get expenses
        const expenses = await prisma.expense.findMany({
            where: {
                businessId: user.business.id,
                date: { gte: startDate }
            }
        });

        // Calculate metrics
        const totalRevenue = invoices
            .filter(inv => inv.status === 'PAID')
            .reduce((sum, inv) => sum + inv.total, 0);

        const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

        const pendingRevenue = invoices
            .filter(inv => inv.status === 'PENDING' || inv.status === 'OVERDUE')
            .reduce((sum, inv) => sum + inv.total, 0);

        const avgInvoiceValue = invoices.length > 0
            ? invoices.reduce((sum, inv) => sum + inv.total, 0) / invoices.length
            : 0;

        const collectionRate = invoices.length > 0
            ? (invoices.filter(inv => inv.status === 'PAID').length / invoices.length) * 100
            : 0;

        return NextResponse.json({
            totalRevenue,
            totalExpenses,
            netProfit: totalRevenue - totalExpenses,
            pendingRevenue,
            avgInvoiceValue,
            collectionRate,
            totalInvoices: invoices.length,
            paidInvoices: invoices.filter(inv => inv.status === 'PAID').length,
            overdueInvoices: invoices.filter(inv => inv.status === 'OVERDUE').length
        });
    } catch (error) {
        console.error('GET /api/reports/analytics error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
