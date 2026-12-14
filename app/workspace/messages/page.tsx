'use client'

import { useCallback, useEffect, useState, useTransition } from 'react'
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Mail,
  Phone,
  User,
  Eye,
  X,
} from 'lucide-react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import * as SelectPrimitive from '@radix-ui/react-select'

import DeleteDialog from '@/components/shared/delete-dialog'
import { useDebouncedValue } from '@/hooks/use-debounce'
import { useToast } from '@/hooks/use-toast'
import {
  ContactMessageListData,
  deleteContactMessage,
  getAllContactMessages,
  updateContactMessage,
} from '@/lib/actions/contact.actions'
import { IContactMessage } from '@/lib/models/contact-message.model'
import { cn, formatDateTime } from '@/lib/utils'

const STATUS_OPTIONS = ['New', 'In Progress', 'Resolved', 'Closed']

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'New':
      return (
        <div className='inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 bg-amber-500/15 text-amber-700 hover:bg-amber-500/20 border border-amber-500/30'>
          New
        </div>
      )
    case 'In Progress':
      return (
        <div className='inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 bg-blue-500/15 text-blue-700 hover:bg-blue-500/20 border border-blue-500/30'>
          In Progress
        </div>
      )
    case 'Resolved':
      return (
        <div className='inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/20 border border-emerald-500/30'>
          Resolved
        </div>
      )
    case 'Closed':
      return (
        <div className='inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 bg-gray-light0/15 text-main hover:bg-gray-light0/20 border border-main/20'>
          Closed
        </div>
      )
    default:
      return (
        <div className='inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 text-main'>
          {status}
        </div>
      )
  }
}

export default function WorkspaceMessagesPage() {
  const { toast } = useToast()
  const [page, setPage] = useState<number>(1)
  const [query, setQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [data, setData] = useState<ContactMessageListData>()
  const [isPending, startTransition] = useTransition()
  const debouncedQuery = useDebouncedValue(query, 500)

  // Details dialog state
  const [selectedMessage, setSelectedMessage] = useState<IContactMessage | null>(null)
  const [editStatus, setEditStatus] = useState<string>('New')
  const [editComments, setEditComments] = useState<string>('')
  const [isUpdating, setIsUpdating] = useState<boolean>(false)

  const loadData = useCallback(
    (searchQuery: string, pageNumber: number, status: string) => {
      startTransition(async () => {
        try {
          const res = await getAllContactMessages({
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
                : 'Failed to load contact messages',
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

  const handleOpenDetails = (msg: IContactMessage) => {
    setSelectedMessage(msg)
    setEditStatus(msg.status || 'New')
    setEditComments(msg.comments || '')
  }

  const handleSaveStatus = async () => {
    if (!selectedMessage) return
    setIsUpdating(true)
    try {
      const res = await updateContactMessage({
        id: String(selectedMessage._id),
        status: editStatus,
        comments: editComments,
      })
      if (!res.success) {
        toast({ variant: 'destructive', description: res.message })
      } else {
        toast({ description: res.message })
        setSelectedMessage(null)
        loadData(debouncedQuery, page, statusFilter)
      }
    } catch {
      toast({
        variant: 'destructive',
        description: 'Failed to update message status',
      })
    } finally {
      setIsUpdating(false)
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
        <div className='flex items-center gap-3'>
          <h1 className='text-2xl font-bold tracking-tight'>Contact Messages</h1>
          {data?.newMessagesCount !== undefined && data.newMessagesCount > 0 && (
            <div className='inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 border-transparent hover:bg-main/80 bg-amber-600 text-light'>
              {data.newMessagesCount} New
            </div>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
        <div className='flex flex-1 flex-col gap-2 sm:flex-row sm:items-center'>
          <input
            className='flex h-10  border border-main/80 bg-secondary px-4 py-1 text-base transition-all duration-200 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-main placeholder:text-main/70 focus-visible:outline-none focus-visible:border-main focus-visible:ring-2 focus-visible:ring-main/20 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm w-full sm:max-w-xs'
            type='text'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search name, email, phone, subject...'
          />
          <div className='flex items-center gap-1 overflow-x-auto rounded-lg bg-secondary p-1'>
            {['all', 'New', 'In Progress', 'Resolved', 'Closed'].map((s) => (
              <button
                key={s}
                type='button'
                onClick={() => setStatusFilter(s)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap',
                  statusFilter === s
                    ? 'bg-gray-light text-main '
                    : 'text-main hover:text-main'
                )}
              >
                {s === 'all' ? 'All' : s}
              </button>
            ))}
          </div>
        </div>

        <div className='text-sm text-main'>
          {isPending ? (
            <span>Loading...</span>
          ) : (
            <span>
              {data?.totalMessages ?? 0}{' '}
              {data?.totalMessages === 1 ? 'message' : 'messages'}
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
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Sender</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Subject</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Status</th>
                <th className='h-10 px-2 text-left align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>Date</th>
                <th className='h-10 px-2 align-middle font-medium text-main [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] w-[140px] text-right'>Actions</th>
              </tr>
            </thead>
            <tbody className='[&_tr:last-child]:border-0'>
              {data?.data.length === 0 ? (
                <tr className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                  <td colSpan={5} className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] h-32 text-center text-main'>
                    No messages found
                  </td>
                </tr>
              ) : (
                data?.data.map((msg) => (
                  <tr key={String(msg._id)} className='border-b transition-colors hover:bg-secondary/50 data-[state=selected]:bg-secondary'>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      <div className='flex flex-col'>
                        <span className='font-medium text-main'>{msg.name}</span>
                        <a
                          href={`mailto:${msg.email}`}
                          className='text-xs text-main hover:text-main hover:underline'
                        >
                          {msg.email}
                        </a>
                        <a
                          href={`tel:${msg.phone}`}
                          className='text-xs text-main hover:text-main hover:underline'
                        >
                          {msg.phone}
                        </a>
                      </div>
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>
                      <div className='max-w-[280px]'>
                        <div className='font-medium truncate'>{msg.subject}</div>
                        <div className='text-xs text-main line-clamp-1'>
                          {msg.message}
                        </div>
                      </div>
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]'>{getStatusBadge(msg.status)}</td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-xs text-main'>
                      {formatDateTime(msg.createdAt).dateTime}
                    </td>
                    <td className='p-2 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px] text-right'>
                      <div className='flex items-center justify-end gap-1.5'>
                        <button
                          type='button'
                          onClick={() => handleOpenDetails(msg)}
                          className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
                        >
                          <Eye className='mr-1 h-3.5 w-3.5' />
                          View
                        </button>
                        <DeleteDialog
                          id={String(msg._id)}
                          action={deleteContactMessage}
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

      {/* Details & Action Modal */}
      <DialogPrimitive.Root
        open={!!selectedMessage}
        onOpenChange={(open) => !open && setSelectedMessage(null)}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className='fixed inset-0 z-50 bg-dark/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0' />
          <DialogPrimitive.Content className='fixed left-[50%] top-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-gray-light p-6 duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-xl max-h-[90vh] overflow-y-auto'>
            {selectedMessage && (
              <>
                <div className='flex flex-col space-y-1.5 text-center sm:text-left'>
                  <DialogPrimitive.Title className='text-lg font-semibold leading-none tracking-tight flex items-center justify-between pr-4'>
                    <span>Message Details</span>
                    {getStatusBadge(selectedMessage.status)}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className='text-sm text-main'>
                    Received on {formatDateTime(selectedMessage.createdAt).dateTime}
                  </DialogPrimitive.Description>
                </div>

                <div className='space-y-4 py-2 text-sm'>
                  {/* Sender Info Card */}
                  <div className='rounded-lg border bg-secondary/30 p-3 space-y-2'>
                    <div className='flex items-center gap-2 font-medium'>
                      <User className='h-4 w-4 text-main' />
                      <span>{selectedMessage.name}</span>
                    </div>
                    <div className='flex flex-wrap gap-4 text-xs text-main'>
                      <a
                        href={`mailto:${selectedMessage.email}`}
                        className='flex items-center gap-1 hover:text-main hover:underline'
                      >
                        <Mail className='h-3.5 w-3.5' />
                        {selectedMessage.email}
                      </a>
                      <a
                        href={`tel:${selectedMessage.phone}`}
                        className='flex items-center gap-1 hover:text-main hover:underline'
                      >
                        <Phone className='h-3.5 w-3.5' />
                        {selectedMessage.phone}
                      </a>
                    </div>
                  </div>

                  {/* Subject & Message */}
                  <div>
                    <h4 className='text-xs font-semibold uppercase tracking-wider text-main mb-1'>
                      Subject
                    </h4>
                    <p className='font-medium text-main'>
                      {selectedMessage.subject}
                    </p>
                  </div>

                  <div>
                    <h4 className='text-xs font-semibold uppercase tracking-wider text-main mb-1'>
                      Message
                    </h4>
                    <div className='rounded-md border bg-gray-light p-3 text-sm whitespace-pre-wrap leading-relaxed'>
                      {selectedMessage.message}
                    </div>
                  </div>

                  {/* Quick Reply Links */}
                  <div className='flex flex-wrap gap-2 pt-1'>
                    <a
                      href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(
                        selectedMessage.subject
                      )}`}
                      className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
                    >
                      <Mail className='mr-1.5 h-3.5 w-3.5' />
                      Reply via Email
                    </a>
                    <a
                      href={`tel:${selectedMessage.phone}`}
                      className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-xs font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-8 px-3'
                    >
                      <Phone className='mr-1.5 h-3.5 w-3.5' />
                      Call {selectedMessage.phone}
                    </a>
                  </div>

                  {/* Workspace Status & Notes Action */}
                  <div className='border-t pt-4 space-y-3'>
                    <h4 className='text-xs font-semibold uppercase tracking-wider text-main'>
                      Workspace Action & Status
                    </h4>

                    <div className='space-y-1.5'>
                      <label className='text-xs font-medium'>Status</label>
                      <SelectPrimitive.Root value={editStatus} onValueChange={setEditStatus}>
                        <SelectPrimitive.Trigger className='flex h-9 w-full max-w-md items-center justify-between whitespace-nowrap rounded-md border border-main bg-transparent px-3 py-2 text-sm ring-offset-gray-light placeholder:text-main focus:outline-none focus:ring-1 focus:ring-main disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1'>
                          <SelectPrimitive.Value placeholder='Select status' />
                          <SelectPrimitive.Icon asChild>
                            <ChevronDown className='h-4 w-4 opacity-50' />
                          </SelectPrimitive.Icon>
                        </SelectPrimitive.Trigger>
                        <SelectPrimitive.Portal>
                          <SelectPrimitive.Content
                            className='relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border bg-light text-main data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1'
                            position='popper'
                          >
                            <SelectPrimitive.ScrollUpButton className='flex cursor-default items-center justify-center py-1'>
                              <ChevronUp className='h-4 w-4' />
                            </SelectPrimitive.ScrollUpButton>
                            <SelectPrimitive.Viewport className='p-1 h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]'>
                              {STATUS_OPTIONS.map((status) => (
                                <SelectPrimitive.Item
                                  key={status}
                                  value={status}
                                  className='relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none focus:bg-secondary focus:text-main data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
                                >
                                  <span className='absolute right-2 flex h-3.5 w-3.5 items-center justify-center'>
                                    <SelectPrimitive.ItemIndicator>
                                      <Check className='h-4 w-4' />
                                    </SelectPrimitive.ItemIndicator>
                                  </span>
                                  <SelectPrimitive.ItemText>{status}</SelectPrimitive.ItemText>
                                </SelectPrimitive.Item>
                              ))}
                            </SelectPrimitive.Viewport>
                            <SelectPrimitive.ScrollDownButton className='flex cursor-default items-center justify-center py-1'>
                              <ChevronDown className='h-4 w-4' />
                            </SelectPrimitive.ScrollDownButton>
                          </SelectPrimitive.Content>
                        </SelectPrimitive.Portal>
                      </SelectPrimitive.Root>
                    </div>

                    <div className='space-y-1.5'>
                      <label className='text-xs font-medium'>
                        Internal Notes / Comments
                      </label>
                      <textarea
                        rows={3}
                        value={editComments}
                        onChange={(e) => setEditComments(e.target.value)}
                        placeholder='Add internal notes about this inquiry or follow-up status...'
                        className='flex min-h-[60px] w-full rounded-md border border-main bg-transparent px-3 py-2 text-base placeholder:text-main focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-main disabled:cursor-not-allowed disabled:opacity-50 md:text-sm'
                      />
                    </div>
                  </div>
                </div>

                <div className='flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 gap-2 sm:gap-0'>
                  <button
                    type='button'
                    onClick={() => setSelectedMessage(null)}
                    className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 border border-main bg-gray-light hover:bg-secondary hover:text-main h-10 px-5 py-2'
                  >
                    Close
                  </button>
                  <button
                    type='button'
                    disabled={isUpdating}
                    onClick={handleSaveStatus}
                    className='inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main/40 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-light disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 bg-gradient-to-b from-main to-main text-light active:scale-[0.98] hover:from-main hover:to-main h-10 px-5 py-2'
                  >
                    {isUpdating ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </>
            )}
            <DialogPrimitive.Close className='absolute right-4 top-4 rounded-sm opacity-70 ring-offset-gray-light transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-main focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary data-[state=open]:text-main'>
              <X className='h-4 w-4' />
              <span className='sr-only'>Close</span>
            </DialogPrimitive.Close>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  )
}
