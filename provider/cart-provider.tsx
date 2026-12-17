
'use client'

import {
  type ReactNode,
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react'

import { useStore } from 'zustand'

import {
  type CounterStore,
  createCartStore,
} from '@/store/cart-store'

export type CartStoreApi = ReturnType<typeof createCartStore>

export const CartStoreContext = createContext<CartStoreApi | undefined>(
  undefined
)

export interface CartStoreProviderProps {
  children: ReactNode
}

export const CartStoreProvider = ({
  children,
}: CartStoreProviderProps) => {

  const [store] = useState(() => createCartStore())

  // LocalStorage থেকে পুরোনো Cart Data Load করবে
  useEffect(() => {
    store.persist.rehydrate()
  }, [store])

  return (
    <CartStoreContext.Provider value={store}>
      {children}
    </CartStoreContext.Provider>
  )
}

export const useCartStore = <T,>(
  selector: (store: CounterStore) => T
): T => {

  const cartStoreContext = useContext(CartStoreContext)

  if (!cartStoreContext) {
    throw new Error(
      'useCartStore must be used within CartStoreProvider'
    )
  }

  return useStore(cartStoreContext, selector)
}
