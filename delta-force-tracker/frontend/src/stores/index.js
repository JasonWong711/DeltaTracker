import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// 用户状态
export const useUserStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoggedIn: false,
      
      setUser: (user) => set({ user, isLoggedIn: !!user }),
      setToken: (token) => {
        localStorage.setItem('token', token)
        set({ token })
      },
      logout: () => {
        localStorage.removeItem('token')
        set({ user: null, token: null, isLoggedIn: false })
      }
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({ user: state.user, token: state.token, isLoggedIn: state.isLoggedIn })
    }
  )
)

// 物品状态
export const useItemStore = create((set) => ({
  tradingItems: [],
  marketItems: [],
  currentItem: null,
  priceHistory: null,
  loading: false,
  error: null,
  
  setTradingItems: (items) => set({ tradingItems: items }),
  setMarketItems: (items) => set({ marketItems: items }),
  setCurrentItem: (item) => set({ currentItem: item }),
  setPriceHistory: (history) => set({ priceHistory: history }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error })
}))

// 收藏状态
export const useFavoriteStore = create(
  persist(
    (set, get) => ({
      favorites: [],
      
      addFavorite: (item) => set((state) => ({
        favorites: [...state.favorites, item]
      })),
      
      removeFavorite: (itemId) => set((state) => ({
        favorites: state.favorites.filter(f => f.id !== itemId)
      })),
      
      isFavorite: (itemId) => get().favorites.some(f => f.id === itemId)
    }),
    {
      name: 'favorites-storage'
    }
  )
)
