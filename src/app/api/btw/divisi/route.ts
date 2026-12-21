
// ============================================
// 3. DIVISI
// src/app/api/btw/divisi/route.ts
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { requireAdmin } from '@/lib/auth';

// GET /api/btw/divisi - List all (optional ?id_btw=)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const idBtw = searchParams.get('id_btw');

    const data = await prisma.btw_divisi.findMany({
      where: idBtw ? { id_btw: parseInt(idBtw) } : undefined,
      include: {
        kepengurusan: {
          select: { id_btw: true, tahun_kerja: true, nama_kepengurusan: true },
        },
        galeri: {
          select: { foto_divisi: true },
          take: 1,
          orderBy: { id_fotoDiv: 'desc' },
        },
      },
      orderBy: { nama_divisi: 'asc' },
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

// POST /api/btw/divisi - Create
export async function POST(request: NextRequest) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const body = await request.json();
    const idBtw = body.id_btw ? parseInt(body.id_btw) : null;

    const data = await prisma.btw_divisi.create({
      data: {
        nama_divisi: body.nama_divisi,
        deskripsi: body.deskripsi ?? null,
        foto_divisi: body.foto_divisi ?? null,
        id_btw: idBtw && !Number.isNaN(idBtw) ? idBtw : null,
      },
      include: {
        kepengurusan: {
          select: { id_btw: true, tahun_kerja: true, nama_kepengurusan: true },
        },
      },
    });

    return NextResponse.json(
      { success: true, message: 'Divisi berhasil dibuat', data },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error:', error);

    // Handle unique constraint violations (e.g., duplicate primary key)
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Divisi sudah ada, gunakan nama atau data lain',
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: 'Gagal membuat divisi' },
      { status: 500 }
    );
  }
}