import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
    try {
        const { name, email, password, businessName, gstVatNumber, region, currency } = await request.json();

        // Validate input
        if (!name || !email || !password || !businessName) {
            return NextResponse.json(
                { error: 'All fields are required' },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return NextResponse.json(
                { error: 'User already exists' },
                { status: 409 }
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user and business in a transaction
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: 'OWNER',
                business: {
                    create: {
                        name: businessName,
                        region: region || 'IN',
                        currency: currency || 'INR',
                        gstVatNumber: gstVatNumber || null
                    }
                }
            },
            include: {
                business: true
            }
        });

        return NextResponse.json(
            {
                id: user.id,
                email: user.email,
                name: user.name,
                businessId: user.business?.id
            },
            { status: 201 }
        );
    } catch (error: any) {
        console.error('Signup error:', error);

        // Handle Prisma unique constraint errors
        if (error.code === 'P2002') {
            return NextResponse.json(
                { error: 'User with this email already exists' },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { error: error.message || 'Failed to create user' },
            { status: 500 }
        );
    }
}
