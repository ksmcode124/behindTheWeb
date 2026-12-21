'use client';

import * as React from 'react';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ChevronRight, Landmark, Layers, Users } from 'lucide-react';
import {
  DashboardChart,
  type DashboardChartDatum,
} from '../../../features/admin/DashboardChart';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { HeaderSection } from '@/features/admin/HeaderSection';
import { fetchDataFromAPI } from '@/lib/btw/api';
import { Loading } from '@/features/admin/Loading';

interface SummaryCard {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  count: number;
  link: string;
  backgroundColor: string;
}

export default function AdminPage() {
  const [chartData, setChartData] = React.useState<DashboardChartDatum[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  const [summary, setSummary] = React.useState<SummaryCard[]>([
    {
      title: 'Kepengurusan',
      subtitle: 'Total periode kabinet',
      icon: Landmark,
      count: 0,
      link: '/admin/kepengurusan',
      backgroundColor: 'bg-[#FFB024]',
    },
    {
      title: 'Divisi',
      subtitle: 'Divisi & foto galeri',
      icon: Layers,
      count: 0,
      link: '/admin/divisi',
      backgroundColor: 'bg-[#4EB99F]',
    },
    {
      title: 'Anggota',
      subtitle: 'Seluruh periode',
      icon: Users,
      count: 0,
      link: '/admin/anggota',
      backgroundColor: 'bg-[#058587]',
    },
  ]);

  React.useEffect(() => {
    const loadSummary = async () => {
      setIsLoading(true);
      try {
        const [kepengurusanData, divisiData, anggotaData] = await Promise.all([
          fetchDataFromAPI('kepengurusan'),
          fetchDataFromAPI('divisi'),
          fetchDataFromAPI('detail_anggota'),
        ]);

        const sortedCabinets = [...kepengurusanData].sort((a: any, b: any) =>
          String(a.tahun_kerja).localeCompare(String(b.tahun_kerja)),
        );
        const latestCabinet = sortedCabinets[sortedCabinets.length - 1];
        const latestYear = latestCabinet
          ? String(latestCabinet.tahun_kerja)
          : '';
        const activeMembersCount = latestCabinet
          ? anggotaData.filter(
              (a: any) => a.kepengurusan_id === latestCabinet.id,
            ).length
          : 0;

        setSummary((prev) =>
          prev.map((item) => {
            switch (item.title) {
              case 'Kepengurusan':
                return {
                  ...item,
                  count: kepengurusanData.length,
                  subtitle: latestCabinet
                    ? `Aktif: ${latestCabinet.tahun_kerja}`
                    : 'Total periode kabinet',
                };
              case 'Divisi':
                return { ...item, count: divisiData.length };
              case 'Anggota':
                return {
                  ...item,
                  count: anggotaData.length,
                  subtitle: latestCabinet
                    ? `${activeMembersCount} di kabinet aktif`
                    : 'Seluruh periode',
                };
              default:
                return item;
            }
          }),
        );

        setChartData(
          sortedCabinets.map((k: any) => ({
            kepengurusan: k.nama_kepengurusan,
            tahun: String(k.tahun_kerja),
            anggota: anggotaData.filter(
              (a: any) => a.kepengurusan_id === k.id,
            ).length,
            isCurrent: String(k.tahun_kerja) === latestYear,
          })),
        );
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    loadSummary();
  }, []);

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      <HeaderSection page="Home" title="Dashboard Admin Code124" />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {summary.map((item) => (
          <Card
            key={item.title}
            className={cn(
              'flex flex-col justify-between overflow-hidden border-0 p-0 pt-6 text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md',
              item.backgroundColor,
            )}
          >
            <CardHeader className="pb-2 text-center">
              <CardTitle className="flex items-center justify-center gap-2 text-xl font-semibold text-white">
                <item.icon className="h-5 w-5" />
                {item.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-1 py-4">
              <span className="text-5xl font-bold tracking-tight text-white tabular-nums">
                {item.count}
              </span>
              <span className="text-xs text-white/85">{item.subtitle}</span>
            </CardContent>
            <CardFooter className="p-0">
              <Link
                className="flex w-full items-center justify-center gap-1.5 bg-black/20 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black/30"
                href={item.link}
              >
                Lihat Detail <ChevronRight className="h-4 w-4" />
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>

      <DashboardChart data={chartData} />
    </div>
  );
}
