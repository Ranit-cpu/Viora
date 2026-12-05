
import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

const KEY = 'viora.sidebar.collapsed'

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(KEY) === '1'
  )

  const [mobileOpen, setMobileOpen] = useState(false)

  const toggle = () =>
    setCollapsed((c) => {
      localStorage.setItem(KEY, c ? '0' : '1')
      return !c
    })

  return (
    <div className="min-h-screen bg-canvas">

      <Sidebar
        collapsed={collapsed}
        onToggle={toggle}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div
        className={`min-h-screen transition-all duration-300 ${
          collapsed ? 'lg:pl-[84px]' : 'lg:pl-[264px]'
        }`}
      >
        <TopBar onOpenMobile={() => setMobileOpen(true)} />

        <main className="mx-auto w-full max-w-[1600px] px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  )
}