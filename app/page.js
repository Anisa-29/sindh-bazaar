'use client';
import { useState, useEffect, useRef } from 'react';
const PHONE = '03343236517', CITY = 'Sukkur'; // change to your real details
const EM = { 'Fruit & nuts': '🌴', Pantry: '🌶️', Textiles: '🧣', 'Home & craft': '🏺', Biryani: '🍛', Curries: '🥘', BBQ: '🍢', Seafood: '🐟', Breads: '🫓', Desserts: '🍨', Drinks: '🥭' };
const catOf = n => /date|mango|pistachio/i.test(n) ? 'Fruit & nuts' : /masala/i.test(n) ? 'Pantry' : /shawl|topi|rilli/i.test(n) ? 'Textiles' : 'Home & craft';
const slug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const api = (u, m = 'GET', b) => fetch('/api/' + u, { method: m, headers: { 'Content-Type': 'application/json' }, body: b && JSON.stringify(b) }).then(r => r.json());
export default function Home() {
  const [user, setUser] = useState(null), [view, setView] = useState('menu'), [products, setP] = useState([]), [cart, setC] = useState([]), [orders, setO] = useState([]);
  const [f, setF] = useState({}), [msg, setMsg] = useState(''), [cat, setCat] = useState('All'), [term, setTerm] = useState('');
  const [drawer, setDrawer] = useState(false), [modal, setModal] = useState(null), [pop, setPop] = useState(false), rail = useRef();
  const load = async () => {
    setP((await api('products')).map(p => ({ ...p, category: p.category || catOf(p.name), image: p.image || '/dishes/' + slug(p.name) + '.jpg' })));
    const m = await api('auth/me'); setUser(m.id ? m : null);
    if (m.id) { setC(await api('cart')); setO(await api('orders')); } else { setC([]); setO([]); }
  };
  useEffect(() => { load(); }, []);
  const run = async fn => { const r = await fn(); setMsg(r?.error || ''); await load(); return r; };
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0), count = cart.reduce((s, i) => s + i.qty, 0);
  const cats = ['All', ...new Set(products.map(p => p.category))];
  const shown = products.filter(p => (cat === 'All' || p.category === cat) && p.name.toLowerCase().includes(term.toLowerCase()));
  const add = async p => { const r = await api('cart', 'POST', { product_id: p.id }); if (r.error) { setMsg('Log in to start your order.'); setModal('login'); } else { setMsg(''); await load(); setDrawer(true); } };
  const auth = async e => { e.preventDefault(); const r = await run(() => api('auth/' + modal, 'POST', f)); if (!r.error) { setModal(null); setF({}); } };
  const checkout = async e => { e.preventDefault(); const r = await run(() => api('checkout', 'POST', { address: f.address })); if (!r.error) { setMsg(`Order #${r.orderId} placed. Total Rs. ${r.total}.`); setDrawer(false); setView('orders'); } };
  const mv = e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--x', (e.clientX - r.left) / r.width - .5); e.currentTarget.style.setProperty('--y', (e.clientY - r.top) / r.height - .5); };
  const lv = e => { e.currentTarget.style.setProperty('--x', 0); e.currentTarget.style.setProperty('--y', 0); };
  const go = v => { setView(v); setPop(false); };
  return (<div className="wrap">
    <header className="bar">
      <div className="l"><div><small>Deliver to</small>{CITY}</div><div><small>Call us</small>{PHONE}</div></div>
      <div className="mark">Sindhri<small>Sindhi kitchen</small></div>
      <div className="r">
        <button className="ib alt" onClick={() => user ? setDrawer(true) : setModal('login')} aria-label="Open cart">Cart <b>{count}</b></button>
        <button className="ib" onClick={() => setPop(!pop)} aria-label="Menu">☰</button>
        {pop && <div className="pop"><button onClick={() => go('menu')}>Shop</button>
          {user && <button onClick={() => go('orders')}>{user.role === 'admin' ? 'All orders' : 'My orders'}</button>}
          {user?.role === 'admin' && <button onClick={() => go('admin')}>Manage products</button>}
          {user ? <button onClick={async () => { await api('auth/logout', 'POST'); setPop(false); setView('menu'); load(); }}>Log out ({user.name})</button>
            : <><button onClick={() => { setModal('login'); setPop(false); }}>Log in</button><button onClick={() => { setModal('register'); setPop(false); }}>Create account</button></>}</div>}
      </div>
    </header>
    {msg && <div className="msg" role="alert">{msg}</div>}
    {view === 'menu' && <>
      <section className="hero"><h1>Taste and craft, straight from Sindh</h1>
        <p>Sindhri mangoes, Khairpur dates, hand-printed ajrak and more, gathered in {CITY} and sent to your door.</p>
        <a className="cta" href="#menu">Browse the collection</a>
        <svg className="medal" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.2"><path d="M100 8 192 100 100 192 8 100Z" /><path d="M100 30 170 100 100 170 30 100Z" /><path d="M100 52 148 100 100 148 52 100Z" /><circle cx="100" cy="100" r="96" /><circle cx="100" cy="100" r="64" /></g><g fill="#a3282b"><circle cx="100" cy="100" r="15" /><circle cx="100" cy="8" r="5" /><circle cx="192" cy="100" r="5" /><circle cx="100" cy="192" r="5" /><circle cx="8" cy="100" r="5" /></g><g fill="#fff" fillOpacity=".8"><circle cx="100" cy="52" r="3" /><circle cx="148" cy="100" r="3" /><circle cx="100" cy="148" r="3" /><circle cx="52" cy="100" r="3" /></g></svg></section>
      <div className="band" aria-hidden="true" />
      <div className="cats">
        <button className="arrow" aria-label="Scroll left" onClick={() => rail.current.scrollBy({ left: -320, behavior: 'smooth' })}>‹</button>
        <div className="rail" ref={rail}>{cats.map(c => <button key={c} className={'cat' + (cat === c ? ' on' : '')} onClick={() => setCat(c)}><span>{c === 'All' ? '✨' : EM[c] || '🍽️'}</span>{c}</button>)}</div>
        <button className="arrow" aria-label="Scroll right" onClick={() => rail.current.scrollBy({ left: 320, behavior: 'smooth' })}>›</button>
      </div>
      <form className="search" onSubmit={e => e.preventDefault()}><input placeholder="Search the collection" value={term} onChange={e => setTerm(e.target.value)} aria-label="Search products" /><button>Search</button></form>
      <section className="sec" id="menu"><h2>{cat === 'All' ? 'The collection' : cat}</h2><p>{shown.length} items</p>
        {!shown.length && <p>Nothing matches that search. Try another word or category.</p>}
        <div className="grid">{shown.map(p => <article className="dish" key={p.id} onMouseMove={mv} onMouseLeave={lv}>
          <div className="media"><div className="pic"><div className="ph">{p.emoji}</div>{p.image && <img src={p.image} alt={p.name} onError={e => e.currentTarget.style.display = 'none'} />}</div><span className="chip">{p.category}</span></div>
          <h3>{p.name}</h3><p>{p.description}</p>
          <div className="foot"><b>Rs. {p.price}</b><button className="plus" disabled={p.stock < 1} aria-label={p.stock < 1 ? `${p.name} is sold out` : `Add ${p.name} to cart`} onClick={() => add(p)}>+</button></div></article>)}</div></section></>}
    {view === 'orders' && <section className="sec" style={{ marginTop: 30 }}><h2>{user?.role === 'admin' ? 'All orders' : 'Your orders'}</h2>
      {!orders.length && <p>No orders yet. Pick something from the shop.</p>}
      {orders.map(o => <div className="panel" key={o.id}><b>Order #{o.id} · {o.status} · Rs. {o.total}</b>
        <small>{new Date(o.created_at).toLocaleString()} · {o.address}</small>{o.items?.map((i, k) => <span key={k}>{i.qty} × {i.name}</span>)}</div>)}</section>}
    {view === 'admin' && <section className="sec" style={{ marginTop: 30 }}><h2>Manage products</h2>
      <form className="panel" onSubmit={async e => { e.preventDefault(); await run(() => api('products', 'POST', { name: f.pn, description: f.pd, price: +f.pp, stock: +f.ps, emoji: f.pe })); setF({}); }}>
        {[['pn', 'Product name'], ['pd', 'Description'], ['pp', 'Price', 'number'], ['ps', 'Stock', 'number'], ['pe', 'Emoji']].map(([k, ph, t]) =>
          <input className="f" key={k} type={t || 'text'} placeholder={ph} value={f[k] || ''} onChange={set(k)} />)}<button className="solid">Add product</button></form>
      {products.map(p => <div className="row" key={p.id}><span>{p.emoji} {p.name} · stock {p.stock}</span><span>
        <button className="ghost" onClick={() => run(() => api('products/' + p.id, 'PUT', { stock: p.stock + 10 }))}>+10 stock</button>{' '}
        <button className="ghost" onClick={() => run(() => api('products/' + p.id, 'DELETE'))}>Delete</button></span></div>)}</section>}
    {drawer && <><div className="veil" onClick={() => setDrawer(false)} /><aside className="drawer" aria-label="Your cart">
      <div className="row"><h2>Your cart</h2><button className="ghost" onClick={() => setDrawer(false)}>Close</button></div>
      {!cart.length && <p>Your cart is empty. Add something from the collection.</p>}
      {cart.map(i => <div className="row" key={i.id}><span>{i.emoji} {i.name}<br /><small>Rs. {i.price * i.qty}</small></span>
        <span><input className="f" style={{ width: 70, display: 'inline-block' }} type="number" min="1" max={i.stock} value={i.qty} onChange={e => run(() => api('cart', 'PUT', { product_id: i.id, qty: +e.target.value }))} aria-label={`Quantity of ${i.name}`} />
          <button className="ghost" onClick={() => run(() => api('cart?product_id=' + i.id, 'DELETE'))}>Remove</button></span></div>)}
      {cart.length > 0 && <form onSubmit={checkout}><h3 style={{ fontSize: '1.8rem' }}>Total: Rs. {total}</h3>
        <input className="f" placeholder="Delivery address" value={f.address || ''} onChange={set('address')} /><button className="solid">Place order</button></form>}</aside></>}
    {modal && <><div className="veil" onClick={() => setModal(null)} /><form className="modal" onSubmit={auth}>
      <h2 style={{ fontSize: '2.2rem' }}>{modal === 'login' ? 'Welcome back' : 'Create your account'}</h2>
      {modal === 'register' && <input className="f" placeholder="Full name" value={f.name || ''} onChange={set('name')} />}
      <input className="f" type="email" placeholder="Email" value={f.email || ''} onChange={set('email')} />
      <input className="f" type="password" placeholder="Password (6+ characters)" value={f.password || ''} onChange={set('password')} />
      <button className="solid">{modal === 'login' ? 'Log in' : 'Sign up'}</button>{' '}
      <button type="button" className="ghost" onClick={() => setModal(modal === 'login' ? 'register' : 'login')}>{modal === 'login' ? 'New here? Sign up' : 'Have an account? Log in'}</button></form></>}
  </div>);
}
