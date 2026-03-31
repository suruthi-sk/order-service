import { useCallback, useEffect, useRef, useState } from "react";
import { CART_API, PRODUCT_API, PAGE_SIZE, apiCall } from "./utils/api";
import { useWindowWidth } from "./hooks/useWindowWidth";
import { Toast } from "./components/Toast";
import { Skeleton } from "./components/Skeleton";
import { ProductCard } from "./components/ProductCard";
import { CartRow } from "./components/CartRow";
import { Pagination } from "./components/Pagination";
import { OrdersPage } from "./components/OrdersPage";

export default function App() {
  const vw       = useWindowWidth();
  const isMobile = vw < 640;
  const isTablet = vw >= 640 && vw < 1024;

  const [userId,          setUserId]          = useState("1");
  const [userInput,       setUserInput]       = useState("1");
  const [products,        setProducts]        = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [cartData,        setCartData]        = useState(null);
  const [cartLoading,     setCartLoading]     = useState(false);
  const [checkoutDone,    setCheckoutDone]    = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [toasts,          setToasts]          = useState([]);
  const [search,          setSearch]          = useState("");
  const [searchInput,     setSearchInput]     = useState("");
  const [sidebarOpen,     setSidebarOpen]     = useState(false);
  const [filter,          setFilter]          = useState("all");
  const [sortBy,          setSortBy]          = useState("default");
  const [page,            setPage]            = useState(1);
  const [mobileMenu,      setMobileMenu]      = useState(false);
  const [activeTab,       setActiveTab]       = useState("home");
  const toastIdRef = useRef(0);

  const showToast = (message, type = "success") => {
    const id = ++toastIdRef.current;
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  };

  useEffect(() => {
    (async () => {
      setProductsLoading(true);
      try {
        const hardcodedProducts = [
          {
            product_id: 1,
            product_name: "Premium Wireless Headphones",
            description: "Noise-cancelling over-ear headphones with 30-hour battery life and studio-quality sound.",
            price: 299.99,
            category: "Electronics",
            stock: 50,
            image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800"
          },
          {
            product_id: 2,
            product_name: "Minimalist Ceramic Mug",
            description: "Handcrafted ceramic coffee mug with a sleek matte finish. Perfect for your morning brew.",
            price: 24.50,
            category: "Home",
            stock: 120,
            image_url: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&q=80&w=800"
          },
          {
            product_id: 3,
            product_name: "Smart Fitness Watch",
            description: "Track your health, sleep, and workouts with this water-resistant smartwatch. Features built-in GPS.",
            price: 199.00,
            category: "Electronics",
            stock: 35,
            image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800"
          },
          {
            product_id: 4,
            product_name: "Organic Cotton T-Shirt",
            description: "Ultra-soft, sustainable cotton t-shirt in classic white. Unisex fit.",
            price: 35.00,
            category: "Apparel",
            stock: 200,
            image_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=800"
          },
          {
            product_id: 5,
            product_name: "Leather Weekend Duffel",
            description: "Genuine full-grain leather duffel bag, perfect for short trips and weekend getaways.",
            price: 145.00,
            category: "Accessories",
            stock: 20,
            image_url: "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&q=80&w=800"
          },
          {
            product_id: 6,
            product_name: "Aesthetic Desk Lamp",
            description: "Modern LED desk lamp with adjustable brightness and color temperature settings.",
            price: 89.99,
            category: "Home",
            stock: 45,
            image_url: "https://images.unsplash.com/photo-1518972554746-815237bba84b?auto=format&fit=crop&q=80&w=800"
          },
          {
            product_id: 7,
            product_name: "Wireless Ergonomic Mouse",
            description: "Designed for comfort and productivity. Features silent clicks and multi-device connection.",
            price: 55.00,
            category: "Electronics",
            stock: 80,
            image_url: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=800"
          },
          {
            product_id: 8,
            product_name: "Polarized Sunglasses",
            description: "Classic wayfarer style sunglasses with UV400 sun protection and polarized lenses.",
            price: 45.00,
            category: "Accessories",
            stock: 60,
            image_url: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&q=80&w=800"
          },
          {
            product_id: 9,
            product_name: "Smart Home Speaker",
            description: "Voice-controlled smart speaker with high-fidelity audio and built-in virtual assistant.",
            price: 129.50,
            category: "Electronics",
            stock: 40,
            image_url: "https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&q=80&w=800"
          },
          {
            product_id: 10,
            product_name: "Matte Black Water Bottle",
            description: "Insulated stainless steel water bottle keeps drinks cold for 24 hours or hot for 12 hours.",
            price: 32.00,
            category: "Home",
            stock: 150,
            image_url: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&q=80&w=800"
          }
        ];
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        setProducts(hardcodedProducts);
      } catch { showToast("Failed to load products", "error"); }
      finally   { setProductsLoading(false); }
    })();
  }, []);

  const loadCart = useCallback(async (uid = userId) => {
    setCartLoading(true);
    try {
      const data = await apiCall("GET", CART_API, `/getcartitems/${uid}`);
      setCartData(data.cart || null);
    } catch { setCartData(null); }
    finally   { setCartLoading(false); }
  }, [userId]);

  useEffect(() => { loadCart(); }, [loadCart]);

  const cartMap = {};
  (cartData?.items || []).forEach(i => { cartMap[String(i.product_id)] = i.quantity; });

  const categories = ["all", ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

  /* Filter + sort */
  let filtered = products.filter(p => {
    const q = search.toLowerCase();
    return (
      (p.product_name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)) &&
      (filter === "all" || p.category === filter)
    );
  });

  if (sortBy === "price-asc")  filtered = [...filtered].sort((a,b) => a.price - b.price);
  if (sortBy === "price-desc") filtered = [...filtered].sort((a,b) => b.price - a.price);
  if (sortBy === "name")       filtered = [...filtered].sort((a,b) => a.product_name?.localeCompare(b.product_name));
  if (sortBy === "stock")      filtered = [...filtered].sort((a,b) => b.stock - a.stock);

  const totalFiltered = filtered.length;
  const paginated     = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleFilterChange = (cat) => { setFilter(cat); setPage(1); };
  const handleSearch = () => { setSearch(searchInput); setPage(1); };
  const handleSortChange = (s) => { setSortBy(s); setPage(1); };

  /* Handlers */
  const handleAdd = async (product) => {
    try {
      await apiCall("POST", CART_API, `/additems/${userId}`, {
        product_id: Number(product.product_id), quantity: 1, price: Number(product.price),
      });
      showToast(`${product.product_name} added to cart`);
      await loadCart();
    } catch (e) { showToast(e.message, "error"); }
  };

  const handleUpdate = async (productId, qty) => {
    if (qty < 0) return;
    try {
      await apiCall("PATCH", CART_API, `/updatequantity/${userId}/${productId}`, { quantity: qty });
      await loadCart();
    } catch (e) { showToast(e.message, "error"); }
  };

  const handleRemove = async (productId) => {
    try {
      await apiCall("DELETE", CART_API, `/removeitem/${userId}/${productId}`);
      showToast("Item removed");
      await loadCart();
    } catch (e) { showToast(e.message, "error"); }
  };

  const handleClearCart = async () => {
    try {
      await apiCall("DELETE", CART_API, `/removecart/${userId}`);
      showToast("Cart cleared");
      await loadCart();
    } catch (e) { showToast(e.message, "error"); }
  };

  const handleCheckout = async () => {
    setCheckoutLoading(true);
    try {
      await apiCall("POST", CART_API, `/checkout/${userId}`);
      setCheckoutDone(true);
      setCartData(null);
    } catch (e) { showToast(e.message, "error"); }
    finally     { setCheckoutLoading(false); }
  };

  const handleLogout = async () => {
    try {
      await apiCall("POST", CART_API, `/logout/${userId}`);
      showToast("Logged out — cart saved");
    } catch (e) { showToast(e.message, "error"); }
  };

  const applyUser = () => { setUserId(userInput); setCartData(null); loadCart(userInput); };

  const totalItems = cartData?.total_items || 0;
  const grandTotal = cartData?.grand_total  || 0;

  const gridCols = isMobile
    ? "repeat(2,1fr)"
    : isTablet
    ? "repeat(3,1fr)"
    : "repeat(4,1fr)";

  return (
    <div style={{ fontFamily:"'DM Sans',sans-serif", background:"#f9fafb", minHeight:"100vh", color:"#111827" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      <style>{`
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; -webkit-font-smoothing:antialiased; -moz-osx-font-smoothing:grayscale; }
        html { -webkit-text-size-adjust:100%; text-size-adjust:100%; }
        img  { max-width:100%; display:block; }
        button { -webkit-appearance:none; appearance:none; touch-action:manipulation; font-family:inherit; }
        input, select { -webkit-appearance:none; appearance:none; font-family:inherit; }
        input:focus, button:focus, select:focus { outline:none; }
        ::-webkit-scrollbar { width:4px; height:4px; }
        ::-webkit-scrollbar-track { background:#f1f1f1; }
        ::-webkit-scrollbar-thumb { background:#d1d5db; border-radius:99px; }
        @keyframes toastIn   { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes shimmer   { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
        @keyframes fadeUp    { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes overlayIn { from{opacity:0} to{opacity:1} }
        @keyframes drawerIn  { from{transform:translateX(100%)} to{transform:translateX(0)} }
        @keyframes spinIn    { from{opacity:0;transform:scale(0.8) rotate(-8deg)} to{opacity:1;transform:scale(1) rotate(0)} }
        .cat-scroll::-webkit-scrollbar { display:none }
        .cat-scroll { -ms-overflow-style:none; scrollbar-width:none }
        select option { background:#fff; color:#111; }
      `}</style>

      {/* ══ TOP ANNOUNCEMENT BAR ══════════════════════════════════ */}
      <div style={{ background:"#111827", color:"#fff", textAlign:"center", padding:"9px 1rem", fontSize:"12px", fontWeight:600, letterSpacing:"0.04em" }}>
        FREE DELIVERY ON ORDERS OVER &#8377;999 &nbsp;·&nbsp; USE CODE <span style={{ color:"#fbbf24" }}>SAVE10</span> FOR 10% OFF
      </div>

      {/* ══ NAVBAR ════════════════════════════════════════════════ */}
      <nav style={{
        position:"sticky", top:0, zIndex:100,
        background:"rgba(255,255,255,0.95)",
        backdropFilter:"blur(12px)", WebkitBackdropFilter:"blur(12px)",
        borderBottom:"1px solid #e5e7eb",
        height: isMobile ? "58px" : "66px",
        display:"flex", alignItems:"center",
        padding: isMobile ? "0 1rem" : "0 2rem",
        gap:"12px",
        boxShadow:"0 1px 12px rgba(0,0,0,0.05)",
      }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:"9px", flexShrink:0, textDecoration:"none", cursor:"pointer" }} onClick={() => setActiveTab("home")}>
          <div style={{ width:"34px", height:"34px", background:"#111827", borderRadius:"10px", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
          </div>
          <span style={{ fontSize:"20px", fontWeight:800, letterSpacing:"-0.05em", color:"#111827" }}>shopkart</span>
        </div>

        {/* Search — desktop */}
        {!isMobile && (
          <div style={{ flex:1, maxWidth:"480px", margin:"0 auto", position:"relative", display:"flex" }}>
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSearch()}
              placeholder="Search for products, brands and more..."
              style={{ flex:1, background:"#f3f4f6", border:"1.5px solid transparent", borderRadius:"10px 0 0 10px", padding:"9px 14px 9px 38px", fontSize:"13px", color:"#111827", transition:"border-color 0.2s" }}
              onFocus={e => e.target.style.borderColor = "#d1d5db"}
              onBlur={e  => e.target.style.borderColor = "transparent"}
            />
            <svg style={{ position:"absolute", left:"12px", top:"50%", transform:"translateY(-50%)", color:"#9ca3af", pointerEvents:"none" }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <button onClick={handleSearch}
              style={{ background:"#111827", border:"none", borderRadius:"0 10px 10px 0", padding:"0 18px", color:"#fff", fontSize:"13px", fontWeight:700, cursor:"pointer", letterSpacing:"0.03em" }}>
              SEARCH
            </button>
          </div>
        )}

        <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:"8px" }}>
          {/* Mobile search */}
          {isMobile && (
            <button onClick={() => setMobileMenu(m => !m)}
              style={{ background:"#f3f4f6", border:"none", borderRadius:"9px", width:"38px", height:"38px", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"#374151" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            </button>
          )}

          {/* User */}
          {!isMobile && (
            <div style={{ display:"flex", alignItems:"center", gap:"6px", background:"#f3f4f6", border:"1.5px solid #e5e7eb", borderRadius:"10px", padding:"5px 10px" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              <input value={userInput} onChange={e => setUserInput(e.target.value)} onKeyDown={e => e.key === "Enter" && applyUser()}
                style={{ background:"none", border:"none", color:"#374151", fontSize:"12px", width:"65px", fontWeight:600 }} />
              <button onClick={applyUser} style={{ background:"#111827", border:"none", borderRadius:"6px", padding:"3px 9px", color:"#fff", fontSize:"11px", cursor:"pointer", fontWeight:700 }}>Go</button>
            </div>
          )}

          {/* Logout */}
          <button onClick={handleLogout}
            style={{ background:"#f3f4f6", border:"1.5px solid #e5e7eb", borderRadius:"10px", padding: isMobile ? "8px" : "8px 14px", fontSize:"12px", cursor:"pointer", color:"#374151", fontWeight:700, letterSpacing:"0.03em", display:"flex", alignItems:"center", gap:"6px", flexShrink:0 }}>
            {isMobile
              ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              : "Logout"}
          </button>

          {/* Orders */}
          <button onClick={() => setActiveTab("orders")}
            style={{
              background: activeTab === "orders" ? "#111827" : "#f3f4f6",
              border: `1.5px solid ${activeTab === "orders" ? "#111827" : "#e5e7eb"}`,
              borderRadius:"10px", padding: isMobile ? "8px 12px" : "8px 18px",
              fontSize:"13px", cursor:"pointer",
              color: activeTab === "orders" ? "#fff" : "#374151",
              fontWeight:700, letterSpacing:"0.03em",
              display:"flex", alignItems:"center", gap:"8px", flexShrink:0,
              transition:"all 0.2s ease"
            }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/></svg>
            {!isMobile && "Orders"}
          </button>

          {/* Cart */}
          <button onClick={() => setSidebarOpen(true)}
            style={{
              background: totalItems > 0 ? "#111827" : "#f3f4f6",
              border: `1.5px solid ${totalItems > 0 ? "#111827" : "#e5e7eb"}`,
              borderRadius:"10px", padding: isMobile ? "8px 12px" : "8px 18px",
              fontSize:"13px", cursor:"pointer",
              color: totalItems > 0 ? "#fff" : "#374151",
              fontWeight:700, letterSpacing:"0.03em",
              display:"flex", alignItems:"center", gap:"8px", flexShrink:0,
              transition:"all 0.2s ease", position:"relative",
            }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 2h9.72a2 2 0 002-1.61L23 6H6"/></svg>
            {!isMobile && "Cart"}
            {totalItems > 0 && (
              <span style={{ background:"#22c55e", color:"#fff", borderRadius:"99px", fontSize:"11px", fontWeight:800, padding:"1px 7px", lineHeight:"18px" }}>{totalItems}</span>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile search bar */}
      {isMobile && mobileMenu && (
        <div style={{ background:"#fff", borderBottom:"1px solid #e5e7eb", padding:"12px 1rem", display:"flex", gap:"8px" }}>
          <input value={searchInput} onChange={e => setSearchInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (handleSearch(), setMobileMenu(false))} placeholder="Search products..."
            autoFocus style={{ flex:1, background:"#f3f4f6", border:"none", borderRadius:"10px", padding:"9px 14px", fontSize:"13px", color:"#111827" }} />
          <button onClick={() => { handleSearch(); setMobileMenu(false); }}
            style={{ background:"#111827", border:"none", borderRadius:"10px", padding:"0 16px", color:"#fff", fontSize:"13px", fontWeight:700, cursor:"pointer" }}>
            Go
          </button>
        </div>
      )}

      {/* ══ HERO BANNER ═══════════════════════════════════════════ */}
      {activeTab === "home" ? (
        <>
          <div style={{
            background:"linear-gradient(135deg, #f0fdf4 0%, #dcfce7 40%, #f0f9ff 100%)",
        borderBottom:"1px solid #e5e7eb",
        padding: isMobile ? "2rem 1rem" : "3rem 2rem",
        width:"100%",
      }}>
        <div style={{ maxWidth:"1600px", margin:"0 auto", display:"flex", alignItems:"center", justifyContent:"space-between", gap:"2rem", flexWrap:"wrap" }}>
          <div>
            <p style={{ fontSize:"11px", color:"#16a34a", fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", marginBottom:"10px" }}>
              New arrivals just dropped
            </p>
            <h1 style={{ fontSize: isMobile ? "28px" : isTablet ? "38px" : "52px", fontWeight:800, letterSpacing:"-0.04em", color:"#111827", lineHeight:1.1 }}>
              Shop smarter,<br />
              <span style={{ color:"#16a34a" }}>live better.</span>
            </h1>
            <p style={{ fontSize:"14px", color:"#6b7280", marginTop:"12px", maxWidth:"420px", lineHeight:1.6 }}>
              {productsLoading ? "Loading products..." : `${products.length} products across ${categories.length - 1} categories — all in one place.`}
            </p>
          </div>
          {!isMobile && (
            <div style={{ display:"flex", gap:"16px" }}>
              {[
                { icon:"🚚", label:"Free Delivery", sub:"On orders over ₹999" },
                { icon:"↩", label:"Easy Returns",  sub:"30-day return policy" },
                { icon:"🔒", label:"Secure Payment", sub:"100% safe checkout" },
              ].map(b => (
                <div key={b.label} style={{ background:"#fff", border:"1.5px solid #e5e7eb", borderRadius:"14px", padding:"16px 20px", minWidth:"140px", boxShadow:"0 2px 8px rgba(0,0,0,0.04)" }}>
                  <div style={{ fontSize:"22px", marginBottom:"6px" }}>{b.icon}</div>
                  <p style={{ fontSize:"13px", fontWeight:700, color:"#111827" }}>{b.label}</p>
                  <p style={{ fontSize:"11px", color:"#9ca3af", marginTop:"2px" }}>{b.sub}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ══ FILTER + SORT BAR ════════════════════════════════════ */}
      <div style={{ background:"#fff", borderBottom:"1px solid #e5e7eb", position:"sticky", top: isMobile ? "58px" : "66px", zIndex:90, boxShadow:"0 1px 4px rgba(0,0,0,0.04)" }}>
        <div style={{ maxWidth:"1600px", margin:"0 auto", padding: isMobile ? "0 1rem" : "0 2rem", display:"flex", alignItems:"center", justifyContent:"space-between", gap:"12px" }}>
          {/* Category pills */}
          <div className="cat-scroll" style={{ display:"flex", gap:"4px", overflowX:"auto", padding:"10px 0", flex:1 }}>
            {categories.map(cat => (
              <button key={cat} onClick={() => handleFilterChange(cat)}
                style={{
                  border: filter === cat ? "1.5px solid #111827" : "1.5px solid #e5e7eb",
                  borderRadius:"99px", padding: isMobile ? "5px 12px" : "6px 16px",
                  fontSize: isMobile ? "11px" : "12px",
                  fontWeight:700, letterSpacing:"0.04em", cursor:"pointer",
                  whiteSpace:"nowrap", flexShrink:0,
                  background: filter === cat ? "#111827" : "#fff",
                  color:      filter === cat ? "#fff" : "#6b7280",
                  transition:"all 0.15s ease",
                }}>
                {cat === "all" ? "All Products" : cat}
              </button>
            ))}
          </div>

          {/* Sort */}
          {!isMobile && (
            <div style={{ display:"flex", alignItems:"center", gap:"8px", flexShrink:0 }}>
              <span style={{ fontSize:"12px", color:"#9ca3af", fontWeight:600, whiteSpace:"nowrap" }}>Sort by:</span>
              <div style={{ position:"relative" }}>
                <select value={sortBy} onChange={e => handleSortChange(e.target.value)}
                  style={{ background:"#f3f4f6", border:"1.5px solid #e5e7eb", borderRadius:"9px", padding:"7px 32px 7px 12px", fontSize:"12px", color:"#374151", fontWeight:600, cursor:"pointer" }}>
                  <option value="default">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Name A–Z</option>
                  <option value="stock">In Stock First</option>
                </select>
                <svg style={{ position:"absolute", right:"10px", top:"50%", transform:"translateY(-50%)", pointerEvents:"none" }} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ══ MAIN CONTENT ═════════════════════════════════════════ */}
      <div style={{ maxWidth:"1600px", margin:"0 auto", padding: isMobile ? "1.25rem 1rem 0" : "2rem 2rem 0", width:"100%" }}>

        {/* Results info */}
        {!productsLoading && (
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1.25rem", flexWrap:"wrap", gap:"8px" }}>
            <p style={{ fontSize:"13px", color:"#6b7280", fontWeight:500 }}>
              Showing <span style={{ color:"#111827", fontWeight:700 }}>{Math.min((page-1)*PAGE_SIZE+1, totalFiltered)}–{Math.min(page*PAGE_SIZE, totalFiltered)}</span> of <span style={{ color:"#111827", fontWeight:700 }}>{totalFiltered}</span> products
              {filter !== "all" && <> in <span style={{ color:"#16a34a", fontWeight:700 }}>{filter}</span></>}
              {search && <> for "<span style={{ color:"#16a34a", fontWeight:700 }}>{search}</span>"</>}
            </p>
            {search && (
              <button onClick={() => { setSearch(""); setSearchInput(""); setPage(1); }}
                style={{ fontSize:"12px", color:"#dc2626", background:"#fff0f0", border:"1px solid #fca5a5", borderRadius:"8px", padding:"4px 12px", cursor:"pointer", fontWeight:700 }}>
                Clear search ✕
              </button>
            )}
          </div>
        )}

        {/* Grid */}
        {productsLoading ? (
          <div style={{ display:"grid", gridTemplateColumns:gridCols, gap: isMobile ? "10px" : "16px" }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ background:"#fff", border:"1.5px solid #f0f0f0", borderRadius:"16px", overflow:"hidden" }}>
                <Skeleton w="100%" h="200px" r="0" />
                <div style={{ padding:"14px 16px", display:"flex", flexDirection:"column", gap:"9px" }}>
                  <Skeleton h="11px" w="40%" />
                  <Skeleton h="14px" w="85%" />
                  <Skeleton h="11px" w="60%" />
                  <div style={{ display:"flex", justifyContent:"space-between", marginTop:"4px" }}>
                    <Skeleton h="18px" w="35%" />
                    <Skeleton h="34px" w="90px" r="10px" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : paginated.length === 0 ? (
          <div style={{ textAlign:"center", padding:"6rem 0", color:"#d1d5db" }}>
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ margin:"0 auto 16px" }}><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <p style={{ fontSize:"18px", fontWeight:700, color:"#9ca3af" }}>No products found</p>
            <p style={{ fontSize:"13px", color:"#d1d5db", marginTop:"8px" }}>Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <div style={{ display:"grid", gridTemplateColumns:gridCols, gap: isMobile ? "10px" : "16px" }}>
            {paginated.map((p, i) => (
              <div key={p.product_id} style={{ animation:`fadeUp 0.35s ease ${Math.min(i*0.04,0.4)}s both` }}>
                <ProductCard product={p} cartQty={cartMap[String(p.product_id)] || 0} onAdd={handleAdd} />
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        <Pagination page={page} total={totalFiltered} pageSize={PAGE_SIZE} onChange={p => { setPage(p); window.scrollTo({ top: 0, behavior:"smooth" }); }} />
      </div>
        </>
      ) : (
        <OrdersPage userId={userId} showToast={showToast} />
      )}

      {/* ══ FOOTER ════════════════════════════════════════════════ */}
      <footer style={{ background:"#111827", color:"#9ca3af", padding: isMobile ? "2rem 1rem" : "3rem 2rem", marginTop:"1rem" }}>
        <div style={{ maxWidth:"1600px", margin:"0 auto", display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:"16px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"9px" }}>
            <div style={{ width:"30px", height:"30px", background:"#fff", borderRadius:"8px", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="2.2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
            </div>
            <span style={{ fontSize:"16px", fontWeight:800, color:"#fff", letterSpacing:"-0.04em" }}>shopkart</span>
          </div>
          <p style={{ fontSize:"12px" }}>&copy; 2025 shopkart. All rights reserved.</p>
          <p style={{ fontSize:"12px" }}>User: <span style={{ color:"#fff", fontWeight:600 }}>{userId}</span></p>
        </div>
      </footer>

      {/* ══ CART DRAWER ══════════════════════════════════════════ */}
      {sidebarOpen && (
        <>
          <div onClick={() => setSidebarOpen(false)} style={{ position:"fixed", inset:0, background:"rgba(17,24,39,0.5)", backdropFilter:"blur(4px)", WebkitBackdropFilter:"blur(4px)", zIndex:200, animation:"overlayIn 0.2s ease" }} />

          <div style={{
            position:"fixed", top:0, right:0, height:"100%",
            width: isMobile ? "100vw" : isTablet ? "390px" : "440px",
            background:"#fff", borderLeft:"1px solid #e5e7eb",
            zIndex:201, display:"flex", flexDirection:"column",
            animation:"drawerIn 0.3s cubic-bezier(0.34,1.1,0.64,1)",
            boxShadow:"-8px 0 40px rgba(0,0,0,0.1)",
          }}>
            {/* Header */}
            <div style={{ padding:"20px 24px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between", background:"#fff", flexShrink:0 }}>
              <div>
                <h2 style={{ fontSize:"20px", fontWeight:800, letterSpacing:"-0.03em", color:"#111827" }}>Your Cart</h2>
                <p style={{ fontSize:"12px", color:"#9ca3af", marginTop:"2px" }}>{userId} &middot; {totalItems} item{totalItems !== 1 ? "s" : ""}</p>
              </div>
              <div style={{ display:"flex", gap:"8px", alignItems:"center" }}>
                {totalItems > 0 && (
                  <button onClick={handleClearCart}
                    style={{ background:"#fff0f0", border:"1px solid #fca5a5", borderRadius:"8px", padding:"7px 12px", fontSize:"11px", color:"#dc2626", cursor:"pointer", fontWeight:700, letterSpacing:"0.04em" }}>
                    CLEAR ALL
                  </button>
                )}
                <button onClick={() => setSidebarOpen(false)}
                  style={{ background:"#f3f4f6", border:"none", borderRadius:"8px", width:"34px", height:"34px", cursor:"pointer", color:"#6b7280", fontSize:"18px", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700 }}>
                  &times;
                </button>
              </div>
            </div>

            {/* Body */}
            <div style={{ flex:1, overflowY:"auto", padding:"0 24px", WebkitOverflowScrolling:"touch" }}>
              {checkoutDone ? (
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"100%", gap:"16px", padding:"3rem 1rem", animation:"spinIn 0.4s ease" }}>
                  <div style={{ width:"72px", height:"72px", borderRadius:"50%", background:"#f0fdf4", border:"2px solid #86efac", display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <p style={{ fontSize:"22px", fontWeight:800, color:"#111827", letterSpacing:"-0.03em" }}>Order Placed!</p>
                  <p style={{ fontSize:"13px", color:"#9ca3af", textAlign:"center", lineHeight:1.6 }}>Your cart has been synced to the database and cleared successfully.</p>
                  <button onClick={() => { setCheckoutDone(false); loadCart(); setSidebarOpen(false); }}
                    style={{ border:"1.5px solid #e5e7eb", borderRadius:"12px", padding:"11px 28px", fontSize:"13px", cursor:"pointer", background:"#fff", color:"#111827", fontWeight:700, letterSpacing:"0.03em", marginTop:"8px" }}>
                    Continue Shopping
                  </button>
                </div>
              ) : cartLoading ? (
                <div style={{ padding:"24px 0", display:"flex", flexDirection:"column", gap:"16px" }}>
                  {[1,2,3].map(i => (
                    <div key={i} style={{ display:"flex", gap:"12px" }}>
                      <Skeleton w="56px" h="56px" r="10px" />
                      <div style={{ flex:1, display:"flex", flexDirection:"column", gap:"8px" }}>
                        <Skeleton w="70%" h="14px" /><Skeleton w="50%" h="12px" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : !cartData?.items?.length ? (
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", height:"300px", gap:"14px", color:"#d1d5db" }}>
                  <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 2h9.72a2 2 0 002-1.61L23 6H6"/></svg>
                  <p style={{ fontSize:"15px", color:"#9ca3af", fontWeight:700 }}>Your cart is empty</p>
                  <p style={{ fontSize:"12px", color:"#d1d5db" }}>Add some products to get started</p>
                  <button onClick={() => setSidebarOpen(false)} style={{ background:"#111827", border:"none", borderRadius:"10px", padding:"10px 22px", color:"#fff", fontSize:"13px", fontWeight:700, cursor:"pointer", marginTop:"4px" }}>
                    Browse Products
                  </button>
                </div>
              ) : (
                <div style={{ paddingTop:"6px" }}>
                  {cartData.items.map(item => (
                    <CartRow key={item.product_id} item={item} products={products} onUpdate={handleUpdate} onRemove={handleRemove} />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {!checkoutDone && cartData?.items?.length > 0 && (
              <div style={{ padding:"20px 24px", borderTop:"1px solid #f3f4f6", background:"#fff", flexShrink:0 }}>
                {/* Summary rows */}
                <div style={{ display:"flex", flexDirection:"column", gap:"8px", marginBottom:"16px" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:"12px", color:"#9ca3af" }}>
                    <span>Subtotal ({totalItems} items)</span>
                    <span style={{ color:"#374151", fontWeight:600 }}>&#8377;{grandTotal.toLocaleString("en-IN", { minimumFractionDigits:2 })}</span>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:"12px", color:"#9ca3af" }}>
                    <span>Delivery</span>
                    <span style={{ color:"#16a34a", fontWeight:600 }}>{grandTotal >= 999 ? "FREE" : "₹49"}</span>
                  </div>
                  <div style={{ height:"1px", background:"#f3f4f6", margin:"4px 0" }} />
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:"16px", fontWeight:800, color:"#111827" }}>
                    <span>Total</span>
                    <span>&#8377;{(grandTotal + (grandTotal >= 999 ? 0 : 49)).toLocaleString("en-IN", { minimumFractionDigits:2 })}</span>
                  </div>
                </div>
                <button onClick={handleCheckout} disabled={checkoutLoading}
                  style={{
                    width:"100%", padding:"15px", borderRadius:"12px", border:"none",
                    background: checkoutLoading ? "#d1fae5" : "#111827",
                    color: checkoutLoading ? "#16a34a" : "#fff",
                    fontSize:"15px", fontWeight:800, cursor: checkoutLoading ? "wait" : "pointer",
                    letterSpacing:"0.04em", transition:"all 0.2s ease",
                    transform: checkoutLoading ? "scale(0.98)" : "scale(1)",
                  }}>
                  {checkoutLoading ? "Processing..." : `Checkout · ₹${(grandTotal + (grandTotal >= 999 ? 0 : 49)).toLocaleString("en-IN")}`}
                </button>
                <p style={{ fontSize:"11px", color:"#d1d5db", textAlign:"center", marginTop:"10px" }}>
                  Cart synced to database on checkout
                </p>
              </div>
            )}
          </div>
        </>
      )}

      <Toast toasts={toasts} />
    </div>
  );
}
