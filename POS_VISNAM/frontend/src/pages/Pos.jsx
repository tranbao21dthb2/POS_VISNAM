import { useEffect, useMemo, useState } from 'react';
import { api } from '../api';

function formatCurrency(amount) {
  return amount?.toLocaleString('vi-VN') + ' VND';
}

const ITEMS_PER_PAGE = 6;

export default function PosPage() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    api.fetchProducts().then(setProducts).catch((err) => setError(err.message));
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(product =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          quantity: 1,
        },
      ];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item))
        .filter((item) => item.quantity > 0),
    );
  };

  const removeItem = (id) => setCart((prev) => prev.filter((item) => item.id !== id));

  const [confirmOpen, setConfirmOpen] = useState(false);

  const checkout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    setError('');
    setToast('');
    try {
      const payload = cart.map((item) => ({ productId: item.id, quantity: item.quantity }));
      await api.createOrder(payload);
      setCart([]);
      setToast('Thanh toán thành công!');
      setConfirmOpen(false);
    } catch (err) {
      setError(err.message || 'Thanh toán thất bại');
    } finally {
      setLoading(false);
      setTimeout(() => setToast(''), 3000);
    }
  };

  return (
    <div className="grid">
      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>🍜 Thực Đơn</h2>
            <p className="muted">Chạm để thêm món vào giỏ hàng</p>
          </div>
        </div>
        {error && <div className="alert">{error}</div>}
        
        <div className="search-bar">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Tìm kiếm món ăn..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="search-input"
          />
          {searchTerm && (
            <button
              className="clear-search"
              onClick={() => setSearchTerm('')}
              type="button"
            >
              ✕
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="empty-state">
            <p className="muted">Không tìm thấy món ăn nào</p>
          </div>
        ) : (
          <>
            <div className="products">
              {paginatedProducts.map((product) => (
                <button
                  key={product.id}
                  className="product-card"
                  type="button"
                  onClick={() => addToCart(product)}
                >
                  <div className="product-thumb">
                    <img src={product.imageUrl} alt={product.name} loading="lazy" />
                  </div>
                  <div className="product-info">
                    <span className="product-name">{product.name}</span>
                    <span className="price-chip">{formatCurrency(product.price)}</span>
                  </div>
                </button>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-btn"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  type="button"
                >
                  ← Trước
                </button>
                <div className="pagination-info">
                  <span>Trang {currentPage} / {totalPages}</span>
                </div>
                <button
                  className="pagination-btn"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  type="button"
                >
                  Sau →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="panel cart-panel">
        <div className="panel-header">
          <div>
            <h2>🛒 Giỏ Hàng</h2>
            <p className="muted">
              {cart.length === 0 ? 'Giỏ hàng trống' : `${cart.length} món trong giỏ`}
            </p>
          </div>
        </div>

        <div className="cart">
          {cart.map((item) => (
            <div key={item.id} className="cart-row">
              <div className="cart-main">
                {item.imageUrl && (
                  <div className="cart-thumb">
                    <img src={item.imageUrl} alt={item.name} loading="lazy" />
                  </div>
                )}
                <div>
                  <strong>{item.name}</strong>
                  <p className="muted">{formatCurrency(item.price)}</p>
                </div>
              </div>
              <div className="cart-actions">
                <div className="quantity">
                  <button type="button" onClick={() => updateQuantity(item.id, -1)}>-</button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(item.id, 1)}>+</button>
                </div>
                <strong>{formatCurrency(item.price * item.quantity)}</strong>
                <button className="ghost remove-btn" type="button" onClick={() => removeItem(item.id)}>
                  🗑️ Xóa
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="checkout">
          <div className="total-section">
            <p className="muted">Tổng cộng</p>
            <h2 className="total-amount">{formatCurrency(total)}</h2>
          </div>
          <div className="checkout-actions">
            <button
              className="primary checkout-btn"
              type="button"
              disabled={loading || cart.length === 0}
              onClick={() => setConfirmOpen(true)}
            >
              {loading ? '⏳ Đang xử lý...' : '💳 Thanh Toán'}
            </button>
            {cart.length > 0 && (
              <button
                className="ghost clear-btn"
                type="button"
                onClick={() => setCart([])}
              >
                🗑️ Xóa Tất Cả
              </button>
            )}
          </div>
        </div>

        {toast && <div className="toast">✅ {toast}</div>}
      </div>
      {confirmOpen && (
        <div className="modal-backdrop" onClick={() => !loading && setConfirmOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>💳 Xác Nhận Thanh Toán</h3>
            <p className="muted">Bạn đang đặt đơn hàng này</p>
            <div className="modal-summary">
              <div>
                <strong>{cart.length} món</strong>
              </div>
              <strong className="modal-total">{formatCurrency(total)}</strong>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="ghost"
                onClick={() => setConfirmOpen(false)}
                disabled={loading}
              >
                Hủy
              </button>
              <button
                type="button"
                className="primary"
                disabled={loading}
                onClick={checkout}
              >
                {loading ? '⏳ Đang xử lý...' : '✓ Xác Nhận'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

