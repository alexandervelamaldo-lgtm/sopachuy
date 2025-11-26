import database from '../config/database.js';

class Order {
  static async findAll(options = {}) {
    return new Promise((resolve, reject) => {
      let query = `
        SELECT o.*, 
               u.name as created_by_name,
               json_group_array(
                 json_object(
                   'id', oi.id,
                   'productId', oi.product_id,
                   'quantity', oi.quantity,
                   'specialInstructions', oi.special_instructions,
                   'price', oi.price,
                   'product', json_object(
                     'id', p.id,
                     'name', p.name,
                     'category', p.category
                   )
                 )
               ) as items
        FROM orders o
        LEFT JOIN users u ON o.created_by = u.id
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.id
      `;

      const params = [];
      if (options.where) {
        query += ` WHERE ${options.where}`;
        if (options.params) params.push(...options.params);
      }

      query += ` GROUP BY o.id ORDER BY o.created_at DESC`;

      database.getDB().all(query, params, (err, rows) => {
        if (err) reject(err);
        else {
          const orders = rows.map(row => ({
            ...row,
            items: JSON.parse(row.items).filter(item => item.productId !== null)
          }));
          resolve(orders);
        }
      });
    });
  }

  static async findById(id) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT o.*, 
               u.name as created_by_name,
               json_group_array(
                 json_object(
                   'id', oi.id,
                   'productId', oi.product_id,
                   'quantity', oi.quantity,
                   'specialInstructions', oi.special_instructions,
                   'price', oi.price,
                   'product', json_object(
                     'id', p.id,
                     'name', p.name,
                     'category', p.category
                   )
                 )
               ) as items
        FROM orders o
        LEFT JOIN users u ON o.created_by = u.id
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.id
        WHERE o.id = ?
        GROUP BY o.id
      `;

      database.getDB().get(query, [id], (err, row) => {
        if (err) reject(err);
        else if (!row) resolve(null);
        else {
          const order = {
            ...row,
            items: JSON.parse(row.items).filter(item => item.productId !== null)
          };
          resolve(order);
        }
      });
    });
  }

  static async create(orderData) {
    return new Promise(async (resolve, reject) => {
      const { tableNumber, items, notes, createdBy } = orderData;
      const orderId = `ord_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      try {
        // 1. Obtener todos los precios de los productos en una sola consulta
        const productIds = items.map(item => item.productId);
        const placeholders = productIds.map(() => '?').join(',');
        
        const products = await new Promise((resolve, reject) => {
          database.getDB().all(
            `SELECT id, price, name FROM products WHERE id IN (${placeholders}) AND is_available = 1`,
            productIds,
            (err, rows) => {
              if (err) reject(err);
              else resolve(rows);
            }
          );
        });

        // 2. Validar y calcular total
        let total = 0;
        const processedItems = [];
        const productsMap = new Map(products.map(p => [p.id, p]));

        for (const item of items) {
          const product = productsMap.get(item.productId);
          if (!product) {
            throw new Error(`Producto no encontrado o no disponible: ${item.productId}`);
          }

          const itemTotal = product.price * item.quantity;
          total += itemTotal;
          processedItems.push({ ...item, price: product.price });
        }

        // 3. Transacción de inserción (serializada)
        database.getDB().serialize(() => {
          database.getDB().run('BEGIN TRANSACTION');

          database.getDB().run(
            'INSERT INTO orders (id, table_number, total, notes, created_by) VALUES (?, ?, ?, ?, ?)',
            [orderId, tableNumber, total, notes, createdBy],
            (err) => {
              if (err) {
                database.getDB().run('ROLLBACK');
                return reject(err);
              }
            }
          );

          const stmt = database.getDB().prepare(
            'INSERT INTO order_items (id, order_id, product_id, quantity, special_instructions, price) VALUES (?, ?, ?, ?, ?, ?)'
          );

          processedItems.forEach(item => {
            const itemId = `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            stmt.run([itemId, orderId, item.productId, item.quantity, item.specialInstructions, item.price]);
          });

          stmt.finalize((err) => {
            if (err) {
              database.getDB().run('ROLLBACK');
              return reject(err);
            }
            
            database.getDB().run('COMMIT', (err) => {
              if (err) reject(err);
              else {
                resolve({
                  id: orderId,
                  tableNumber,
                  items: processedItems,
                  total,
                  status: 'pending',
                  notes,
                  createdBy,
                  createdAt: new Date(),
                  updatedAt: new Date()
                });
              }
            });
          });
        });

      } catch (error) {
        reject(error);
      }
    });
  }

  static async updateStatus(id, status) {
    return new Promise((resolve, reject) => {
      const validStatuses = ['pending', 'preparing', 'ready', 'completed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        reject(new Error('Estado inválido'));
        return;
      }

      database.getDB().run(
        'UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [status, id],
        function(err) {
          if (err) reject(err);
          else if (this.changes === 0) reject(new Error('Pedido no encontrado'));
          else resolve({ message: 'Estado actualizado correctamente', status });
        }
      );
    });
  }

  static async findByStatus(status) {
    return this.findAll({
      where: 'o.status = ?',
      params: [status]
    });
  }

  static async getDailySales(date) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT 
          COUNT(*) as total_orders,
          SUM(total) as total_sales,
          AVG(total) as average_order_value
        FROM orders 
        WHERE DATE(created_at) = DATE(?) AND status = 'completed'
      `;

      database.getDB().get(query, [date], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }
}

export default Order;