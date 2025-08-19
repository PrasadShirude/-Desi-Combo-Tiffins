
import React, { useMemo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ShoppingCart, Trash2, Clock, MapPin, Phone, Calendar, Check } from 'lucide-react'

const WEEKLY_MENU = {
  Monday: {
    title: "Maharashtrian Pithla-Bhakri Thali",
    items: [
      { id: "pithla", name: "Pithla (Zunka)", price: 45 },
      { id: "bhakri", name: "Jowar Bhakri", price: 25 },
      { id: "thecha", name: "Thecha & Salad", price: 15 },
      { id: "rice", name: "Steamed Rice", price: 20 },
      { id: "chaas", name: "Chaas (Add-on)", price: 15, addon: true },
    ],
    comboPrice: 129,
  },
  Tuesday: {
    title: "Rajasthani Dal-Baati-Churma",
    items: [
      { id: "dal", name: "Dal", price: 40 },
      { id: "baati", name: "Baati (2 pcs)", price: 50 },
      { id: "churma", name: "Churma", price: 30 },
      { id: "kachumber", name: "Kachumber", price: 15 },
      { id: "chaas", name: "Chaas (Add-on)", price: 15, addon: true },
    ],
    comboPrice: 149,
  },
  Wednesday: {
    title: "Bengali Comfort Plate",
    items: [
      { id: "aloo_posto", name: "Aloo Posto", price: 50 },
      { id: "cholar_dal", name: "Cholar Dal", price: 40 },
      { id: "rice", name: "Gobindobhog Rice", price: 25 },
      { id: "salad", name: "Salad & Achar", price: 10 },
    ],
    comboPrice: 139,
  },
  Thursday: {
    title: "Gujarati Kadhi-Undhiyu Mini Thali",
    items: [
      { id: "undhiyu", name: "Undhiyu", price: 70 },
      { id: "kadhi", name: "Gujarati Kadhi", price: 35 },
      { id: "rotli", name: "Rotli (3)", price: 25 },
      { id: "rice", name: "Jeera Rice", price: 25 },
    ],
    comboPrice: 149,
  },
  Friday: {
    title: "South Indian Rasam + Poriyal Plate",
    items: [
      { id: "rasam", name: "Rasam", price: 35 },
      { id: "poriyal", name: "Seasonal Poriyal", price: 35 },
      { id: "curd_rice", name: "Curd Rice", price: 35 },
      { id: "appalam", name: "Appalam", price: 10 },
    ],
    comboPrice: 129,
  },
  Saturday: {
    title: "Punjabi Rajma-Chawal + Paratha",
    items: [
      { id: "rajma", name: "Rajma", price: 55 },
      { id: "rice", name: "Basmati Rice", price: 30 },
      { id: "paratha", name: "Paratha (2)", price: 35 },
    ],
    comboPrice: 139,
  },
  Sunday: {
    title: "Chef's Special / Assamese Day",
    items: [
      { id: "fish_curry", name: "Assamese Fish Curry (opt)", price: 99 },
      { id: "rice", name: "Steamed Rice", price: 25 },
      { id: "pitha", name: "Pitha (sweet)", price: 25 },
    ],
    comboPrice: 179,
  },
}

const PHONE_NUMBER = "919359217438"

const weekOrder = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]

const currency = (n) => `₹${n}`

function useLocalStorage(key, initial) {
  const [state, setState] = useState(() => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : initial; } catch { return initial; }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(state)) } catch {} }, [key, state])
  return [state, setState]
}

export default function App() {
  const todayName = useMemo(() => {
    const names = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]
    return names[new Date().getDay()]
  }, [])

  const todayMenu = WEEKLY_MENU[todayName] ?? WEEKLY_MENU.Monday
  const [tab, setTab] = useState("today")
  const [cart, setCart] = useLocalStorage("dct_cart", [])
  const [useCombo, setUseCombo] = useLocalStorage("dct_combo", true)
  const [customer, setCustomer] = useLocalStorage("dct_customer", {
    name: "", phone: "", address: "", landmark: "", deliveryTime: "12:30-1:30 PM", notes: "", vegOnly: true
  })

  const total = React.useMemo(() => {
    if (useCombo) return cart.length > 0 ? todayMenu.comboPrice * cart.length : 0
    return cart.reduce((s, it) => s + it.price, 0)
  }, [cart, useCombo, todayMenu])

  function addItem(item) {
    setCart((c) => [...c, item])
  }
  function removeItem(idx) { setCart(cart.filter((_, i) => i !== idx)) }
  function clearCart() { setCart([]) }

  function buildWhatsAppOrder() {
    const lineItems = (useCombo
      ? cart.map((_, i) => `${i+1}. ${todayMenu.title} — ${currency(todayMenu.comboPrice)}`)
      : cart.map((it, i) => `${i+1}. ${it.name} — ${currency(it.price)}`)
    ).join("\\n")

    const text = `*Desi Combo Tiffins – New Order*\\n\\n`+
      `*Name:* ${customer.name}\\n`+
      `*Phone:* ${customer.phone}\\n`+
      `*Address:* ${customer.address}\\n`+
      (customer.landmark ? `*Landmark:* ${customer.landmark}\\n` : "")+
      `*Preferred Delivery:* ${customer.deliveryTime}\\n`+
      (customer.vegOnly ? `*Veg Only:* Yes\\n` : "")+
      (customer.notes ? `*Notes:* ${customer.notes}\\n` : "")+
      `\\n*Items:*\\n${lineItems}\\n`+
      `\\n*Total:* ${currency(total)}\\n`+
      `\\nPlease confirm the order. Thank you!`

    const url = `https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(text)}`
    window.open(url, "_blank")
  }

  return (
    <div className="min-h-screen text-neutral-900">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 grid place-items-center text-xl">🍱</div>
            <div>
              <h1 className="text-xl font-semibold">Desi Combo Tiffins</h1>
              <p className="text-xs text-neutral-500">Regional rotating thalis • Pune</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setTab('cart')} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 bg-neutral-900 text-white text-sm">
              <ShoppingCart size={16} /> Cart ({cart.length})
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4">
        <div className="flex gap-2 text-sm">
          {['today','week','order','cart'].map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-3 py-2 rounded-xl border ${tab===t? 'bg-neutral-900 text-white' : 'bg-white'}`}>
              {t[0].toUpperCase()+t.slice(1)}
            </button>
          ))}
        </div>

        {tab==='today' && (
          <motion.div initial={{opacity:0, y:8}} animate={{opacity:1, y:0}} className="space-y-4 mt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold flex items-center gap-2"><Calendar size={16}/> {todayName}'s Menu – {todayMenu.title}</h2>
              <div className="flex items-center gap-3 text-sm">
                <span className="flex items-center gap-2"><Clock size={16}/> 1‑hour delivery slots</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={useCombo} onChange={e=>setUseCombo(e.target.checked)}/>
                  <span>Combo pricing ({currency(todayMenu.comboPrice)})</span>
                </label>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {todayMenu.items.map((it) => (
                <div key={it.id} className="rounded-2xl shadow-sm border bg-white p-4 space-y-3">
                  <div className="font-medium">{it.name}</div>
                  <div className="text-sm text-neutral-500">{it.addon ? "Add‑on" : "Included in today's plate"}</div>
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{currency(it.price)}</div>
                    <button
                      onClick={() => addItem(useCombo ? { ...it, name: todayMenu.title, price: todayMenu.comboPrice } : it)}
                      className="px-3 py-1.5 rounded-xl bg-neutral-900 text-white text-sm">
                      Add
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <Callouts/>
          </motion.div>
        )}

        {tab==='week' && (
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            {weekOrder.map((d) => (
              <div key={d} className="rounded-2xl shadow-sm border bg-white p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold">{d} – {WEEKLY_MENU[d].title}</h3>
                    <ul className="mt-2 text-sm list-disc list-inside text-neutral-600">
                      {WEEKLY_MENU[d].items.map((x) => (
                        <li key={x.id}>{x.name}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm text-neutral-500">Combo</div>
                    <div className="font-semibold">{currency(WEEKLY_MENU[d].comboPrice)}</div>
                    <button onClick={() => setTab('today')} className="mt-3 px-3 py-1.5 rounded-xl bg-neutral-900 text-white text-sm">
                      {d===todayName? "Order Today":"Pre‑order soon"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab==='order' && (
          <div className="grid md:grid-cols-2 gap-6 mt-4">
            <div className="rounded-2xl shadow-sm border bg-white p-4 space-y-3">
              <h3 className="font-semibold mb-1">Your Details</h3>
              <LabeledInput label="Full Name" value={customer.name} onChange={e=>setCustomer({...customer, name:e.target.value})} icon={<Check size={16}/>}/>
              <LabeledInput label="Mobile Number" value={customer.phone} onChange={e=>setCustomer({...customer, phone:e.target.value})} icon={<Phone size={16}/>}/>
              <LabeledInput label="Address" value={customer.address} onChange={e=>setCustomer({...customer, address:e.target.value})} icon={<MapPin size={16}/>}/>
              <LabeledInput label="Landmark (optional)" value={customer.landmark} onChange={e=>setCustomer({...customer, landmark:e.target.value})} icon={<MapPin size={16}/>}/>
              <LabeledInput label="Preferred Delivery Slot" value={customer.deliveryTime} onChange={e=>setCustomer({...customer, deliveryTime:e.target.value})} icon={<Clock size={16}/>}/>
              <div className="flex items-center gap-2 pt-1">
                <input id="vegOnly" type="checkbox" checked={customer.vegOnly} onChange={e=>setCustomer({...customer, vegOnly:e.target.checked})}/>
                <label htmlFor="vegOnly" className="text-sm">Veg‑only preference</label>
              </div>
              <div className="pt-2">
                <label className="text-sm font-medium">Notes (allergies, spice level)</label>
                <textarea
                  className="mt-1 w-full rounded-xl border p-2"
                  value={customer.notes}
                  onChange={e=>setCustomer({...customer, notes:e.target.value})}
                  placeholder="e.g., No peanuts, medium spice" />
              </div>
            </div>

            <div className="rounded-2xl shadow-sm border bg-white p-4 space-y-4">
              <h3 className="font-semibold mb-1">Cart Summary</h3>
              <CartList cart={cart} removeItem={removeItem} useCombo={useCombo} todayMenu={todayMenu}/>
              <div className="flex items-center justify-between pt-2">
                <div className="text-sm text-neutral-500">Subtotal</div>
                <div className="font-semibold">{currency(total)}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={buildWhatsAppOrder} className="grow px-3 py-2 rounded-xl bg-green-600 text-white">Place Order on WhatsApp</button>
                <button onClick={clearCart} className="px-3 py-2 rounded-xl border">Clear Cart</button>
              </div>
            </div>
          </div>
        )}

        {tab==='cart' && (
          <div className="rounded-2xl shadow-sm border bg-white p-4 space-y-4 mt-4">
            <CartList cart={cart} removeItem={removeItem} useCombo={useCombo} todayMenu={todayMenu}/>
            <div className="flex items-center justify-between">
              <div className="font-semibold">Total: {currency(total)}</div>
              <div className="flex gap-2">
                <button onClick={clearCart} className="px-3 py-2 rounded-xl border"><Trash2 size={16}/></button>
                <button onClick={() => setTab('order')} className="px-3 py-2 rounded-xl bg-neutral-900 text-white">Checkout</button>
              </div>
            </div>
          </div>
        )}
        <footer className="mt-10 pb-10 text-center text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} Desi Combo Tiffins • Pune</p>
          <p>Orders will WhatsApp {PHONE_NUMBER}. Change it in src/App.jsx.</p>
        </footer>
      </main>
    </div>
  )
}

function LabeledInput({ label, icon, ...props }) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">{label}</label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none opacity-60">{icon}</div>
        <input className="pl-9 w-full rounded-xl border p-2" {...props} />
      </div>
    </div>
  )
}

function CartList({ cart, removeItem, useCombo, todayMenu }) {
  if (cart.length === 0) return <div className="text-sm text-neutral-500">Your cart is empty. Add items from Today's Menu.</div>
  return (
    <ul className="divide-y">
      {cart.map((it, i) => (
        <li key={i} className="py-3 flex items-center justify-between">
          <div>
            <div className="font-medium text-sm">{useCombo ? todayMenu.title : it.name}</div>
            <div className="text-xs text-neutral-500">{useCombo ? "Combo" : "À la carte"}</div>
          </div>
          <div className="flex items-center gap-3">
            <div className="font-semibold">{useCombo ? currency(todayMenu.comboPrice) : currency(it.price)}</div>
            <button onClick={() => removeItem(i)} className="px-2 py-1 rounded-xl border text-sm">Remove</button>
          </div>
        </li>
      ))}
    </ul>
  )
}

function Callouts() {
  const items = [
    { icon: "⏱️", title: "1‑hour slots", desc: "Choose a convenient delivery window." },
    { icon: "🥗", title: "Home‑style", desc: "Less oil, balanced portions, fresh." },
    { icon: "♻️", title: "Eco Packaging", desc: "Microwave‑safe, minimal plastic." },
  ]
  return (
    <div className="grid md:grid-cols-3 gap-3">
      {items.map((c, i) => (
        <div key={i} className="rounded-2xl border bg-white p-4">
          <div className="text-2xl">{c.icon}</div>
          <div className="font-semibold mt-1">{c.title}</div>
          <div className="text-sm text-neutral-600">{c.desc}</div>
        </div>
      ))}
    </div>
  )
}
