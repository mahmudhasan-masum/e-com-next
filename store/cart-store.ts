import { CartType } from "@/type/cart";
import { createStore } from "zustand/vanilla";
import { persist, createJSONStorage } from "zustand/middleware";

// Cart State
export interface CartStoreState {
  carts: CartType[];
}

// Cart Actions
export interface CounterActions {
  addToCart: (cart: CartType) => void;
  removeFormCart: (id: number) => void;
  decrementQuantity: (id: number) => void;
  incrementQuantity: (id: number) => void;
}

// Complete Store Type
export interface CounterStore extends CartStoreState, CounterActions {}

// Default State
export const defaultInitState: CartStoreState = {
  carts: [],
};

// Create Cart Store
export const createCartStore = (
  initState: CartStoreState = defaultInitState
) => {
  return createStore<CounterStore>()(
    persist(
      (set) => ({
        ...initState,

        // =================================
        // ADD TO CART
        // =================================

        addToCart: (cart) =>
          set((state) => {
            // একই Product এবং একই Size আগে আছে কিনা
            const existingProduct = state.carts.find(
              (item) =>
                item.product_id === cart.product_id &&
                item.price_and_size_id === cart.price_and_size_id
            );

            // আগে থেকে থাকলে Quantity বাড়বে
            if (existingProduct) {
              return {
                carts: state.carts.map((item) =>
                  item.product_id === cart.product_id &&
                  item.price_and_size_id === cart.price_and_size_id
                    ? {
                        ...item,
                        quantity: item.quantity + cart.quantity,
                      }
                    : item
                ),
              };
            }

            // নতুন Product হলে Cart-এ যোগ হবে
            return {
              carts: [...state.carts, { ...cart }],
            };
          }),

        // =================================
        // REMOVE FROM CART
        // =================================

        removeFormCart: (id) =>
          set((state) => ({
            carts: state.carts.filter((item) => item.id !== id),
          })),

        // =================================
        // DECREMENT QUANTITY
        // =================================

        decrementQuantity: (id) =>
          set((state) => ({
            carts: state.carts.map((item) =>
              item.id === id
                ? {
                    ...item,
                    quantity: Math.max(1, item.quantity - 1),
                  }
                : item
            ),
          })),

        // =================================
        // INCREMENT QUANTITY
        // =================================

        incrementQuantity: (id) =>
          set((state) => ({
            carts: state.carts.map((item) =>
              item.id === id
                ? {
                    ...item,
                    quantity: item.quantity + 1,
                  }
                : item
            ),
          })),
      }),

      // =================================
      // LOCAL STORAGE
      // =================================

      {
        name: "cart-storeg",

        storage: createJSONStorage(() => localStorage),

        skipHydration: true,
      }
    )
  );
};