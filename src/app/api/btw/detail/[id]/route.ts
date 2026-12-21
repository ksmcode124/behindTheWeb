// src/app/api/btw/detail/[id]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

// GET /api/btw/detail/1 - Get one
export async function GET(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const data = await prisma.detail_anggota.findUnique({
      where: { id: parseInt(params.id) },
      include: {
        anggota: true,
        divisi: true,
        kepengurusan: true,
        jabatan: true,
      },
    });

    if (!data) {
      return NextResponse.json(
        { success: false, message: 'Detail tidak ditemukan' },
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

// PUT /api/btw/detail/1 - Update (ganti divisi, jabatan, atau kepengurusan)
export async function PUT(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const params = await props.params;
    const body = await request.json();
    
    const detailId = parseInt(params.id);
    const data = await prisma.$transaction(async (tx) => {
      const updated = await tx.detail_anggota.update({
        where: { id: detailId },
        data: {
          id_divisi: body.id_divisi,
          id_jabatan: body.id_jabatan,
          id_btw: body.id_btw,
          ...(body.foto_anggota !== undefined
            ? { foto_anggota: body.foto_anggota }
            : {}),
        },
        include: {
          anggota: true,
          divisi: true,
          kepengurusan: true,
          jabatan: true,
        },
      });

      if (
        body.nama_anggota !== undefined ||
        body.linkedin !== undefined ||
        body.instagram !== undefined
      ) {
        const anggota = await tx.btw_anggota.update({
          where: { id_anggota: updated.id_anggota },
          data: {
            ...(body.nama_anggota !== undefined
              ? { nama_anggota: body.nama_anggota }
              : {}),
            ...(body.linkedin !== undefined ? { linkedin: body.linkedin } : {}),
            ...(body.instagram !== undefined
              ? { instagram: body.instagram }
              : {}),
          },
        });
        return { ...updated, anggota };
      }

      return updated;
    });

    return NextResponse.json({
      success: true,
      message: 'Detail anggota berhasil diupdate',
      data,
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal update detail anggota' },
      { status: 500 }
    );
  }
}

// DELETE /api/btw/detail/1 - Delete (remove anggota dari divisi & kepengurusan)
export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const params = await props.params;
    await prisma.detail_anggota.delete({
      where: { id: parseInt(params.id) },
    });

    return NextResponse.json({
      success: true,
      message: 'Detail anggota berhasil dihapus',
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { success: false, message: 'Gagal menghapus detail anggota' },
      { status: 500 }
    );
  }
}