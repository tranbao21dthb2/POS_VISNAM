namespace POS_VISNAM.Models;

public class Order
{
    public string Id { get; init; } = Guid.NewGuid().ToString("N");
    public List<OrderItem> Items { get; init; } = new();
    public decimal TotalAmount { get; init; }
    public DateTimeOffset PaidAt { get; init; } = DateTimeOffset.UtcNow;
}

