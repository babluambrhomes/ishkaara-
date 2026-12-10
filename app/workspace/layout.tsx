import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { WorkspaceShell } from './workspace-shell'
import { auth } from '@/auth'
import { isStaffRole } from '@/lib/roles'
import { getSetting } from '@/lib/actions/setting.actions'

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  const role = session?.user?.role
  if (!isStaffRole(role)) redirect('/')

  const { site } = await getSetting()

  const menu = (
    <Link
      href='/account'
      className='flex items-center gap-2 rounded-full px-2 py-1.5 text-sm text-light/70 transition-colors hover:bg-light/10 hover:text-light'
    >
      <Image
        src='/header-icon/user.png'
        alt='Account'
        width={18}
        height={23}
        className='h-6 w-auto object-contain brightness-0 invert'
      />
      <span className='hidden sm:inline'>
        {session?.user?.name ?? 'Account'}
      </span>
    </Link>
  )

  return (
    <WorkspaceShell siteLogo={site.logoWhite} menu={menu}>
      {children}
    </WorkspaceShell>
  )
}
