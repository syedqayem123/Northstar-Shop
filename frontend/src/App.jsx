import { useEffect, useMemo, useState } from "react";

const API_BASE_URL = "http://localhost:8080/api";

const initialCheckout = {
  firstName: "",
  lastName: "",
  email: "",
  address: "",
  city: "",
  country: ""
};

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);
}

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [checkout, setCheckout] = useState(initialCheckout);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderResult, setOrderResult] = useState(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch(`${API_BASE_URL}/products`);
        if (!response.ok) {
          throw new Error("Unable to load products right now.");
        }
        const data = await response.json();
        setProducts(data);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const cartItems = useMemo(() => {
    return cart.map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      return {
        ...item,
        product,
        lineTotal: product ? product.price * item.quantity : 0
      };
    });
  }, [cart, products]);

  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.lineTotal, 0);
  }, [cartItems]);

  function addToCart(productId) {
    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.productId === productId);
      if (existing) {
        return currentCart.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentCart, { productId, quantity: 1 }];
    });
  }

  function updateQuantity(productId, nextQuantity) {
    if (nextQuantity <= 0) {
      setCart((currentCart) =>
        currentCart.filter((item) => item.productId !== productId)
      );
      return;
    }

    setCart((currentCart) =>
      currentCart.map((item) =>
        item.productId === productId
          ? { ...item, quantity: nextQuantity }
          : item
      )
    );
  }

  async function submitOrder(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setOrderResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          customer: checkout,
          items: cart
        })
      });

      if (!response.ok) {
        const problem = await response.text();
        throw new Error(problem || "Checkout failed.");
      }

      const data = await response.json();
      setOrderResult(data);
      setCart([]);
      setCheckout(initialCheckout);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-shell">
      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Northstar Shop</p>
          <h1>Gear up with a modern storefront powered by React and Spring Boot.</h1>
          <p className="hero-text">
            Browse curated products, add items to your cart, and place orders
            through a backend API designed for extension.
          </p>
          <a href="#catalog" className="hero-cta">
            Explore collection
          </a>
        </div>
        <div className="hero-card">
          <span>Fast checkout</span>
          <strong>{cart.reduce((sum, item) => sum + item.quantity, 0)} items in cart</strong>
          <p>Start with this starter app and extend it with auth, payments, and persistence.</p>
        </div>
      </header>

      <main className="content-grid">
        <section id="catalog" className="catalog-section">
          <div className="section-heading">
            <p className="eyebrow">Featured products</p>
            <h2>Ready-to-shop inventory</h2>
          </div>

          {loading ? (
            <p className="status-card">Loading products...</p>
          ) : (
            <div className="product-grid">
              {products.map((product) => (
                <article key={product.id} className="product-card">
                  <img src={product.imageUrl} alt={product.name} />
                  <div className="product-card-body">
                    <div className="product-meta">
                      <span>{product.category}</span>
                      <span>{Array(product.rating).fill("★").join("")}</span>
                    </div>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                    <ul>
                      {product.highlights.map((highlight) => (
                        <li key={highlight}>{highlight}</li>
                      ))}
                    </ul>
                    <div className="product-footer">
                      <strong>{formatCurrency(product.price)}</strong>
                      <button onClick={() => addToCart(product.id)}>Add to cart</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="checkout-panel">
          <section className="panel-card">
            <div className="section-heading compact">
              <p className="eyebrow">Your cart</p>
              <h2>Checkout</h2>
            </div>

            {cartItems.length === 0 ? (
              <p className="status-card">Your cart is empty. Add a few products to begin.</p>
            ) : (
              <div className="cart-list">
                {cartItems.map((item) => (
                  <div key={item.productId} className="cart-item">
                    <div>
                      <strong>{item.product?.name}</strong>
                      <p>{formatCurrency(item.lineTotal)}</p>
                    </div>
                    <div className="quantity-controls">
                      <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}>
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>
                        +
                      </button>
                    </div>
                  </div>
                ))}
                <div className="summary-row">
                  <span>Subtotal</span>
                  <strong>{formatCurrency(subtotal)}</strong>
                </div>
              </div>
            )}
          </section>

          <section className="panel-card">
            <form className="checkout-form" onSubmit={submitOrder}>
              <div className="section-heading compact">
                <p className="eyebrow">Delivery details</p>
                <h2>Place order</h2>
              </div>

              <div className="form-grid">
                <input
                  placeholder="First name"
                  value={checkout.firstName}
                  onChange={(event) =>
                    setCheckout({ ...checkout, firstName: event.target.value })
                  }
                  required
                />
                <input
                  placeholder="Last name"
                  value={checkout.lastName}
                  onChange={(event) =>
                    setCheckout({ ...checkout, lastName: event.target.value })
                  }
                  required
                />
              </div>
              <input
                type="email"
                placeholder="Email address"
                value={checkout.email}
                onChange={(event) =>
                  setCheckout({ ...checkout, email: event.target.value })
                }
                required
              />
              <input
                placeholder="Street address"
                value={checkout.address}
                onChange={(event) =>
                  setCheckout({ ...checkout, address: event.target.value })
                }
                required
              />
              <div className="form-grid">
                <input
                  placeholder="City"
                  value={checkout.city}
                  onChange={(event) =>
                    setCheckout({ ...checkout, city: event.target.value })
                  }
                  required
                />
                <input
                  placeholder="Country"
                  value={checkout.country}
                  onChange={(event) =>
                    setCheckout({ ...checkout, country: event.target.value })
                  }
                  required
                />
              </div>

              <button type="submit" disabled={cartItems.length === 0 || submitting}>
                {submitting ? "Submitting..." : "Confirm order"}
              </button>
            </form>

            {error ? <p className="feedback error">{error}</p> : null}
            {orderResult ? (
              <div className="feedback success">
                <strong>{orderResult.message}</strong>
                <p>Order number: {orderResult.orderNumber}</p>
                <p>Total charged: {formatCurrency(orderResult.total)}</p>
              </div>
            ) : null}
          </section>
        </aside>
      </main>
    </div>
  );
}

export default App;
