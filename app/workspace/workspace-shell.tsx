'use client'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useState } from 'react'
import {
  LayoutDashboard,
  Tags,
  FolderTree,
  FileText,
  Package,
  Users,
  LogOut,
  PanelLeft,
  MenuIcon,
  MessageSquare,
  Mail,
  HelpCircle,
  Ticket,
  Images,
  CreditCard,

} from 'lucide-react'

import { cn } from '@/lib/utils'
import { SignOut } from '@/lib/actions/user.actions'
import { Drawer as DrawerPrimitive } from 'vaul'

const links = [
  { title: 'Overview', href: '/workspace/overview', icon: LayoutDashboard },
  { title: 'Products', href: '/workspace/products', icon: Tags },
  { title: 'Categories', href: '/workspace/categories', icon: FolderTree },
  { title: 'Home Banners', href: '/workspace/home-banners', icon: Images },

  { title: 'Blog', href: '/workspace/blog/posts', icon: FileText },
  { title: 'Orders', href: '/workspace/orders', icon: Package },
  { title: 'Payments', href: '/workspace/payments', icon: CreditCard },
  { title: 'Users', href: '/workspace/users', icon: Users },
  { title: 'Messages', href: '/workspace/messages', icon: MessageSquare },
  { title: 'Newsletter', href: '/workspace/newsletter', icon: Mail },
  { title: 'Coupons', href: '/workspace/coupons', icon: Ticket },
  { title: 'FAQs', href: '/workspace/faqs', icon: HelpCircle },
]

function NavLinks({
  navLinks,
  collapsed = false,
  onNavigate,
}: {
  navLinks: typeof links
  collapsed?: boolean
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  return (
    <nav className='flex flex-col gap-1'>
      {navLinks.map((item) => {
        const isActive = pathname.startsWith(item.href)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.title : undefined}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
              isActive
                ? 'bg-light/10 font-semibold text-light'
                : 'text-light/60 hover:bg-light/5 hover:text-light',
              collapsed && 'justify-center px-0'
            )}
          >
            <Icon className='h-4 w-4 shrink-0' />
            {!collapsed && item.title}
          </Link>
        )
      })}
    </nav>
  )
}

export function WorkspaceShell({
  siteLogo,
  menu,
  children,
}: {
  siteLogo: string
  menu: React.ReactNode
  children: React.ReactNode
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const visibleLinks = links

  return (
    <div className='flex min-h-screen bg-gray-light'>
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 hidden flex-col bg-dark text-light transition-[width] duration-200 md:flex',
          collapsed ? 'w-[76px]' : 'w-64'
        )}
      >
        <div className='flex h-16 items-center overflow-hidden border-b border-light/10 px-4'>
          {!collapsed && (
            <Link
              href='/'
              className='flex min-w-0 items-center gap-2 transition-opacity hover:opacity-80'
            >
              <Image
                src={siteLogo}
                width={82}
                height={36}
                alt='Site logo'
                className='h-9 w-auto shrink-0 rounded-lg object-contain'
              />
            </Link>
          )}
        </div>
        <div className='flex-1 overflow-y-auto p-3'>
          <NavLinks navLinks={visibleLinks} collapsed={collapsed} />
        </div>
      </aside>

      <div
        className={cn(
          'flex flex-1 flex-col transition-[padding] duration-200',
          collapsed ? 'md:pl-[76px]' : 'md:pl-64'
        )}
      >
        <header className='sticky top-0 z-50 flex h-16 shrink-0 items-center gap-2 border-b border-light/10 bg-dark px-2 text-light sm:gap-3 sm:px-4'>
          <button
            type='button'
            onClick={() => setCollapsed((value) => !value)}
            aria-label='Toggle sidebar'
            className='hidden rounded-full p-2 transition-colors hover:bg-light/10 md:flex'
          >
            <PanelLeft className='h-5 w-5' />
          </button>

          <div className='md:hidden'>
            <DrawerPrimitive.Root
              shouldScaleBackground
              direction='left'
              open={mobileOpen}
              onOpenChange={setMobileOpen}
            >
              <DrawerPrimitive.Trigger
                aria-label='Open workspace menu'
                className='rounded-full p-2 transition-colors hover:bg-light/10'
              >
                <MenuIcon className='h-6 w-6' />
              </DrawerPrimitive.Trigger>
              <DrawerPrimitive.Portal>
                <DrawerPrimitive.Overlay className='fixed inset-0 z-50 bg-dark/80' />
                <DrawerPrimitive.Content className='fixed inset-x-0 bottom-0 z-50 mt-0 top-0 flex h-full w-[280px] flex-col rounded-none border border-light/10 bg-dark text-light'>
                  <div className='mx-auto mt-4 h-2 w-[100px] rounded-full bg-secondary' />
                  <div className='flex min-h-0 flex-1 flex-col'>
                    <div className='grid gap-1.5 border-b border-light/10 p-4 text-left'>
                      <DrawerPrimitive.Title className='text-lg font-bold leading-none tracking-tight'>
                        Workspace
                      </DrawerPrimitive.Title>
                      <DrawerPrimitive.Description className='text-sm text-light/60'>
                        Workspace navigation
                      </DrawerPrimitive.Description>
                    </div>
                    <div className='flex-1 overflow-y-auto p-3'>
                      <NavLinks
                        navLinks={visibleLinks}
                        onNavigate={() => setMobileOpen(false)}
                      />
                    </div>
                  </div>
                </DrawerPrimitive.Content>
              </DrawerPrimitive.Portal>
            </DrawerPrimitive.Root>
          </div>

          <Link
            href='/'
            className='flex items-center gap-2 transition-opacity hover:opacity-80 md:hidden'
          >
            <Image
              src={siteLogo}
              width={90}
              height={40}
              alt='Site logo'
              className='h-12 w-auto object-contain'
            />
          </Link>

          <div className='ml-auto flex items-center gap-1 sm:gap-2'>
            <form action={SignOut}>
              <button
                type='submit'
                className='flex items-center gap-2 rounded-full px-3 py-2 text-sm text-light/70 transition-colors hover:bg-light/10 hover:text-light'
              >
                <LogOut className='h-4 w-4' />
                <span className='hidden sm:inline'>Logout</span>
              </button>
            </form>
            {menu}
          </div>
        </header>
        <main className='flex-1 p-4'>{children}</main>
      </div>
    </div>
  )
}
