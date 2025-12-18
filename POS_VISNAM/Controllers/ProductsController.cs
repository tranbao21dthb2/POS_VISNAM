using Microsoft.AspNetCore.Mvc;
using POS_VISNAM.Services;

namespace POS_VISNAM.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly InMemoryStore _store;

    public ProductsController(InMemoryStore store)
    {
        _store = store;
    }

    [HttpGet]
    public IActionResult GetProducts()
    {
        return Ok(_store.GetProducts());
    }
}

