
import Header from '@/components/layout/front-end/header'
import { CartStoreProvider } from '@/provider/cart-provider'
import React, { ReactNode } from 'react'

export default function ForntLayout({
  children
}: {
  children: ReactNode
}) {
  return (
    <CartStoreProvider>
      <div className="min-h-screen flex flex-col">

        <Header />

        <main className="flex-1">
          {children}
        </main>

     

      </div>
    </CartStoreProvider>
  )
}