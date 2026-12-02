'use client';
import { useState, useEffect } from 'react';
const api = (u, m = 'GET', b) => fetch('/api/' + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b && JSON.stringify(b) }).then(r => r.json());
export default function Home() {
  const [user, setUser] = useState(null), [tab, setTab] = useState('shop'), [products, setP] = useState([]);
  const [cart, setC] = useState([]), [orders, setO] = useState([]), [f, setF] = useState({}), [msg, setMsg] = useState('');
  const load = async () => {
    setP(await api('products'));
    const m = await api('auth/me'); setUser(m.id ? m : null);
    if (m.id) { setC(await api('cart')); setO(await api('orders')); } else { setC([]); setO([]); }
  };
  useEffect(() => { load(); }, []);
  const run = async fn => { const r = await fn(); setMsg(r?.error || ''); await load(); return r; };
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const auth = (kind) => async e => { e.preventDefault(); const r = await run(() => api('auth/' + kind, 'POST', f)); if (!r.error) { setTab('shop'); setF({}); } };
  const checkout = async e => { e.preventDefault(); const r = await run(() => api('checkout', 'POST', { address: f.address })); if (!r.error) { setMsg(`Order #${r.orderId} placed. Total Rs ${r.total}.`); setTab('orders'); } };
  return (<>
    <header><h1>Sindh Bazaar</h1>
      <nav>
        <button className="ghost" onClick={() => setTab('shop')}>Shop</button>
        {user && <><button className="ghost" onClick={() => setTab('cart')}>Cart ({cart.length})</button>
          <button className="ghost" onClick={() => setTab('orders')}>Orders</button></>}
        {user?.role === 'admin' && <button className="ghost" onClick={() => setTab('admin')}>Manage products</button>}
        {user ? <button onClick={async () => { await api('auth/logout', 'POST'); setTab('shop'); load(); }}>Log out ({user.name})</button>
          : <><button className="ghost" onClick={() => setTab('login')}>Log in</button><button onClick={() => setTab('register')}>Sign up</button></>}
      </nav></header>
    <main>
      {msg && <div className="msg" role="alert">{msg}</div>}
      {tab === 'shop' && <div className="grid">{products.map(p => <div className="card" key={p.id}>
        <div className="e">{p.emoji}</div><b>{p.name}</b><small>{p.description}</small>
        <span className="price">Rs {p.price}</span><small>{p.stock > 0 ? `${p.stock} in stock` : 'Sold out'}</small>
        <button disabled={p.stock < 1} onClick={() => run(async () => { const r = await api('cart', 'POST', { product_id: p.id }); if (r.error) setTab('login'); return r; })}>Add to cart</button></div>)}</div>}
      {(tab === 'login' || tab === 'register') && <form onSubmit={auth(tab)}>
        <h2>{tab === 'login' ? 'Log in' : 'Create your account'}</h2>
        {tab === 'register' && <input placeholder="Full name" value={f.name || ''} onChange={set('name')} />}
        <input type="email" placeholder="Email" value={f.email || ''} onChange={set('email')} />
        <input type="password" placeholder="Password (6+ characters)" value={f.password || ''} onChange={set('password')} />
        <button>{tab === 'login' ? 'Log in' : 'Sign up'}</button></form>}
      {tab === 'cart' && <><h2>Your cart</h2>{!cart.length && <p>Your cart is empty. Pick something from the shop.</p>}
        {cart.map(i => <div className="row" key={i.id}><span>{i.emoji} {i.name}</span>
          <span><input style={{ width: 70 }} type="number" min="1" max={i.stock} value={i.qty} onChange={e => run(() => api('cart', 'PUT', { product_id: i.id, qty: +e.target.value }))} /></span>
          <span>Rs {i.price * i.qty}</span><button className="ghost" onClick={() => run(() => api('cart?product_id=' + i.id, 'DELETE'))}>Remove</button></div>)}
        {cart.length > 0 && <form onSubmit={checkout}><h3>Total: Rs {total}</h3>
          <input placeholder="Delivery address" value={f.address || ''} onChange={set('address')} /><button>Place order</button></form>}</>}
      {tab === 'orders' && <><h2>{user?.role === 'admin' ? 'All orders' : 'Your orders'}</h2>{!orders.length && <p>No orders yet.</p>}
        {orders.map(o => <div className="card" key={o.id} style={{ marginBottom: 12 }}><b>Order #{o.id} · {o.status} · Rs {o.total}</b>
          <small>{new Date(o.created_at).toLocaleString()} · {o.address}</small>
          {o.items?.map((i, k) => <span key={k}>{i.qty} × {i.name}</span>)}</div>)}</>}
      {tab === 'admin' && <><h2>Manage products</h2>
        <form onSubmit={async e => { e.preventDefault(); await run(() => api('products', 'POST', { name: f.pn, description: f.pd, price: +f.pp, stock: +f.ps, emoji: f.pe })); setF({}); }}>
          <input placeholder="Name" value={f.pn || ''} onChange={set('pn')} /><input placeholder="Description" value={f.pd || ''} onChange={set('pd')} />
          <input type="number" placeholder="Price" value={f.pp || ''} onChange={set('pp')} /><input type="number" placeholder="Stock" value={f.ps || ''} onChange={set('ps')} />
          <input placeholder="Emoji" value={f.pe || ''} onChange={set('pe')} /><button>Add product</button></form>
        {products.map(p => <div className="row" key={p.id}><span>{p.emoji} {p.name} (stock {p.stock})</span>
          <span><button className="ghost" onClick={() => run(() => api('products/' + p.id, 'PUT', { stock: p.stock + 10 }))}>+10 stock</button>{' '}
            <button onClick={() => run(() => api('products/' + p.id, 'DELETE'))}>Delete</button></span></div>)}</>}
    </main></>);
}
