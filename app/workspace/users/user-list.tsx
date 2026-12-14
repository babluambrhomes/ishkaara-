'use client'

import { useCallback, useEffect, useState, useTransition } from 'react'
import Link from 'next/link'
import { CheckCircle2, ChevronLeft, ChevronRight, Circle } from 'lucide-react'

import DeleteDialog from '@/components/shared/delete-dialog'
import { UserAvatar } from '@/components/shared/user-avatar'
import { useToast } from '@/hooks/use-toast'
import { useDebouncedValue } from '@/hooks/use-debounce'
import { deleteUser, getAllUsers } from '@/lib/actions/user.actions'
import { IUser } from '@/lib/models/user.model'
import { formatId } from '@/lib/utils'

type UserListDataProps = {
  data: IUser[]
  totalPages: number
  totalUsers: number
}

export default function UserList({ isAdmin }: { isAdmin: boolean }) {
  const { toast } = useToast()
  const [page, setPage] = useState<number>(1)
  const [query, setQuery] = useState<string>('')
  const [data, setData] = useState<UserListDataProps>()
  const [isPending, startTransition] = useTransition()
  const debouncedQuery = useDebouncedValue(query, 500)

  const loadData = useCallback(
    (searchQuery: string, pageNumber: number) => {
      startTransition(async () => {
        try {
          const res = await getAllUsers({
            page: pageNumber,
            query: searchQuery,
          })
          setData(res)
        } catch (error) {
          toast({
            variant: 'destructive',
            description:
              error instanceof Error ? error.message : 'Failed to load users',
          })
        }
      })
    },
    [startTransition, toast]
  )

  useEffect(() => {
    setPage(1)
    loadData(debouncedQuery, 1)
  }, [debouncedQuery, loadData])

  const handlePageChange = (changeType: 'next' | 'prev') => {
    const newPage = changeType === 'next' ? page + 1 : page - 1
    setPage(newPage)
    loadData(debouncedQuery, newPage)
  }

  return (
    <div className='space-y-2'>
      <div className='flex-between flex-wrap gap-2'>
        <div className='flex flex-wrap items-center gap-2'>
          <h1 className='h1-bold'>Users</h1>
          <input
            className='flex h-10 w-auto  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
            type='text'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search name, email or phone...'
          />
          {isPending ? (
            <p>Loading...</p>
          ) : (
            <p>
              {data?.totalUsers === 0
                ? 'No'
                : `${data?.totalUsers ?? 0}`}
              {' results'}
            </p>
          )}
        </div>
      </div>

      <div>
        <div className='relative w-full overflow-auto'>
          <table className='w-full caption-bottom text-sm'>
            <thead className='[&_tr]:border-b'>
              <tr className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Id</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>User</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Phone</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Role</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Actions</th>
              </tr>
            </thead>
            <tbody className='[&_tr:last-child]:border-0'>
              {data?.data.map((user: IUser) => (
                <tr key={user._id} className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                  <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-main'>
                    {formatId(user._id)}
                  </td>
                  <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                    <div className='flex items-center gap-3'>
                      <UserAvatar
                        src={user.profile}
                        name={user.name}
                        size={36}
                      />
                      <div className='min-w-0'>
                        <div className='font-medium'>{user.name}</div>
                        <div className='truncate text-xs text-main'>
                          {user.email || '—'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                    {user.phone ? (
                      <span className='inline-flex items-center gap-1.5'>
                        {user.phone}
                        {user.phoneVerified ? (
                          <CheckCircle2
                            className='h-3.5 w-3.5 text-green-600'
                            aria-label='Verified'
                          />
                        ) : (
                          <Circle
                            className='h-3.5 w-3.5 text-main/50'
                            aria-label='Not verified'
                          />
                        )}
                      </span>
                    ) : (
                      <span className='text-main'>—</span>
                    )}
                  </td>
                  <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>{user.role}</td>
                  <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] flex gap-1'>
                    <Link
                      href={`/workspace/users/${user._id}`}
                      className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
                    >
                      Edit
                    </Link>
                    {isAdmin && (
                      <DeleteDialog
                        id={user._id}
                        action={deleteUser}
                        callbackAction={() => loadData(debouncedQuery, page)}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(data?.totalPages ?? 0) > 1 && (
          <div className='flex items-center gap-2'>
            <button
              type='button'
              onClick={() => handlePageChange('prev')}
              disabled={Number(page) <= 1}
              className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2 w-24'
            >
              <ChevronLeft /> Previous
            </button>
            Page {page} of {data?.totalPages}
            <button
              type='button'
              onClick={() => handlePageChange('next')}
              disabled={Number(page) >= (data?.totalPages ?? 0)}
              className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2 w-24'
            >
              Next <ChevronRight />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
