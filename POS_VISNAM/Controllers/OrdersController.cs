using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using POS_VISNAM.Hubs;
using POS_VISNAM.Models;
using POS_VISNAM.Services;

namespace POS_VISNAM.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly InMemoryStore _store;
    private readonly IHubContext<OrderHub> _hubContext;

    public OrdersController(InMemoryStore store, IHubContext<OrderHub> hubContext)
    {
        _store = store;
        _hubContext = hubContext;
    }

    [HttpGet]
    public IActionResult GetOrders()
    {
        return Ok(_store.GetOrders());
    }

    [HttpPost]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request)
    {
        if (request?.Items == null || request.Items.Count == 0)
        {
            return BadRequest("Order must contain at least one item.");
        }

        var orderItems = new List<OrderItem>();

        foreach (var item in request.Items)
        {
            if (item.Quantity <= 0)
            {
                return BadRequest("Quantity must be greater than zero.");
            }

            var product = _store.FindProduct(item.ProductId);
            if (product is null)
            {
                return BadRequest($"Product not found: {item.ProductId}");
            }

            orderItems.Add(new OrderItem(product.Id, product.Name, product.Price, item.Quantity));
        }

        var total = orderItems.Sum(i => i.LineTotal);
        var order = new Order
        {
            Items = orderItems,
            TotalAmount = total,
            PaidAt = DateTimeOffset.UtcNow
        };

        _store.AddOrder(order);
        await _hubContext.Clients.All.SendAsync(OrderHub.OrderCreatedEvent, order);

        return CreatedAtAction(nameof(GetOrders), new { id = order.Id }, order);
    }
}

