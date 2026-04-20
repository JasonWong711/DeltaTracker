import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from 'antd'
import MainLayout from './layouts/MainLayout'
import HomePage from './pages/HomePage'
import TradingPage from './pages/TradingPage'
import MarketPage from './pages/MarketPage'
import ItemDetailPage from './pages/ItemDetailPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import UserPage from './pages/UserPage'
import CredentialsPage from './pages/CredentialsPage'
import TradesPage from './pages/TradesPage'
import './index.css'

const { Content } = Layout

function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/trading" element={<TradingPage />} />
          <Route path="/trading/:id" element={<ItemDetailPage type="trading" />} />
          <Route path="/market" element={<MarketPage />} />
          <Route path="/market/:id" element={<ItemDetailPage type="market" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/user" element={<UserPage />} />
          <Route path="/settings" element={<CredentialsPage />} />
          <Route path="/trades" element={<TradesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MainLayout>
    </BrowserRouter>
  )
}

export default App
