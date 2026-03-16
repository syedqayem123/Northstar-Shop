import { useEffect, useMemo, useState } from "react";

const API_BASE_URL = "http://localhost:8080/api";
const SESSION_STORAGE_KEY = "northstar-user";

const initialCheckout = {
  firstName: "",
  lastName: "",
  email: "",
  address: "",
  city: "",
  country: ""
};

const initialAuth = {
  firstName: "",
  lastName: "",
  email: "",
  password: ""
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
  const [checkout, setCheckout] = useState(() => ({ ...initialCheckout }));
  const [loginForm, setLoginForm] = useState(() => ({ ...initialAuth }));
  const [registerForm, setRegisterForm] = useState(() => ({ ...initialAuth }));
  const [user, setUser] = useState(() => {
    const storedUser = window.localStorage.getItem(SESSION_STORAGE_KEY);
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState("");
  const [authError, setAuthError] = useState("");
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

  useEffect(() => {
    if (!user) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      setOrders([]);
      setCheckout({ ...initialCheckout });
      return;
    }

    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    setCheckout((current) => ({
      ...current,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email
    }));
  }, [user]);

  useEffect(() => {
    async function loadOrders() {
      if (!user) {
        return;
      }

      setOrdersLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/orders/my?userId=${user.id}`);
        if (!response.ok) {
          throw new Error("Unable to load your orders right now.");
        }
        const data = await response.json();
        setOrders(data);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setOrdersLoading(false);
      }
    }

    loadOrders();
  }, [user, orderResult]);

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
          userId: user.id,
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
      setCheckout((current) => ({
        ...current,
        address: "",
        city: "",
        country: ""
      }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAuthSubmit(event, mode) {
    event.preventDefault();
    setAuthLoading(true);
    setAuthError("");

    const formData = mode === "login" ? loginForm : registerForm;
    const endpoint = mode === "login" ? "login" : "register";

    try {
      const response = await fetch(`${API_BASE_URL}/auth/${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const problem = await response.json().catch(() => null);
        throw new Error(problem?.message || `Unable to ${mode}.`);
      }

      const data = await response.json();
      setUser(data);
      setOrderResult(null);
      setAuthError("");
      setLoginForm((current) => ({ ...current, password: "", email: data.email }));
      setRegisterForm({ ...initialAuth });
    } catch (requestError) {
      setAuthError(requestError.message);
    } finally {
      setAuthLoading(false);
    }
  }

  function logout() {
    setUser(null);
    setCart([]);
    setOrderResult(null);
    setError("");
    setAuthError("");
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
          <span>{user ? "Signed in" : "Account access"}</span>
          <strong>
            {user
              ? `${user.firstName} ${user.lastName}`
              : `${cart.reduce((sum, item) => sum + item.quantity, 0)} items in cart`}
          </strong>
          <p>
            {user
              ? `Logged in as ${user.email}. Your order history is ready below.`
              : "Create an account or log in to see the products you have ordered."}
          </p>
          {user ? (
            <button className="secondary-button" onClick={logout}>
              Log out
            </button>
          ) : null}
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
          {!user ? (
            <section className="panel-card auth-stack">
              <div className="section-heading compact">
                <p className="eyebrow">Account</p>
                <h2>Login or register</h2>
              </div>

              <form className="checkout-form" onSubmit={(event) => handleAuthSubmit(event, "login")}>
                <input
                  type="email"
                  placeholder="Email address"
                  value={loginForm.email}
                  onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })}
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={loginForm.password}
                  onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
                  required
                />
                <button type="submit" disabled={authLoading}>
                  {authLoading ? "Signing in..." : "Log in"}
                </button>
              </form>

              <form className="checkout-form" onSubmit={(event) => handleAuthSubmit(event, "register")}>
                <div className="form-grid">
                  <input
                    placeholder="First name"
                    value={registerForm.firstName}
                    onChange={(event) =>
                      setRegisterForm({ ...registerForm, firstName: event.target.value })
                    }
                    required
                  />
                  <input
                    placeholder="Last name"
                    value={registerForm.lastName}
                    onChange={(event) =>
                      setRegisterForm({ ...registerForm, lastName: event.target.value })
                    }
                    required
                  />
                </div>
                <input
                  type="email"
                  placeholder="Email address"
                  value={registerForm.email}
                  onChange={(event) => setRegisterForm({ ...registerForm, email: event.target.value })}
                  required
                />
                <input
                  type="password"
                  placeholder="Create password"
                  value={registerForm.password}
                  onChange={(event) => setRegisterForm({ ...registerForm, password: event.target.value })}
                  required
                />
                <button type="submit" disabled={authLoading}>
                  {authLoading ? "Creating..." : "Create account"}
                </button>
              </form>

              {authError ? <p className="feedback error">{authError}</p> : null}
            </section>
          ) : (
            <>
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
                readOnly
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

          <section className="panel-card">
            <div className="section-heading compact">
              <p className="eyebrow">My orders</p>
              <h2>Ordered products</h2>
            </div>

            {ordersLoading ? (
              <p className="status-card">Loading your order history...</p>
            ) : orders.length === 0 ? (
              <p className="status-card">You have not placed an order yet.</p>
            ) : (
              <div className="orders-list">
                {orders.map((order) => (
                  <article key={order.id} className="order-card">
                    <div className="summary-row">
                      <strong>{order.orderNumber}</strong>
                      <span>{formatCurrency(order.total)}</span>
                    </div>
                    <p className="order-meta">
                      {new Date(order.createdAt).toLocaleString("en-US")}
                    </p>
                    <div className="order-items">
                      {order.items.map((item) => (
                        <div key={`${order.id}-${item.productId}`} className="order-item-row">
                          <span>{item.productName}</span>
                          <span>x{item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
            </>
          )}
        </aside>
      </main>
    </div>
  );
}

export default App;
