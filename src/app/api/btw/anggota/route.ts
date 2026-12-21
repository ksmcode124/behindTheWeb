// ============================================
// 2. ANGGOTA
// src/app/api/btw/anggota/route.ts
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

// GET /api/btw/anggota - List all
export async function GET() {
  try {
    const data = await prisma.btw_anggota.findMany({
      orderBy: { nama_anggota: 'asc' },
      // Hilangkan eager include besar untuk menghindari limit 5MB.
      // Jika butuh detail, panggil endpoint detail terpisah.
    });

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil data' },
      { status: 500 }
    );
  }
}

// POST /api/btw/anggota - Create
export async function POST(request: NextRequest) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const body = await request.json();
    
    const data = await prisma.btw_anggota.create({
      data: {
        nama_anggota: body.nama_anggota,
        linkedin: body.linkedin,
        instagram: body.instagram,
      },
    });

    return NextResponse.json(
      { success: true, message: 'Anggota berhasil dibuat', data },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal membuat anggota' },
      { status: 500 }
    );
  }
}
