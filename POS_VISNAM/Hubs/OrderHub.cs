using Microsoft.AspNetCore.SignalR;
using POS_VISNAM.Models;

namespace POS_VISNAM.Hubs;

public class OrderHub : Hub
{
    public const string OrderCreatedEvent = "OrderCreated";

}

