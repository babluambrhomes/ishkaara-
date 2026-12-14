import { Metadata } from 'next'
import FaqClient from './faq-client'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions (FAQ)',
  description:
    'Find answers to common questions about orders, shipping, payment methods, returns, and customer service.',
}

export default function FaqPage() {
  return <FaqClient />
}