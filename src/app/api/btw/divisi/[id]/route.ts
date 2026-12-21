// src/app/api/btw/divisi/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

// GET /api/btw/divisi/1 - Get one
export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const data = await prisma.btw_divisi.findUnique({
      where: { id_divisi: parseInt(params.id) },
    });

    if (!data) {
      return NextResponse.json(
        { success: false, message: 'Divisi tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal mengambil data' },
      { status: 500 }
    );
  }
}

// PUT /api/btw/divisi/1 - Update
export async function PUT(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const params = await props.params;
    const body = await request.json();
    
    const idBtw =
      body.id_btw === undefined
        ? undefined
        : body.id_btw === null || body.id_btw === ''
          ? null
          : parseInt(body.id_btw);

    const data = await prisma.btw_divisi.update({
      where: { id_divisi: parseInt(params.id) },
      data: {
        nama_divisi: body.nama_divisi,
        deskripsi: body.deskripsi,
        foto_divisi:
          body.foto_divisi !== undefined ? body.foto_divisi : undefined,
        id_btw: idBtw !== undefined && !Number.isNaN(idBtw as number) ? idBtw : undefined,
      },
      include: {
        kepengurusan: {
          select: { id_btw: true, tahun_kerja: true, nama_kepengurusan: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Divisi berhasil diupdate',
      data,
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal update divisi' },
      { status: 500 }
    );
  }
}

// DELETE /api/btw/divisi/1 - Delete
export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const params = await props.params;
    await prisma.btw_divisi.delete({
      where: { id_divisi: parseInt(params.id) },
    });

    return NextResponse.json({
      success: true,
      message: 'Divisi berhasil dihapus',
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal menghapus jabatan' },
      { status: 500 }
    );
  }
}