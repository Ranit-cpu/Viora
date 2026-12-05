import type { LucideIcon } from 'lucide-react'
import { PlugZap } from 'lucide-react'
import { EmptyState } from '../components/common/EmptyState'

export default function NotConnected({ icon, title }: { icon?: LucideIcon; title: string }) {
  return (
    <EmptyState icon={icon ?? PlugZap} title={title}>
      This page is built in a later stage, after its backend endpoints are confirmed.
    </EmptyState>
  )
}