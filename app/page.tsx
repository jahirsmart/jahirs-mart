"use client";

import React, { useEffect, useState } from "react";
import { db } from "../lib/firebase";
import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

const CATEGORIES: string[] = ["Gadget", "Electronic", "Kitchen", "Kids"];

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  detail: string;
  highlight: string;
  imageUrl?: string;
}

// সব ক্যাটাগরিতে বসানো প্রোডাক্ট তালিকা
const INITIAL_PRODUCTS: Product[] = [
  // 1. Gadget (3 items)
  {
    id: "gadget-redost-ny060",
    name: "REDOST RE-NY060 Wireless Earphones",
    category: "Gadget",
    price: 1150,
    detail: "Clear sound, comfortable fit, and smooth daily wireless listening.",
    highlight: "In Stock",
  },
  {
    id: "gadget-hoco-eq34",
    name: "Hoco EQ34 Wireless Audio",
    category: "Gadget",
    price: 1450,
    detail: "Balanced audio clarity with quick pairing for everyday use.",
    highlight: "Popular",
  },
  {
    id: "gadget-hoco-eq34-plus",
    name: "Hoco EQ34 Plus",
    category: "Gadget",
    price: 1650,
    detail: "Enhanced sound output in a sleek, pocket-ready build.",
    highlight: "Plus Edition",
  },

  // 2. Electronic (3 items)
  {
    id: "electronic-fast-charge-kit",
    name: "Fast Charge Adapter & Cable Set",
    category: "Electronic",
    price: 790,
    detail: "Steady charging speed with built-in circuit safety for daily use.",
    highlight: "In Stock",
  },
  {
    id: "electronic-mini-desk-fan",
    name: "Portable Mini Desk Fan",
    category: "Electronic",
    price: 950,
    detail: "Quiet airflow for work desk, study table, or bedside.",
    highlight: "Best Seller",
  },
  {
    id: "electronic-led-study-lamp",
    name: "Rechargeable LED Study Lamp",
    category: "Electronic",
    price: 1050,
    detail: "Soft eye-friendly lighting with adjustable brightness levels.",
    highlight: "New",
  },

  // 3. Kitchen (3 items)
  {
    id: "kitchen-spice-oil-set",
    name: "Stainless Spice & Oil Counter Set",
    category: "Kitchen",
    price: 1290,
    detail: "Neat counter organizer for everyday cooking spices and oils.",
    highlight: "In Stock",
  },
  {
    id: "kitchen-pantry-duo",
    name: "Airtight Kitchen Storage Duo",
    category: "Kitchen",
    price: 880,
    detail: "Keeps dry staples crisp, fresh, and neatly arranged.",
    highlight: "Daily Pick",
  },
  {
    id: "kitchen-silicone-utensil-set",
    name: "Heat-Resistant Kitchen Utensil Set",
    category: "Kitchen",
    price: 1120,
    detail: "Durable daily cooking tools designed for easy cleaning.",
    highlight: "Popular",
  },

  // 4. Kids (3 items)
  {
    id: "kids-cotton-wear",
    name: "Soft Cotton Everyday Kids Set",
    category: "Kids",
    price: 850,
    detail: "Breathable cotton comfort designed for active kids all day.",
    highlight: "In Stock",
  },
  {
    id: "kids-safety-pack",
    name: "Kids Safety & Activity Pack",
    category: "Kids",
    price: 990,
    detail: "Everyday safety protection and practical kids essentials.",
    highlight: "New",
  },
  {
    id: "kids-learning-board",
    name: "Kids Drawing & Learning Slate",
    category: "Kids",
    price: 690,
    detail: "Lightweight, mess-free practice slate for playful learning.",
    highlight: "Best Seller",
  },
];

interface CartItem {
  product: Product;
  qty: number;
}

// প্রতিটি ক্যাটাগরির নিজস্ব রঙের থিম
function getCategoryTheme(category: string) {
  const key = category.toLowerCase();

  if (key.includes("gadget")) {
    return {
      sectionSurface: "bg-blue-50/70 ring-1 ring-blue-200/80",
      headingText: "text-blue-700",
      badge: "bg-blue-100 text-blue-800",
      previewBox: "bg-blue-100/70 text-blue-900",
      priceText: "text-blue-700",
      button: "bg-blue-600 hover:bg-blue-700 text-white",
    };
  }

  if (key.includes("electronic")) {
    return {
      sectionSurface: "bg-teal-50/70 ring-1 ring-teal-200/80",
      headingText: "text-teal-700",
      badge: "bg-teal-100 text-teal-800",
      previewBox: "bg-teal-100/70 text-teal-900",
      priceText: "text-teal-700",
      button: "bg-teal-600 hover:bg-teal-700 text-white",
    };
  }

  if (key.includes("kitchen")) {
    return {
      sectionSurface: "bg-amber-50/80 ring-1 ring-amber-200/85",
      headingText: "text-amber-700",
      badge: "bg-amber-100 text-amber-900",
      previewBox: "bg-amber-100/75 text-amber-950",
      priceText: "text-amber-700",
      button: "bg-amber-600 hover:bg-amber-700 text-white",
    };
  }

  if (key.includes("kids")) {
    return {
      sectionSurface: "bg-rose-50/75 ring-1 ring-rose-200/80",
      headingText: "text-rose-700",
      badge: "bg-rose-100 text-rose-800",
      previewBox: "bg-rose-100/70 text-rose-900",
      priceText: "text-rose-700",
      button: "bg-rose-600 hover:bg-rose-700 text-white",
    };
  }

  return {
    sectionSurface: "bg-indigo-50/70 ring-1 ring-indigo-200/80",
    headingText: "text-indigo-700",
    badge: "bg-indigo-100 text-indigo-800",
    previewBox: "bg-indigo-100/70 text-indigo-900",
    priceText: "text-indigo-700",
    button: "bg-indigo-600 hover:bg-indigo-700 text-white",
  };
}

export default function JahirsMartStore() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [instantProduct, setInstantProduct] = useState<Product | null>(null);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");

  // অর্ডার শেষে বড় Pop-up
  const [completedPopup, setCompletedPopup] = useState("");

  // Admin Panel states
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [newProdName, setNewProdName] = useState("");
  const [newProdCategory, setNewProdCategory] = useState<string>(
    CATEGORIES[0] || "Gadget"
  );
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdImageUrl, setNewProdImageUrl] = useState("");
  const [newProdHighlight, setNewProdHighlight] = useState("New");
  const [newProdDetail, setNewProdDetail] = useState("");
  const [adminSaving, setAdminSaving] = useState(false);
  const [adminNotice, setAdminNotice] = useState("");

  const fetchAdminProducts = async () => {
    setLoadingProducts(true);
    try {
      const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const list: Product[] = snapshot.docs.map((doc) => {
        const d = doc.data();
        return {
          id: doc.id,
          name: String(d.name || "New Product"),
          category: String(d.category || CATEGORIES[0] || "Gadget"),
          price: Number(d.price || 0),
          detail: String(d.detail || ""),
          highlight: String(d.highlight || "New"),
          imageUrl: d.imageUrl ? String(d.imageUrl) : undefined,
        };
      });
      setAdminProducts(list);
    } catch {
      setAdminProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchAdminProducts();
  }, []);

  const displayedProducts: Product[] = [...adminProducts, ...INITIAL_PRODUCTS];

  const categoriesList: string[] = Array.from(
    new Set([
      ...CATEGORIES,
      ...displayedProducts.map((p) => {
        const matched = CATEGORIES.find(
          (c) => c.toLowerCase() === p.category.trim().toLowerCase()
        );
        return matched || p.category.trim();
      }),
    ])
  );

  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );

  const addToCart = (product: Product) => {
    setOrderError("");
    setCart((prev) => {
      const found = prev.find((i) => i.product.id === product.id);
      if (found) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const changeCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId ? { ...i, qty: i.qty + delta } : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const handlePlaceOrder = async (
    mode: "instant" | "cart",
    e: React.FormEvent
  ) => {
    e.preventDefault();
    setOrderError("");

    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setOrderError("দয়া করে নাম, ফোন নম্বর এবং ঠিকানা লিখুন।");
      return;
    }

    if (mode === "instant" && !instantProduct) {
      setOrderError("প্রোডাক্ট পাওয়া যায়নি।");
      return;
    }

    if (mode === "cart" && cart.length === 0) {
      setOrderError("কার্টে কোনো প্রোডাক্ট নেই।");
      return;
    }

    setOrderSubmitting(true);

    try {
      const itemsToSave =
        mode === "instant" && instantProduct
          ? [
              {
                id: instantProduct.id,
                name: instantProduct.name,
                category: instantProduct.category,
                price: instantProduct.price,
                qty: 1,
              },
            ]
          : cart.map((c) => ({
              id: c.product.id,
              name: c.product.name,
              category: c.product.category,
              price: c.product.price,
              qty: c.qty,
            }));

      const totalAmount =
        mode === "instant" && instantProduct ? instantProduct.price : cartSubtotal;

      await addDoc(collection(db, "orders"), {
        store: "Jahir's Mart",
        orderType: mode,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        items: itemsToSave,
        totalAmount,
        status: "Completed",
        createdAt: serverTimestamp(),
      });

      setCustomerName("");
      setCustomerPhone("");
      setCustomerAddress("");
      setInstantProduct(null);
      setIsCartOpen(false);
      if (mode === "cart") {
        setCart([]);
      }

      setCompletedPopup("ধন্যবাদ! আপনার অর্ডারটি completed করা হলো।");
    } catch {
      setOrderError("অর্ডার সেভ করা যায়নি। Firestore বা নেটওয়ার্ক চেক করুন।");
    } finally {
      setOrderSubmitting(false);
    }
  };

  const handleAddNewProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(newProdPrice);

    if (!newProdName.trim() || !numericPrice || numericPrice <= 0) {
      setAdminNotice("প্রোডাক্টের নাম এবং সঠিক দাম লিখুন।");
      return;
    }

    setAdminSaving(true);
    setAdminNotice("");

    try {
      await addDoc(collection(db, "products"), {
        name: newProdName.trim(),
        category: newProdCategory.trim() || CATEGORIES[0] || "Gadget",
        price: numericPrice,
        imageUrl: newProdImageUrl.trim() || "",
        highlight: newProdHighlight.trim() || "New",
        detail:
          newProdDetail.trim() || "Quality item available at Jahir's Mart.",
        createdAt: serverTimestamp(),
      });

      setNewProdName("");
      setNewProdPrice("");
      setNewProdImageUrl("");
      setNewProdDetail("");
      setAdminNotice("নতুন প্রোডাক্ট যুক্ত হয়েছে!");
      await fetchAdminProducts();
    } catch {
      setAdminNotice("প্রোডাক্ট সেভ করা যায়নি। Firestore সেটিংস চেক করুন।");
    } finally {
      setAdminSaving(false);
    }
  };

  const categoriesToRender =
    selectedCategory === "All" ? categoriesList : [selectedCategory];

  return (
    <div className="min-h-screen bg-[#fafaf7] text-stone-900 antialiased">
      {/* Green Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-700/30 bg-gradient-to-r from-emerald-600 via-green-600 to-emerald-700 text-white shadow-sm backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            onClick={() => {
              setSelectedCategory("All");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="text-base font-bold tracking-tight text-white"
          >
            Jahir&apos;s Mart
          </button>

          <nav className="hidden items-center gap-6 text-xs font-semibold text-white/95 md:flex">
            <button
              onClick={() => setSelectedCategory("All")}
              className={`rounded-full px-3 py-1 transition ${
                selectedCategory === "All"
                  ? "bg-white text-emerald-800"
                  : "hover:bg-white/15 hover:text-white"
              }`}
            >
              All
            </button>
            {categoriesList.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3 py-1 transition ${
                  selectedCategory === cat
                    ? "bg-white text-emerald-800"
                    : "hover:bg-white/15 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setAdminNotice("");
                setIsAdminOpen(true);
              }}
              className="rounded-full bg-amber-300 px-3.5 py-1.5 text-xs font-bold text-stone-950 transition hover:bg-amber-200"
            >
              Admin
            </button>
            <button
              onClick={() => {
                setOrderError("");
                setIsCartOpen(true);
              }}
              className="rounded-full bg-white px-4 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50"
            >
              Add to Cart ({totalCartCount})
            </button>
          </div>
        </div>

        {/* Mobile Category Bar */}
        <div className="flex gap-2 overflow-x-auto border-t border-white/20 bg-black/10 px-4 py-2 md:hidden">
          <button
            onClick={() => setSelectedCategory("All")}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
              selectedCategory === "All"
                ? "bg-white text-emerald-800"
                : "bg-white/15 text-white"
            }`}
          >
            All
          </button>
          {categoriesList.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                selectedCategory === cat
                  ? "bg-white text-emerald-800"
                  : "bg-white/15 text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* Soft Warm Intro Banner */}
      <section className="border-b border-amber-200/70 bg-gradient-to-b from-amber-50/90 to-[#fafaf7]">
        <div className="mx-auto max-w-4xl px-4 py-12 text-center sm:px-6 sm:py-16">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
            Jahir&apos;s Mart Store
          </p>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-stone-900 sm:text-5xl">
            Everyday Essentials, Made Simple.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-base">
            Gadget, Electronic, Kitchen, and Kids—each category ready with
            products, Add to Cart, and instant Order Now.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {categoriesList.map((cat) => {
              const theme = getCategoryTheme(cat);
              return (
                <a
                  key={cat}
                  href={`#${cat.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                  onClick={() => setSelectedCategory("All")}
                  className={`rounded-full px-4 py-2 text-xs font-semibold shadow-2xs transition ${theme.button}`}
                >
                  {cat}
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* All Category Sections with Products */}
      <main className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6">
        {categoriesToRender.map((category, index) => {
          const items = displayedProducts.filter(
            (p) => p.category.trim().toLowerCase() === category.trim().toLowerCase()
          );
          const sectionId = category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          const theme = getCategoryTheme(category);

          return (
            <section
              key={category}
              id={sectionId}
              className={`rounded-3xl p-6 sm:p-8 ${theme.sectionSurface}`}
            >
              <div className="mb-6 flex items-end justify-between border-b border-black/10 pb-3">
                <div>
                  <span
                    className={`text-xs font-bold uppercase tracking-wider ${theme.headingText}`}
                  >
                    0{index + 1} • {category}
                  </span>
                  <h2
                    className={`mt-1 text-2xl font-bold tracking-tight sm:text-3xl ${theme.headingText}`}
                  >
                    {category}
                  </h2>
                </div>
                <span
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold ${theme.badge}`}
                >
                  {loadingProducts ? "Loading..." : `${items.length} items`}
                </span>
              </div>

              {items.length === 0 ? (
                <div className="rounded-2xl bg-white p-8 text-center text-sm text-stone-500">
                  এই ক্যাটাগরিতে এখনো প্রোডাক্ট যোগ করা হয়নি।
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((product) => (
                    <article
                      key={product.id}
                      className="flex flex-col justify-between rounded-2xl bg-white p-6 shadow-xs ring-1 ring-black/5 transition hover:shadow-md"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs">
                          <span className={`font-semibold ${theme.headingText}`}>
                            {category}
                          </span>
                          <span
                            className={`rounded-full px-3 py-0.5 text-[11px] font-semibold ${theme.badge}`}
                          >
                            {product.highlight}
                          </span>
                        </div>

                        {/* Product Visual Box */}
                        <div
                          className={`mt-5 flex h-40 w-full items-center justify-center overflow-hidden rounded-2xl px-4 text-center ${theme.previewBox}`}
                        >
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span
                              className={`text-sm font-semibold ${theme.headingText}`}
                            >
                              {product.name}
                            </span>
                          )}
                        </div>

                        <h3
                          className={`mt-5 text-lg font-bold tracking-tight ${theme.headingText}`}
                        >
                          {product.name}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                          {product.detail}
                        </p>
                      </div>

                      <div className="mt-6 border-t border-stone-100 pt-4">
                        <div className="flex items-baseline justify-between">
                          <span className="text-xs font-medium text-stone-500">
                            Price
                          </span>
                          <span
                            className={`text-xl font-bold tracking-tight ${theme.priceText}`}
                          >
                            ৳{product.price.toLocaleString()}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center gap-2">
                          <button
                            onClick={() => addToCart(product)}
                            className="flex-1 rounded-full border border-stone-300 bg-white px-3 py-2.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-100"
                          >
                            Add to Cart
                          </button>
                          <button
                            onClick={() => {
                              setOrderError("");
                              setInstantProduct(product);
                            }}
                            className={`flex-1 rounded-full px-3 py-2.5 text-xs font-semibold transition ${theme.button}`}
                          >
                            Order Now
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </main>

      {/* Order Now Modal: শুধু নাম, ফোন নম্বর, ঠিকানা */}
      {instantProduct && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-stone-900 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-3">
              <div>
                <p className="text-xs font-bold text-emerald-700">Order Now</p>
                <h2 className="mt-0.5 text-lg font-bold">
                  {instantProduct.name}
                </h2>
                <p className="text-sm font-semibold text-stone-600">
                  ৳{instantProduct.price.toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => {
                  setInstantProduct(null);
                  setOrderError("");
                }}
                className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-200"
              >
                Close
              </button>
            </div>

            <form
              onSubmit={(e) => handlePlaceOrder("instant", e)}
              className="mt-4 space-y-3"
            >
              <input
                type="text"
                placeholder="নাম"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
              <input
                type="tel"
                placeholder="ফোন নম্বর"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
              <textarea
                rows={2}
                placeholder="ঠিকানা"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
              <button
                type="submit"
                disabled={orderSubmitting}
                className="w-full rounded-full bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {orderSubmitting ? "Submitting..." : "Confirm Order"}
              </button>
            </form>

            {orderError && (
              <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
                {orderError}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-40 flex justify-end bg-stone-950/45 backdrop-blur-[2px]">
          <div className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto bg-white p-6 text-stone-900 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <h2 className="text-lg font-bold">Cart ({totalCartCount})</h2>
                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setOrderError("");
                  }}
                  className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-200"
                >
                  Close
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="py-10 text-center text-sm text-stone-500">
                  কার্টে এখনো কোনো প্রোডাক্ট যোগ করা হয়নি।
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {cart.map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between gap-3 border-b border-stone-100 pb-4"
                    >
                      <div>
                        <p className="text-sm font-semibold">{product.name}</p>
                        <p className="text-xs text-stone-500">
                          ৳{product.price.toLocaleString()} × {qty} ={" "}
                          <span className="font-bold text-stone-900">
                            ৳{(product.price * qty).toLocaleString()}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => changeCartQty(product.id, -1)}
                          className="h-7 w-7 rounded-full border border-stone-300 text-xs font-bold hover:bg-stone-100"
                        >
                          -
                        </button>
                        <span className="w-5 text-center text-xs font-semibold">
                          {qty}
                        </span>
                        <button
                          onClick={() => changeCartQty(product.id, 1)}
                          className="h-7 w-7 rounded-full border border-stone-300 text-xs font-bold hover:bg-stone-100"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex items-center justify-between pt-2 text-base font-bold">
                    <span>Total</span>
                    <span>৳{cartSubtotal.toLocaleString()}</span>
                  </div>
                </div>
              )}

              <form
                onSubmit={(e) => handlePlaceOrder("cart", e)}
                className="mt-6 space-y-3 border-t border-stone-100 pt-5"
              >
                <input
                  type="text"
                  placeholder="নাম"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                />
                <input
                  type="tel"
                  placeholder="ফোন নম্বর"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                />
                <textarea
                  rows={2}
                  placeholder="ঠিকানা"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={orderSubmitting}
                  className="w-full rounded-full bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {orderSubmitting ? "Submitting..." : "Confirm Order"}
                </button>
              </form>

              {orderError && (
                <p className="mt-3 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">
                  {orderError}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Admin Panel Modal */}
      {isAdminOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 text-stone-900 shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-3">
              <div>
                <p className="text-xs font-bold text-emerald-700">Admin Panel</p>
                <h2 className="mt-0.5 text-lg font-bold">Add Product</h2>
              </div>
              <button
                onClick={() => {
                  setIsAdminOpen(false);
                  setAdminNotice("");
                }}
                className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600 hover:bg-stone-200"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleAddNewProduct} className="mt-4 space-y-3">
              <input
                type="text"
                placeholder="প্রোডাক্টের নাম"
                value={newProdName}
                onChange={(e) => setNewProdName(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />

              <select
                value={newProdCategory}
                onChange={(e) => setNewProdCategory(e.target.value)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              >
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="দাম (৳)"
                value={newProdPrice}
                onChange={(e) => setNewProdPrice(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />

              <input
                type="text"
                placeholder="ছবির লিংক (ঐচ্ছিক)"
                value={newProdImageUrl}
                onChange={(e) => setNewProdImageUrl(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />

              <input
                type="text"
                placeholder="ট্যাগ (যেমন: New, Best)"
                value={newProdHighlight}
                onChange={(e) => setNewProdHighlight(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />

              <textarea
                rows={2}
                placeholder="সংক্ষিপ্ত বিবরণ"
                value={newProdDetail}
                onChange={(e) => setNewProdDetail(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />

              <button
                type="submit"
                disabled={adminSaving}
                className="w-full rounded-full bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {adminSaving ? "Saving..." : "Save Product"}
              </button>
            </form>

            {adminNotice && (
              <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
                {adminNotice}
              </p>
            )}
          </div>
        </div>
      )}

      {/* বড় Order Completed Pop-up */}
      {completedPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center text-stone-900 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl font-bold text-emerald-600">
              ✓
            </div>
            <h2 className="mt-5 text-2xl font-bold tracking-tight text-stone-900">
              Order Completed
            </h2>
            <p className="mt-3 text-base font-medium leading-relaxed text-stone-700">
              {completedPopup}
            </p>
            <button
              onClick={() => setCompletedPopup("")}
              className="mt-7 w-full rounded-full bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              ঠিক আছে
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white py-8 text-center text-xs font-medium text-stone-500">
        <p>Jahir&apos;s Mart — {categoriesList.join(" • ")}</p>
      </footer>
    </div>
  );
}