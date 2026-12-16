import { Aboreto, Jost } from 'next/font/google'
import './globals.css'
import ClientProviders from '@/components/shared/client-providers'
import { auth } from '@/auth'
import { getSetting } from '@/lib/actions/setting.actions'



const aboreto = Aboreto({
  variable: '--font-display',
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
})

const jost = Jost({
  variable: '--font-sans',
  subsets: ['latin'],
  display: 'swap',
})

export async function generateMetadata() {
  const {
    site: { slogan, name, description, url },
  } = await getSetting()
  return {
    title: {
      template: `%s | ${name}`,
      default: `${name}. ${slogan}`,
    },
    description: description,
    metadataBase: new URL(url),
  }
}

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [setting, session] = await Promise.all([getSetting(), auth()])

  return (
    <html lang='en' suppressHydrationWarning>
      <body
        className={`min-h-screen ${jost.variable} ${aboreto.variable} antialiased scroll-smooth`}
      >
        <ClientProviders
          setting={setting}
          user={{
            name: session?.user?.name,
            email: session?.user?.email,
            phone: session?.user?.phone,
          }}
        >
          {children}
        </ClientProviders>
      </body>
    </html>
  )
}
