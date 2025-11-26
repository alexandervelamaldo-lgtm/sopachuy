import React, { useMemo } from 'react'
import { useOrders } from '../hooks/useOrders'
import { useProducts } from '../hooks/useProducts'
import StatCard from '../components/ui/StatCard'
import SalesChart from '../components/ui/SalesChart'
import RecentOrders from '../components/ui/RecentOrders'

export const Dashboard: React.FC = () => {
  const { orders } = useOrders()
  const { products } = useProducts()

  const activeOrders = orders.filter(order => ['pending', 'preparing'].includes(order.status))

  const todaySales = orders
    .filter(order => new Date(order.createdAt).toDateString() === new Date().toDateString())
    .reduce((total, order) => total + order.total, 0)

  // simple last-7-days sales dataset
  const last7DaysSales = useMemo(() => {
    const days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      return d
    })
    return days.map(day => {
      const sum = orders
        .filter(o => new Date(o.createdAt).toDateString() === day.toDateString())
        .reduce((s, o) => s + o.total, 0)
      return Number(sum.toFixed(2))
    })
  }, [orders])

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600">Resumen general del restaurante</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard title="Pedidos Activos" value={activeOrders.length} icon={<span>🛒</span>} />
        <StatCard title="Ventas Hoy" value={`Bs. ${todaySales.toFixed(2)}`} icon={<span>💰</span>} />
        <StatCard title="Productos" value={products.length} icon={<span>📦</span>} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Ventas (últimos 7 días)</h2>
            </div>
            <SalesChart data={last7DaysSales} width={600} height={120} />
            <div className="mt-4 text-sm text-gray-500">Total últimos 7 días: Bs. {last7DaysSales.reduce((a,b)=>a+b,0).toFixed(2)}</div>
          </div>
        </div>

        <div>
          <RecentOrders orders={orders} />
        </div>
      </div>
    </div>
  )
}