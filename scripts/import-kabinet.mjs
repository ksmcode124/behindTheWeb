#!/usr/bin/env node
/**
 * Bulk import anggota kabinet baru ke UploadThing + PostgreSQL (Prisma).
 *
 * Pemakaian:
 *   Dry-run (aman, tidak mengubah DB/UploadThing):
 *     node scripts/import-kabinet.mjs --csv data.csv --photos ./fotos --tahun 2026 --kabinet "Nama Kabinet"
 *
 *   Commit sungguhan ke DB + UploadThing (WAJIB backup DB dulu):
 *     node scripts/import-kabinet.mjs --csv data.csv --photos ./fotos --tahun 2026 --kabinet "Nama Kabinet" --commit
 *
 * Opsional:
 *   --foto-bersama ./fotos/group.webp
 */

import fs from 'node:fs';
import path from 'node:path';

const MAX_FILE_BYTES = 1 * 1024 * 1024; // sesuai maxFileSize di uploadthing/core.ts

function parseArgs(argv) {
  const args = { commit: false, 'update-existing': false };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--commit') args.commit = true;
    else if (token === '--dry-run') args.commit = false;
    else if (token === '--update-existing') args['update-existing'] = true;
    else if (token.startsWith('--') && i + 1 < argv.length) {
      args[token.slice(2)] = argv[++i];
    }
  }
  return args;
}

function loadEnvIfNeeded() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function readCsv(filePath) {
  const lines = fs
    .readFileSync(filePath, 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line, idx) => {
    const vals = parseCsvLine(line);
    const row = { _line: idx + 2 };
    headers.forEach((h, i) => {
      row[h] = vals[i] ?? '';
    });
    return row;
  });
}

function mimeFromExt(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.webp') return 'image/webp';
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  return 'application/octet-stream';
}

async function uploadPhoto(utapi, filePath) {
  const buffer = fs.readFileSync(filePath);
  const file = new File([buffer], path.basename(filePath), {
    type: mimeFromExt(filePath),
  });
  const res = await utapi.uploadFiles(file);
  if (res.error) throw new Error(`Upload gagal (${filePath}): ${res.error.message}`);
  return res.data.ufsUrl ?? res.data.url;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.csv || !args.tahun || !args.kabinet) {
    console.error(
      'Penggunaan:\n  node scripts/import-kabinet.mjs --csv <file.csv> --tahun <2026> --kabinet "<Nama>" [--photos <dir>] [--foto-bersama <file>] [--update-existing] [--commit]',
    );
    process.exit(1);
  }

  const csvPath = path.resolve(args.csv);
  if (!fs.existsSync(csvPath)) {
    console.error(`File CSV tidak ditemukan: ${csvPath}`);
    process.exit(1);
  }

  const photosDir = args.photos ? path.resolve(args.photos) : null;
  const rows = readCsv(csvPath);
  if (rows.length === 0) {
    console.error('CSV kosong.');
    process.exit(1);
  }

  const errors = [];
  const warnings = [];
  const seenKeys = new Set();

  for (const r of rows) {
    if (!r.nama_anggota || !r.divisi || !r.jabatan) {
      errors.push(`Baris ${r._line}: nama_anggota, divisi, dan jabatan wajib diisi.`);
    }
    const key = `${r.nama_anggota}|${r.divisi}`.toLowerCase();
    if (seenKeys.has(key)) {
      warnings.push(`Baris ${r._line}: duplikat "${r.nama_anggota}" di "${r.divisi}".`);
    }
    seenKeys.add(key);

    if (r.existing_id_anggota && !/^\d+$/.test(r.existing_id_anggota)) {
      errors.push(`Baris ${r._line}: existing_id_anggota bukan angka: "${r.existing_id_anggota}".`);
    }
    if (r.file_foto) {
      if (!photosDir) {
        errors.push(`Baris ${r._line}: kolom file_foto terisi tapi --photos belum diberikan.`);
      } else {
        const full = path.join(photosDir, r.file_foto);
        if (!fs.existsSync(full)) {
          errors.push(`Baris ${r._line}: foto tidak ditemukan: ${full}`);
        } else if (fs.statSync(full).size > MAX_FILE_BYTES) {
          warnings.push(
            `Baris ${r._line}: "${r.file_foto}" > 1MB; kompres ke WebP/JPG dulu agar upload tidak ditolak.`,
          );
        }
      }
    } else {
      warnings.push(`Baris ${r._line}: "${r.nama_anggota}" tidak punya file_foto.`);
    }
  }

  if (args['foto-bersama']) {
    const groupPath = path.resolve(args['foto-bersama']);
    if (!fs.existsSync(groupPath)) {
      errors.push(`--foto-bersama tidak ditemukan: ${groupPath}`);
    } else if (fs.statSync(groupPath).size > MAX_FILE_BYTES) {
      warnings.push(`--foto-bersama > 1MB; kompres dulu sebelum --commit.`);
    }
  }

  const divisions = [...new Set(rows.map((r) => r.divisi).filter(Boolean))];
  const roles = [...new Set(rows.map((r) => r.jabatan).filter(Boolean))];
  const returningCount = rows.filter((r) => r.existing_id_anggota).length;

  console.log(`Mode     : ${args.commit ? 'COMMIT (MENULIS KE DB & UPLOADTHING)' : 'DRY-RUN (SIMULASI)'}`);
  console.log(`Update   : ${args['update-existing'] ? 'YA (update jabatan & foto baris existing)' : 'TIDAK (skip jika sudah ada)'}`);
  console.log(`Kabinet  : ${args.tahun} — ${args.kabinet}`);
  console.log(`Jumlah   : ${rows.length} baris (${returningCount} anggota lama, ${rows.length - returningCount} baru)`);
  console.log(`Divisi   : ${divisions.join(', ')}`);
  console.log(`Jabatan  : ${roles.join(', ')}`);
  if (warnings.length) {
    console.log('\nPeringatan:');
    warnings.forEach((w) => console.log(`  - ${w}`));
  }
  if (errors.length) {
    console.error('\nError (hentikan sebelum --commit):');
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  if (!args.commit) {
    console.log('\nDry-run selesai. Tidak ada perubahan dibuat. Tambahkan --commit untuk eksekusi.');
    return;
  }

  loadEnvIfNeeded();
  const { PrismaClient } = await import('@prisma/client');
  const { UTApi } = await import('uploadthing/server');
  const datasourceUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
  const prisma = new PrismaClient(datasourceUrl ? { datasourceUrl } : undefined);
  const utapi = new UTApi();

  try {
    let fotoBersamaUrl = null;
    if (args['foto-bersama']) {
      fotoBersamaUrl = await uploadPhoto(utapi, path.resolve(args['foto-bersama']));
      console.log(`Uploaded foto bersama -> ${fotoBersamaUrl}`);
    }

    let kabinet = await prisma.btw_kepengurusan.findFirst({
      where: { tahun_kerja: String(args.tahun) },
    });
    if (!kabinet) {
      kabinet = await prisma.btw_kepengurusan.create({
        data: {
          tahun_kerja: String(args.tahun),
          nama_kepengurusan: args.kabinet,
          foto_bersama: fotoBersamaUrl,
        },
      });
      console.log(`Created kabinet ID=${kabinet.id_btw}`);
    } else if (fotoBersamaUrl) {
      kabinet = await prisma.btw_kepengurusan.update({
        where: { id_btw: kabinet.id_btw },
        data: { foto_bersama: fotoBersamaUrl },
      });
    }

    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const r of rows) {
      let divisi = await prisma.btw_divisi.findFirst({
        where: {
          nama_divisi: { equals: r.divisi, mode: 'insensitive' },
          id_btw: kabinet.id_btw,
        },
      });
      if (!divisi) {
        divisi = await prisma.btw_divisi.create({
          data: { nama_divisi: r.divisi, id_btw: kabinet.id_btw },
        });
      }

      let jabatan = await prisma.btw_jabatan.findFirst({
        where: { nama_jabatan: { equals: r.jabatan, mode: 'insensitive' } },
      });
      if (!jabatan) {
        jabatan = await prisma.btw_jabatan.create({
          data: { nama_jabatan: r.jabatan },
        });
      }

      let anggota = null;
      if (r.existing_id_anggota && /^\d+$/.test(r.existing_id_anggota)) {
        anggota = await prisma.btw_anggota.findUnique({
          where: { id_anggota: parseInt(r.existing_id_anggota, 10) },
        });
      }
      if (!anggota) {
        anggota = await prisma.btw_anggota.findFirst({
          where: { nama_anggota: { equals: r.nama_anggota, mode: 'insensitive' } },
        });
      }
      if (!anggota) {
        anggota = await prisma.btw_anggota.create({
          data: {
            nama_anggota: r.nama_anggota,
            linkedin: r.linkedin || null,
            instagram: r.instagram || null,
          },
        });
      } else if (args['update-existing'] && (r.linkedin || r.instagram)) {
        // Fill socials only when CSV provides non-empty values
        anggota = await prisma.btw_anggota.update({
          where: { id_anggota: anggota.id_anggota },
          data: {
            ...(r.linkedin ? { linkedin: r.linkedin } : {}),
            ...(r.instagram ? { instagram: r.instagram } : {}),
          },
        });
      }

      const existingDetail = await prisma.detail_anggota.findFirst({
        where: {
          id_anggota: anggota.id_anggota,
          id_divisi: divisi.id_divisi,
          id_btw: kabinet.id_btw,
        },
      });
      if (existingDetail) {
        if (!args['update-existing']) {
          skipped++;
          console.log(`Skip (sudah ada): ${r.nama_anggota} — ${r.divisi}`);
          continue;
        }
        let fotoUrl = existingDetail.foto_anggota;
        if (r.file_foto && photosDir) {
          fotoUrl = await uploadPhoto(utapi, path.join(photosDir, r.file_foto));
        }
        await prisma.detail_anggota.update({
          where: { id: existingDetail.id },
          data: {
            id_jabatan: jabatan.id_jabatan,
            foto_anggota: fotoUrl,
          },
        });
        updated++;
        console.log(`UPDATED (id=${existingDetail.id}): ${r.nama_anggota} (${r.divisi} / ${r.jabatan})`);
        continue;
      }

      let fotoUrl = null;
      if (r.file_foto && photosDir) {
        fotoUrl = await uploadPhoto(utapi, path.join(photosDir, r.file_foto));
      }

      await prisma.detail_anggota.create({
        data: {
          id_anggota: anggota.id_anggota,
          id_divisi: divisi.id_divisi,
          id_btw: kabinet.id_btw,
          id_jabatan: jabatan.id_jabatan,
          foto_anggota: fotoUrl,
        },
      });
      created++;
      console.log(`OK: ${r.nama_anggota} (${r.divisi} / ${r.jabatan})`);
    }

    console.log(`\nSelesai. Ditambahkan: ${created}, diperbarui: ${updated}, dilewati (duplikat): ${skipped}.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
