'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import {
  Award,
  Landmark,
  Layers,
  LayoutDashboard,
  LogOut,
  Users,
} from 'lucide-react';
import Image from 'next/image';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { IMAGES } from '@/lib/constants';

// Menu items.
const items = [
  {
    title: 'Home',
    url: '/admin',
    icon: LayoutDashboard,
  },
  {
    title: 'Kepengurusan',
    url: '/admin/kepengurusan',
    icon: Landmark,
  },
  {
    title: 'Divisi',
    url: '/admin/divisi',
    icon: Layers,
  },
  {
    title: 'Jabatan',
    url: '/admin/jabatan',
    icon: Award,
  },
  {
    title: 'Anggota',
    url: '/admin/anggota',
    icon: Users,
  },
];

export function AppSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const handleLogout = async () => {
    try {
      router.replace('/login');
      const res = await fetch('/api/auth/logout', { method: 'POST' });

      if (!res.ok) {
        console.error('[LOGOUT] Failed');
        return;
      }
    } catch (err) {
      console.error('[LOGOUT] Error', err);
    }
  };

  return (
    <Sidebar className="flex h-screen flex-col bg-[#102F41] py-10 text-white">
      <SidebarHeader className="bg-[#102F41]">
        <div className="flex items-center justify-center gap-x-3">
          <div className="relative aspect-square h-10">
            <Image priority fill src={IMAGES.LOGO_WHITE} alt={''} />
          </div>
          <p className="text-2xl font-bold italic">DASHBOARD</p>
        </div>
      </SidebarHeader>
      <SidebarContent className="bg-[#102F41] px-4 py-6">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="flex h-full flex-col gap-y-2">
              {items.map((item) => {
                const isActive =
                  item.url === '/admin'
                    ? pathname === '/admin'
                    : pathname.startsWith(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={
                        isActive
                          ? 'bg-white/15 font-semibold text-[#FFB024] hover:bg-white/20 hover:text-[#FFB024]'
                          : 'text-white/85 transition-colors hover:bg-white/10 hover:text-white'
                      }
                    >
                      <Link href={item.url}>
                        <item.icon />
                        <span className="text-base">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="bg-[#102F41] px-4 py-6">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              onClick={handleLogout}
              className="flex cursor-pointer items-center gap-3 text-xl"
            >
              <LogOut />
              <span>Keluar</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
