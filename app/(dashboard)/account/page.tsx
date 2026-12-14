import BrowsingHistory from '@/components/shared/browsing-history'
import { cn } from '@/lib/utils'
import { auth } from '@/auth'
import { SignOut, getUserById } from '@/lib/actions/user.actions'
import { isAdminRole, isStaffRole } from '@/lib/roles'
import {
  ArrowRight,
  BadgeCheck,
  FileText,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  PackageCheckIcon,
  Pencil,
  ShieldCheck,
  Smartphone,
  Tags,
  User,
  Users,
} from 'lucide-react'
import { Metadata } from 'next'
import Link from 'next/link'

const PAGE_TITLE = 'Your Account'

export const metadata: Metadata = {
  title: PAGE_TITLE,
}

export default async function AccountPage() {
  const session = await auth()
  const isStaff = isStaffRole(session?.user.role)
  const isAdmin = isAdminRole(session?.user.role)
  let user: Awaited<ReturnType<typeof getUserById>> | null = null
  if (session?.user?.id) {
    try {
      user = await getUserById(session.user.id)
    } catch {
      user = null
    }
  }

  const accountLinks = [
    {
      href: '/account/orders',
      icon: PackageCheckIcon,
      title: 'Orders',
      desc: 'Track, return, cancel an order or buy again',
    },
    {
      href: '/wishlist',
      icon: Heart,
      title: 'Wishlist',
      desc: 'View the products you saved for later',
    },
    {
      href: '/account/profile',
      icon: User,
      title: 'Profile & security',
      desc: 'Manage email and mobile number',
    },
    {
      href: '/account/addresses',
      icon: Home,
      title: 'Addresses',
      desc: 'Edit, remove or set your default address',
    },
  ]

  const workspaceLinks = [
    { href: '/workspace/overview', icon: LayoutDashboard, label: 'Overview' },
    { href: '/workspace/orders', icon: Package, label: 'Orders' },
    { href: '/workspace/products', icon: Tags, label: 'Products' },
    { href: '/workspace/blog/posts', icon: FileText, label: 'Blog' },
    ...(isAdmin
      ? [{ href: '/workspace/users', icon: Users, label: 'Users' }]
      : []),
  ]

  return (
    <div className='mx-auto px-3 py-8'>
      <div className='mb-8 flex flex-wrap items-center justify-between gap-4'>
        <div>
          <div className='mb-2'>
            <h1 className='text-3xl font-bold tracking-tight'>{PAGE_TITLE}</h1>
          </div>
          <p className='text-sm text-main'>
            {user?.name
              ? `Welcome back, ${user.name}`
              : session?.user?.name
                ? `Welcome back, ${session.user.name}`
                : 'Manage your orders, wishlist and account settings'}
          </p>
        </div>
      {isStaff && (
          <Link
            href='/workspace/overview'
            className='inline-flex items-center gap-2 rounded-full bg-main px-4 py-2 text-sm font-semibold text-light  transition-all '
          >
            <ShieldCheck className='h-4 w-4' />
            Workspace
          </Link>
        )}
      </div>

      {session?.user && (
        <div className={cn(' text-main ', 'mb-8 overflow-hidden rounded-3xl border-main/60 bg-light ')}>
          <div className='h-14 bg-gradient-to-r from-main via-dark to-oranges' />
          <div className={cn('p-2 sm:p-6 pt-0', 'flex flex-wrap items-center justify-between gap-4 px-6 pb-6 pt-0')}>
            <div className='flex items-center gap-4'>
              <span className='-mt-7 flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-gray-light bg-light text-2xl font-bold text-main '>
                {(user?.name || session.user.name || 'U').charAt(0).toUpperCase()}
              </span>
              <div className='min-w-0'>
                <div className='flex flex-wrap items-center gap-2'>
                  <h2 className='text-xl font-bold tracking-tight'>
                    {user?.name || session.user.name}
                  </h2>
                  {isStaff && (
                    <span className='inline-flex items-center gap-1 rounded-full bg-oranges/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-oranges'>
                      <BadgeCheck className='h-3 w-3' />
                      {session.user.role}
                    </span>
                  )}
                </div>
                <div className='mt-1.5 flex flex-col gap-1 text-sm text-main sm:flex-row sm:items-center sm:gap-4'>
                  <span className='flex items-center gap-1.5'>
                    <Mail className='h-3.5 w-3.5' />
                    {user?.email || session.user.email || 'No email set'}
                  </span>
                  <span className='flex items-center gap-1.5'>
                    <Smartphone className='h-3.5 w-3.5' />
                    {user?.phone || session.user.phone || 'No phone linked'}
                  </span>
                </div>
              </div>
            </div>
            <Link
              href='/account/profile'
              className={cn(
                'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                'h-10 px-5 py-2',
                'h-10 rounded-full border-main/30 px-5 text-main hover:bg-main hover:text-light'
              )}
            >
              <Pencil className='h-4 w-4' />
              Edit Profile
            </Link>
          </div>
        </div>
      )}

      <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
        {accountLinks.map(({ href, icon: Icon, title, desc }) => (
          <Link key={title} href={href} className='group'>
            <div className={cn(' text-main ', 'h-full overflow-hidden rounded-3xl border-main/60 bg-light transition-all group-hover:-translate-y-1 group-hover:border-main/30 ')}>
              <div className={cn('p-2 sm:p-6 pt-0', 'flex h-full flex-col items-start gap-4 p-1 sm:p-6')}>
                <span className='flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-main to-oranges text-light '>
                  <Icon className='h-6 w-6' />
                </span>
                <div>
                  <h2 className='text-lg font-bold tracking-tight'>{title}</h2>
                  <p className='mt-1 text-sm leading-6 text-main'>
                    {desc}
                  </p>
                </div>
                <span className='mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-main'>
                  Open
                  <ArrowRight className='h-4 w-4 transition-transform group-hover:translate-x-1' />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {isStaff && (
        <section className='mt-8 rounded-3xl border border-main/60 bg-light p-6 '>
          <div className='mb-4 flex items-center gap-3'>
            <span className='flex h-9 w-9 items-center justify-center  bg-main/5 text-main'>
              <ShieldCheck className='h-5 w-5' />
            </span>
            <div>
              <h2 className='font-bold tracking-tight'>Workspace</h2>
              <p className='text-xs text-main'>
                Manage your store
              </p>
            </div>
          </div>
          <div className='flex flex-wrap gap-2.5'>
            {workspaceLinks.map(({ href, icon: Icon, label }) => (
              <Link
                key={label}
                href={href}
                className='inline-flex items-center gap-2 rounded-full border border-main bg-gray-light px-4 py-2 text-sm font-medium text-main transition-all hover:border-main/40 hover:bg-main/5 hover:text-main'
              >
                <Icon className='h-4 w-4' />
                {label}
              </Link>
            ))}
          </div>
        </section>
      )}

      {session?.user && (
        <section className='mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-dashed border-main bg-light px-6 py-5'>
          <div>
            <p className='text-sm'>
              Signed in as{' '}
              <span className='font-semibold text-main'>
                {session.user.name}
              </span>
            </p>
            <p className='text-xs text-main'>{session.user.email}</p>
          </div>
          <form action={SignOut}>
            <button
              type='submit'
              className={cn(
                'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
                'border border-main bg-gray-light hover:bg-secondary hover:text-main',
                'h-10 px-5 py-2',
                'h-10 rounded-full border-red-600/30 px-5 text-sm font-semibold text-red-600 hover:bg-red-600/10 hover:text-red-600'
              )}
            >
              <LogOut className='h-4 w-4' />
              Logout
            </button>
          </form>
        </section>
      )}

      <BrowsingHistory className='mt-16' />
    </div>
  )
}