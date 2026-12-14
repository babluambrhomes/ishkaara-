'use client'

import { useCallback, useEffect, useState, useTransition } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Mail,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react'

import DeleteDialog from '@/components/shared/delete-dialog'
import { useDebouncedValue } from '@/hooks/use-debounce'
import { useToast } from '@/hooks/use-toast'
import {
  deleteNewsletterSubscriber,
  getAllActiveSubscriberEmails,
  getAllNewsletterSubscribers,
  NewsletterSubscriberListData,
  toggleNewsletterSubscription,
} from '@/lib/actions/newsletter.actions'
import { cn, formatDateTime } from '@/lib/utils'

export default function WorkspaceNewsletterPage() {
  const { toast } = useToast()
  const [page, setPage] = useState<number>(1)
  const [query, setQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [data, setData] = useState<NewsletterSubscriberListData>()
  const [isPending, startTransition] = useTransition()
  const debouncedQuery = useDebouncedValue(query, 500)
  const [isCopying, setIsCopying] = useState<boolean>(false)
  const [copied, setCopied] = useState<boolean>(false)

  const loadData = useCallback(
    (searchQuery: string, pageNumber: number, status: string) => {
      startTransition(async () => {
        try {
          const res = await getAllNewsletterSubscribers({
            page: pageNumber,
            query: searchQuery,
            status,
          })
          setData(res)
        } catch (error) {
          toast({
            variant: 'destructive',
            description:
              error instanceof Error
                ? error.message
                : 'Failed to load newsletter subscribers',
          })
        }
      })
    },
    [startTransition, toast]
  )

  useEffect(() => {
    loadData(debouncedQuery, page, statusFilter)
  }, [debouncedQuery, page, statusFilter, loadData])

  useEffect(() => {
    setPage(1)
  }, [debouncedQuery, statusFilter])

  const handleToggle = async (id: string) => {
    try {
      const res = await toggleNewsletterSubscription(id)
      if (!res.success) {
        toast({ variant: 'destructive', description: res.message })
      } else {
        toast({ description: res.message })
        loadData(debouncedQuery, page, statusFilter)
      }
    } catch {
      toast({
        variant: 'destructive',
        description: 'Failed to update subscriber status',
      })
    }
  }

  const handleCopyEmails = async () => {
    setIsCopying(true)
    try {
      const emails = await getAllActiveSubscriberEmails()
      if (!emails.length) {
        toast({ description: 'No active subscribers found to copy.' })
        return
      }
      await navigator.clipboard.writeText(emails.join(', '))
      setCopied(true)
      toast({
        description: `Copied ${emails.length} active email address${
          emails.length > 1 ? 'es' : ''
        } to clipboard!`,
      })
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast({
        variant: 'destructive',
        description: 'Failed to copy emails to clipboard.',
      })
    } finally {
      setIsCopying(false)
    }
  }

  const handlePageChange = (direction: 'next' | 'prev') => {
    if (direction === 'next' && page < (data?.totalPages ?? 0)) {
      setPage((prev) => prev + 1)
    } else if (direction === 'prev' && page > 1) {
      setPage((prev) => prev - 1)
    }
  }

  return (
    <div className='space-y-4'>
      {/* Page Header */}
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>Newsletter Subscribers</h1>
          <p className='text-xs text-main mt-0.5'>
            Manage your email subscribers and marketing contacts
          </p>
        </div>
        <button
          type='button'
          onClick={handleCopyEmails}
          disabled={isCopying}
          className='inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2 self-start sm:self-auto gap-2'
        >
          {copied ? (
            <Check className='h-4 w-4 text-green-600' />
          ) : (
            <Copy className='h-4 w-4' />
          )}
          {copied ? 'Copied Emails!' : 'Copy Active Emails'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className='grid grid-cols-1 gap-3 sm:grid-cols-3'>
        <div className='rounded-lg border bg-secondary p-4'>
          <div className='flex items-center gap-2 text-main text-xs font-medium'>
            <Users className='h-4 w-4' />
            <span>Total Subscribers</span>
          </div>
          <div className='mt-2 text-2xl font-bold'>
            {data?.totalSubscribers ?? 0}
          </div>
        </div>

        <div className='rounded-lg border bg-secondary p-4'>
          <div className='flex items-center gap-2 text-emerald-600 text-xs font-medium'>
            <UserCheck className='h-4 w-4' />
            <span>Active Subscriptions</span>
          </div>
          <div className='mt-2 text-2xl font-bold text-emerald-600'>
            {data?.activeSubscribers ?? 0}
          </div>
        </div>

        <div className='rounded-lg border bg-secondary p-4'>
          <div className='flex items-center gap-2 text-main text-xs font-medium'>
            <UserX className='h-4 w-4' />
            <span>Unsubscribed</span>
          </div>
          <div className='mt-2 text-2xl font-bold text-main'>
            {(data?.totalSubscribers ?? 0) - (data?.activeSubscribers ?? 0)}
          </div>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
        <div className='flex flex-1 flex-col gap-2 sm:flex-row sm:items-center'>
          <input
            className='flex h-10  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm w-full sm:max-w-xs'
            type='text'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search email...'
          />
          <div className='flex items-center gap-1 rounded-lg bg-secondary p-1'>
            {[
              { label: 'All', value: 'all' },
              { label: 'Subscribed', value: 'subscribed' },
              { label: 'Unsubscribed', value: 'unsubscribed' },
            ].map((f) => (
              <button
                key={f.value}
                type='button'
                onClick={() => setStatusFilter(f.value)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  statusFilter === f.value
                    ? 'bg-gray-light text-main '
                    : 'text-main hover:text-main'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className='text-sm text-main'>
          {isPending ? (
            <span>Loading...</span>
          ) : (
            <span>
              {data?.totalSubscribers ?? 0}{' '}
              {data?.totalSubscribers === 1 ? 'subscriber' : 'subscribers'}
            </span>
          )}
        </div>
      </div>

      {/* Table */}
      <div className='overflow-hidden rounded-lg border bg-secondary'>
        <div className='relative w-full overflow-auto'>
          <table className='w-full caption-bottom text-sm'>
            <thead className='[&_tr]:border-b'>
              <tr className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Email Address</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Status</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Subscribed Date</th>
                <th className='h-10 px-2 align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] w-[180px] text-right'>Actions</th>
              </tr>
            </thead>
            <tbody className='[&_tr:last-child]:border-0'>
              {data?.data.length === 0 ? (
                <tr className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                  <td colSpan={4} className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] h-32 text-center text-main'>
                    No subscribers found
                  </td>
                </tr>
              ) : (
                data?.data.map((sub) => (
                  <tr key={String(sub._id)} className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      <div className='flex items-center gap-2'>
                        <Mail className='h-4 w-4 text-main' />
                        <a
                          href={`mailto:${sub.email}`}
                          className='font-medium text-main hover:text-main hover:underline'
                        >
                          {sub.email}
                        </a>
                      </div>
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      {sub.isSubscribed ? (
                        <div className='inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 border border-emerald-500/30'>
                          Subscribed
                        </div>
                      ) : (
                        <div className='inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 bg-gray-light0/15 text-main hover:bg-gray-light0/20 border border-main/20'>
                          Unsubscribed
                        </div>
                      )}
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-xs text-main'>
                      {formatDateTime(sub.createdAt).dateTime}
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-right'>
                      <div className='flex items-center justify-end gap-1.5'>
                        <button
                          type='button'
                          onClick={() => handleToggle(String(sub._id))}
                          className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
                        >
                          {sub.isSubscribed ? 'Deactivate' : 'Activate'}
                        </button>
                        <DeleteDialog
                          id={String(sub._id)}
                          action={deleteNewsletterSubscriber}
                          callbackAction={() =>
                            loadData(debouncedQuery, page, statusFilter)
                          }
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {(data?.totalPages ?? 0) > 1 && (
          <div className='flex items-center justify-between border-t p-4'>
            <div className='text-sm text-main'>
              Page {page} of {data?.totalPages}
            </div>
            <div className='flex items-center gap-2'>
              <button
                type='button'
                onClick={() => handlePageChange('prev')}
                disabled={Number(page) <= 1}
                className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
              >
                <ChevronLeft className='h-4 w-4' /> Previous
              </button>
              <button
                type='button'
                onClick={() => handlePageChange('next')}
                disabled={Number(page) >= (data?.totalPages ?? 0)}
                className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
              >
                Next <ChevronRight className='h-4 w-4' />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
