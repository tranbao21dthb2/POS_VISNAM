import { useEffect, useState, useRef } from 'react';
import { HubConnectionBuilder } from '@microsoft/signalr';
import { api } from '../api';

function formatCurrency(amount) {
  return amount?.toLocaleString('vi-VN') + ' VND';
}

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

export default function RealtimePage() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('connecting');
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [unreadOrders, setUnreadOrders] = useState(new Set());
  const [notification, setNotification] = useState(null);
  const orderRefs = useRef({});
  const initialLoadRef = useRef(true);

  // Request browser notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);


  // Show browser notification
  const showBrowserNotification = (order) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const totalItems = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
      new Notification('🆕 Đơn Hàng Mới!', {
        body: `${totalItems} món - ${formatCurrency(order.totalAmount)}`,
        icon: '/vite.svg',
        tag: order.id,
        requireInteraction: false
      });
    }
  };

  // Load read orders from localStorage
  const loadReadOrders = () => {
    try {
      const stored = localStorage.getItem('pos_visnam_read_orders');
      if (stored) {
        return new Set(JSON.parse(stored));
      }
    } catch (err) {
      console.error('Error loading read orders:', err);
    }
    return new Set();
  };

  // Save read orders to localStorage
  const saveReadOrders = (readSet) => {
    try {
      localStorage.setItem('pos_visnam_read_orders', JSON.stringify(Array.from(readSet)));
    } catch (err) {
      console.error('Error saving read orders:', err);
    }
  };


  // Mark order as read
  const markAsRead = (orderId) => {
    setUnreadOrders((prev) => {
      const newSet = new Set(prev);
      newSet.delete(orderId);
      
      // Save to localStorage
      const readSet = loadReadOrders();
      readSet.add(orderId);
      saveReadOrders(readSet);
      
      return newSet;
    });
  };

  const upsertOrder = (incoming) => {
    setOrders((prev) => {
      const idx = prev.findIndex((o) => o.id === incoming.id);
      const isNewOrder = idx === -1;
      
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = incoming;
        return copy.sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));
      }
      
      const newOrders = [incoming, ...prev].sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));
      
      // If this is a new order (not from initial load), check if it's unread
      if (isNewOrder && !initialLoadRef.current) {
        const readOrders = loadReadOrders();
        const isRead = readOrders.has(incoming.id);
        
        // Only mark as unread if not in readOrders list
        if (!isRead) {
          setUnreadOrders((prev) => new Set(prev).add(incoming.id));
          setNotification({
            message: `🆕 Đơn hàng mới: ${formatCurrency(incoming.totalAmount)}`,
            orderId: incoming.id
          });
          showBrowserNotification(incoming);
          
          // Auto hide notification after 5 seconds
          setTimeout(() => {
            setNotification(null);
          }, 5000);
        }
      }
      
      return newOrders;
    });
  };

  useEffect(() => {
    let connection;
    let isMounted = true;

    async function start() {
      try {
        setStatus('connecting');
        setError('');
        
        // Load read orders from localStorage
        const readOrders = loadReadOrders();
        
        const initial = await api.fetchOrders();
        if (isMounted) {
          const unique = [];
          const seen = new Set();
          const newUnreadOrders = new Set();
          
          initial.forEach((o) => {
            if (!seen.has(o.id)) {
              seen.add(o.id);
              unique.push(o);
              
              // Simple logic: if order is NOT in readOrders list, it's unread
              const isRead = readOrders.has(o.id);
              if (!isRead) {
                newUnreadOrders.add(o.id);
              }
            }
          });
          
          unique.sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt));
          setOrders(unique);
          
          // Set unread orders from localStorage
          setUnreadOrders(newUnreadOrders);
          
          // Show notification if there are unread orders
          if (newUnreadOrders.size > 0) {
            const newestUnread = unique.find(o => newUnreadOrders.has(o.id));
            if (newestUnread) {
              setNotification({
                message: `🆕 ${newUnreadOrders.size} đơn hàng mới chưa xem`,
                orderId: newestUnread.id
              });
              setTimeout(() => {
                setNotification(null);
              }, 5000);
            }
          }
          
          initialLoadRef.current = false; // Mark initial load as complete
        }

        connection = new HubConnectionBuilder()
          .withUrl(`${api.baseUrl}/orderHub`)
          .withAutomaticReconnect()
          .build();

        connection.on('OrderCreated', (order) => {
          upsertOrder(order);
        });

        await connection.start();
        if (isMounted) setStatus('connected');
      } catch (err) {
        console.error(err);
        if (isMounted) {
          setStatus('error');
          setError(err.message || 'Failed to connect');
        }
      }
    }

    start();

    return () => {
      isMounted = false;
      if (connection) {
        connection.stop();
      }
    };
  }, []);

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2>📊 Đơn Hàng Realtime</h2>
          <p className="muted">Cập nhật tự động khi có đơn hàng mới</p>
        </div>
        <span className={`badge badge-${status}`}>
          {status === 'connected' ? '🟢 Đang kết nối' : status === 'connecting' ? '🟡 Đang kết nối' : '🔴 Lỗi'}
        </span>
      </div>

      {error && <div className="alert">⚠️ {error}</div>}

      {notification && (
        <div className="notification-toast">
          <div className="notification-content">
            <span>🔔 {notification.message}</span>
            <button
              type="button"
              className="notification-close"
              onClick={() => {
                markAsRead(notification.orderId);
                setNotification(null);
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {unreadOrders.size > 0 && (
        <div className="unread-badge">
          {unreadOrders.size} đơn hàng mới chưa xem
        </div>
      )}

      <div className="orders">
        {orders.length === 0 && (
          <div className="empty-state">
            <p className="muted">📭 Chưa có đơn hàng nào</p>
          </div>
        )}
        {orders.map((order) => {
          const isUnread = unreadOrders.has(order.id);
          return (
            <button
              key={order.id}
              ref={(el) => (orderRefs.current[order.id] = el)}
              className={`order-card ${isUnread ? 'order-card-unread' : ''}`}
              type="button"
              onClick={() => {
                markAsRead(order.id);
                setSelected(order);
              }}
            >
              {isUnread && <span className="new-badge">MỚI</span>}
              <div className="order-row">
                <strong>🧾 #{order.id.slice(0, 8).toUpperCase()}</strong>
                <span className="order-time">🕐 {formatTime(order.paidAt)}</span>
              </div>
              <div className="order-row">
                <span className="order-items">🍽️ {order.items?.length ?? 0} món</span>
                <strong className="order-amount">{formatCurrency(order.totalAmount)}</strong>
              </div>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>🧾 Chi Tiết Đơn Hàng #{selected.id.slice(0, 8).toUpperCase()}</h3>
            <p className="muted">🕐 {formatTime(selected.paidAt)}</p>
            <div className="order-detail">
              {(selected.items || []).map((item) => (
                <div key={item.productId} className="order-detail-row">
                  <div>
                    <strong>{item.productName}</strong>
                    <p className="muted">
                      {item.quantity} × {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <strong>{formatCurrency(item.lineTotal)}</strong>
                </div>
              ))}
            </div>
            <div className="modal-summary">
              <strong>Tổng cộng</strong>
              <strong className="modal-total">{formatCurrency(selected.totalAmount)}</strong>
            </div>
            <div className="modal-actions">
              <button type="button" className="primary" onClick={() => setSelected(null)}>
                ✓ Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
