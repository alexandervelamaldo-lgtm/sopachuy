import React from 'react';
import { useOrders } from '../hooks/useOrders';
import { OrderStatus } from '../types';

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 border-yellow-300 text-yellow-800',
  preparing: 'bg-blue-100 border-blue-300 text-blue-800',
  ready: 'bg-green-100 border-green-300 text-green-800',
  completed: 'bg-gray-100 border-gray-300 text-gray-800',
  cancelled: 'bg-red-100 border-red-300 text-red-800',
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pendiente',
  preparing: 'Preparando',
  ready: 'Listo para servir',
  completed: 'Completado',
  cancelled: 'Cancelado',
};

export const ActiveOrders: React.FC = () => {
  const { orders, loading, updateStatus } = useOrders();

  const activeOrders = orders.filter(o => 
    ['pending', 'preparing', 'ready'].includes(o.status)
  ).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  if (loading) return <div className="p-6">Cargando pedidos...</div>;

  return (
    <div className="p-6 h-full flex flex-col">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Pedidos Activos</h1>
      <p className="text-gray-600 mb-6">Gestión de pedidos en cocina y barra</p>

      {activeOrders.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-xl">
          No hay pedidos activos en este momento
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 overflow-y-auto pb-10">
          {activeOrders.map(order => (
            <div 
              key={order.id} 
              className={`border-l-4 rounded-r-lg shadow-sm bg-white p-4 flex flex-col justify-between ${
                order.status === 'pending' ? 'border-yellow-400' :
                order.status === 'preparing' ? 'border-blue-400' :
                'border-green-400'
              }`}
            >
              <div>
                  <div className="flex justify-between items-center mb-2">
                    {order.orderType === 'takeaway' ? (
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-red-600">🥡 Para Llevar</span>
                        <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full font-bold">BARRA</span>
                      </div>
                    ) : (
                      <span className="text-2xl font-bold text-gray-900">Mesa {order.tableNumber}</span>
                    )}
                    <span className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                
                <div className={`inline-block px-2 py-1 rounded text-xs font-semibold mb-4 ${STATUS_COLORS[order.status]}`}>
                  {STATUS_LABELS[order.status]}
                </div>

                <div className="space-y-2 mb-4">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm border-b border-gray-100 last:border-0 pb-1">
                      <div>
                        <span className="font-bold mr-2">{item.quantity}x</span>
                        <span>{item.product?.name || 'Producto'}</span>
                      </div>
                      {item.specialInstructions && (
                        <div className="text-red-500 text-xs italic w-full pl-6">
                          * {item.specialInstructions}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                
                {order.notes && (
                  <div className="bg-yellow-50 p-2 rounded text-sm text-gray-700 mb-4 italic">
                    Note: "{order.notes}"
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 mt-auto">
                {order.status === 'pending' && (
                  <button 
                    onClick={() => updateStatus(order.id, 'preparing')}
                    className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors font-medium"
                  >
                    Marcar Preparando
                  </button>
                )}
                {order.status === 'preparing' && (
                  <button 
                    onClick={() => updateStatus(order.id, 'ready')}
                    className="w-full py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors font-medium"
                  >
                    Marcar Listo
                  </button>
                )}
                {order.status === 'ready' && (
                  <button 
                    onClick={() => updateStatus(order.id, 'completed')}
                    className="w-full py-2 bg-gray-800 text-white rounded hover:bg-gray-900 transition-colors font-medium"
                  >
                    Finalizar / Entregar
                  </button>
                )}
                
                <button 
                  onClick={() => updateStatus(order.id, 'cancelled')}
                  className="w-full py-1 text-red-500 hover:bg-red-50 rounded text-sm transition-colors"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
