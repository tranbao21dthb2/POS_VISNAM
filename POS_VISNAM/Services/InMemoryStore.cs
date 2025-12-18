using POS_VISNAM.Models;

namespace POS_VISNAM.Services;

public class InMemoryStore
{
    private readonly List<Product> _products;
    private readonly List<Order> _orders = new();
    private readonly object _lock = new();

    public InMemoryStore()
    {
        _products = new List<Product>
        {
            new(Guid.NewGuid(), "Phở Bò", 50000m, "https://images.unsplash.com/photo-1591814468924-caf88d1232e1?w=640"),
            new(Guid.NewGuid(), "Bún Chả", 45000m, "https://images.unsplash.com/photo-1559314809-0d155014e29e?w=640"),
            new(Guid.NewGuid(), "Bánh Mì", 25000m, "https://images.unsplash.com/photo-1598511726623-d2e9996892f0?w=640"),
            new(Guid.NewGuid(), "Cơm Tấm", 40000m, "https://images.unsplash.com/photo-1626804475297-41608ea09aeb?w=640"),
            new(Guid.NewGuid(), "Cà Phê Sữa Đá", 20000m, "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=640"),
            new(Guid.NewGuid(), "Gỏi Cuốn", 30000m, "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=640"),
            new(Guid.NewGuid(), "Bún Bò Huế", 50000m, "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=640"),
            new(Guid.NewGuid(), "Cà Phê Đen", 20000m, "https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=640")
        };
    }

    public IReadOnlyList<Product> GetProducts() => _products;

    public Product? FindProduct(Guid id) => _products.FirstOrDefault(p => p.Id == id);

    public IReadOnlyList<Order> GetOrders()
    {
        lock (_lock)
        {
            return _orders.ToList();
        }
    }

    public Order AddOrder(Order order)
    {
        lock (_lock)
        {
            _orders.Add(order);
        }
        return order;
    }
}

