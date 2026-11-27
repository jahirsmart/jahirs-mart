"use client";

import React, { useMemo, useState } from "react";

const INITIAL_PRODUCTS = [
  // 01 • GADGET
  {
    id: 1,
    category: "Gadget",
    badge: "In Stock",
    title: "REDOST RE-NY060 Wireless Earphones",
    desc: "Clear sound, comfortable fit, and smooth daily wireless listening.",
    price: 1150,
  },
  {
    id: 2,
    category: "Gadget",
    badge: "Popular",
    title: "Hoco EQ34 Wireless Audio",
    desc: "Balanced audio clarity with quick pairing for everyday use.",
    price: 1450,
  },
  {
    id: 3,
    category: "Gadget",
    badge: "Plus Edition",
    title: "Hoco EQ34 Plus",
    desc: "Enhanced sound output in a sleek, pocket-ready build.",
    price: 1650,
  },

  // 02 • ELECTRONIC
  {
    id: 4,
    category: "Electronic",
    badge: "In Stock",
    title: "Fast Charge Adapter & Cable Set",
    desc: "Steady charging speed with built-in circuit safety for daily use.",
    price: 790,
  },
  {
    id: 5,
    category: "Electronic",
    badge: "Best Seller",
    title: "Portable Mini Desk Fan",
    desc: "Quiet airflow for work desk, study table, or bedside.",
    price: 950,
  },
  {
    id: 6,
    category: "Electronic",
    badge: "New",
    title: "Rechargeable LED Study Lamp",
    desc: "Soft eye-friendly lighting with adjustable brightness levels.",
    price: 1050,
  },

  // 03 • KITCHEN
  {
    id: 7,
    category: "Kitchen",
    badge: "In Stock",
    title: "Stainless Spice & Oil Counter Set",
    desc: "Neat counter organizer for everyday cooking spices and oils.",
    price: 1290,
  },
  {
    id: 8,
    category: "Kitchen",
    badge: "Daily Pick",
    title: "Airtight Kitchen Storage Duo",
    desc: "Keeps dry staples crisp, fresh, and neatly arranged.",
    price: 880,
  },
  {
    id: 9,
    category: "Kitchen",
    badge: "Popular",
    title: "Heat-Resistant Kitchen Utensil Set",
    desc: "Durable daily cooking tools designed for easy cleaning.",
    price: 1120,
  },

  // 04 • KIDS
  {
    id: 10,
    category: "Kids",
    badge: "New",
    title: "Soft Cotton Everyday Kids Set",
    desc: "Breathable, comfortable wear made for active kids all day.",
    price: 690,
  },
  {
    id: 11,
    category: "Kids",
    badge: "In Stock",
    title: "Learning Activity Puzzle Board",
    desc: "Fun and engaging tabletop play for early skill building.",
    price: 820,
  },
  {
    id: 12,
    category: "Kids",
    badge: "Popular",
    title: "Spill-Resistant Kids Sipper Bottle",
    desc: "Lightweight daily bottle with easy-grip design for school or travel.",
    price: 550,
  },
];

const CATEGORIES = ["All", "Gadget", "Electronic", "Kitchen", "Kids"];

const DELIVERY_OPTIONS = {
  inside_dhaka: { label: "ঢাকার ভেতর", fee: 70 },
  outside_dhaka: { label: "ঢাকার বাইরে", fee: 120 },
};

const formatBDT = (amount) => `৳${Number(amount || 0).toLocaleString("en-US")}`;

export default function StorefrontGreen() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [deliveryZone, setDeliveryZone] = useState("inside_dhaka");
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);

  const addToCart = (product, openModal = false) => {
    setOrderPlaced(false);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    if (openModal) {
      setIsOrderOpen(true);
    }
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const deliveryCharge = DELIVERY_OPTIONS[deliveryZone].fee;
  const grandTotal = subtotal + deliveryCharge;

  const groupedSections = useMemo(() => {
    const activeCats =
      selectedCategory === "All"
        ? ["Gadget", "Electronic", "Kitchen", "Kids"]
        : [selectedCategory];

    return activeCats.map((cat, idx) => ({
      code: `0${idx + 1}`,
      category: cat,
      items: INITIAL_PRODUCTS.filter((p) => p.category === cat),
    }));
  }, [selectedCategory]);

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) return;
    setOrderPlaced(true);
  };

  return (
    <div className="min-h-screen bg-emerald-50/40 text-emerald-950">
      {/* Green Header */}
      <header className="sticky top-0 z-30 bg-emerald-700 text-white shadow">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="text-xl font-bold tracking-wide text-white">
            Jahir&apos;s Mart
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    active
                      ? "bg-white text-emerald-800 shadow-sm"
                      : "bg-emerald-800/70 text-emerald-50 hover:bg-emerald-600"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              setOrderPlaced(false);
              setIsOrderOpen(true);
            }}
            className="rounded-lg bg-emerald-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-950"
          >
            Cart &amp; Order ({cart.reduce((s, i) => s + i.qty, 0)})
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        {groupedSections.map((sec) => (
          <section
            key={sec.category}
            className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-sm"
          >
            <div className="mb-5 flex items-center justify-between border-b border-emerald-200 pb-3">
              <div>
                <p className="text-xs font-bold tracking-wider text-emerald-700">
                  {sec.code} • {sec.category.toUpperCase()}
                </p>
                <h2 className="text-2xl font-bold text-emerald-800">
                  {sec.category}
                </h2>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                {sec.items.length} items
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {sec.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-emerald-100 bg-white p-4 shadow-sm"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between text-xs font-semibold">
                      <span className="text-emerald-700">{item.category}</span>
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-800">
                        {item.badge}
                      </span>
                    </div>

                    <div className="mb-4 flex h-28 items-center justify-center rounded-lg bg-emerald-100/80 px-3 text-center">
                      <span className="text-sm font-bold text-emerald-800">
                        {item.title}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-emerald-800">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-emerald-900/80">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-emerald-100 pt-3">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-medium text-emerald-700">
                        Price
                      </span>
                      <span className="text-lg font-extrabold text-emerald-700">
                        {formatBDT(item.price)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(item, false)}
                        className="rounded-lg border border-emerald-700 bg-white px-3 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
                      >
                        Add to Cart
                      </button>
                      <button
                        type="button"
                        onClick={() => addToCart(item, true)}
                        className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                      >
                        Order Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </main>

      {/* Order & Delivery Modal */}
      {isOrderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-emerald-100 pb-3">
              <h3 className="text-lg font-bold text-emerald-800">
                অর্ডার ও ডেলিভারি হিসাব
              </h3>
              <button
                type="button"
                onClick={() => setIsOrderOpen(false)}
                className="rounded-md px-2 py-1 text-sm font-bold text-emerald-700 hover:bg-emerald-50"
              >
                ✕
              </button>
            </div>

            {cart.length === 0 ? (
              <p className="py-6 text-center text-sm font-medium text-emerald-700">
                কার্টে কোনো প্রোডাক্ট নেই। কোনো প্রোডাক্টে &quot;Order Now&quot; চাপুন।
              </p>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  {cart.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-sm"
                    >
                      <span className="font-semibold text-emerald-900">
                        {c.title} × {c.qty}
                      </span>
                      <span className="font-bold text-emerald-700">
                        {formatBDT(c.price * c.qty)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Dhaka 70 vs Outside Dhaka 120 */}
                <div className="rounded-xl border border-emerald-200 p-3">
                  <p className="mb-2 text-sm font-bold text-emerald-800">
                    ডেলিভারি এলাকা সিলেক্ট করুন
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <label
                      className={`flex cursor-pointer items-center justify-between rounded-lg border p-2.5 text-sm ${
                        deliveryZone === "inside_dhaka"
                          ? "border-emerald-700 bg-emerald-50 font-bold text-emerald-800"
                          : "border-emerald-100 text-emerald-900"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="zone"
                          checked={deliveryZone === "inside_dhaka"}
                          onChange={() => setDeliveryZone("inside_dhaka")}
                          className="accent-emerald-700"
                        />
                        ঢাকার ভেতর
                      </span>
                      <span className="font-bold text-emerald-700">৳70</span>
                    </label>

                    <label
                      className={`flex cursor-pointer items-center justify-between rounded-lg border p-2.5 text-sm ${
                        deliveryZone === "outside_dhaka"
                          ? "border-emerald-700 bg-emerald-50 font-bold text-emerald-800"
                          : "border-emerald-100 text-emerald-900"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="zone"
                          checked={deliveryZone === "outside_dhaka"}
                          onChange={() => setDeliveryZone("outside_dhaka")}
                          className="accent-emerald-700"
                        />
                        ঢাকার বাইরে
                      </span>
                      <span className="font-bold text-emerald-700">৳120</span>
                    </label>
                  </div>
                </div>

                {/* Automatic Calculation */}
                <div className="space-y-1.5 rounded-xl bg-emerald-50/80 p-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-emerald-900">প্রোডাক্ট মূল্য:</span>
                    <span className="font-bold text-emerald-700">
                      {formatBDT(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-900">
                      ডেলিভারি ({DELIVERY_OPTIONS[deliveryZone].label}):
                    </span>
                    <span className="font-bold text-emerald-700">
                      {formatBDT(deliveryCharge)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-emerald-200 pt-2 text-base font-extrabold">
                    <span className="text-emerald-900">সর্বমোট টাকা:</span>
                    <span className="text-emerald-700">
                      {formatBDT(grandTotal)}
                    </span>
                  </div>
                </div>

                <form onSubmit={handleConfirmOrder} className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="আপনার নাম"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-lg border border-emerald-300 px-3 py-2 text-sm text-emerald-950 focus:border-emerald-700 focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="মোবাইল নম্বর"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full rounded-lg border border-emerald-300 px-3 py-2 text-sm text-emerald-950 focus:border-emerald-700 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="সম্পূর্ণ ঠিকানা"
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    className="w-full rounded-lg border border-emerald-300 px-3 py-2 text-sm text-emerald-950 focus:border-emerald-700 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800"
                  >
                    অর্ডার কনফার্ম করুন ({formatBDT(grandTotal)})
                  </button>
                </form>

                {orderPlaced && (
                  <p className="rounded-lg bg-emerald-100 p-3 text-center text-sm font-bold text-emerald-800">
                    ধন্যবাদ {customerName}! আপনার অর্ডারটি ({formatBDT(grandTotal)}) গ্রহণ করা হয়েছে।
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}