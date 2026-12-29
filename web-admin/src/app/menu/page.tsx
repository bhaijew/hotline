"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Pizza,
  Phone,
  MapPin,
  Search,
  ShoppingCart,
  Plus,
  Minus,
  X,
  Flame,
  CheckCircle2,
  Bike,
  Store,
  UtensilsCrossed,
  MessageCircle,
  CupSoda,
  Utensils,
  LayoutGrid,
  Drumstick,
} from "lucide-react";
import { getSupabase } from "@/lib/supabase";

interface PublicShop {
  id: string;
  name: string;
  phone: string;
  address: string;
  currency: string;
  footer_text: string;
  tax_percent: number;
}

interface PublicCategory {
  id: string;
  name: string;
  color_hex: string;
  sort_order: number;
}

interface PublicVariant {
  name: string;
  price: number;
}

interface PublicProduct {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url?: string;
  variants: PublicVariant[];
}

interface CartLine {
  key: string;
  productId: string;
  name: string;
  variantName: string;
  unitPrice: number;
  itemNote: string;
  qty: number;
}

function toWhatsappPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length >= 10) return `92${digits.slice(1)}`;
  return digits;
}

function CategoryIcon({ name, active }: { name: string; active: boolean }) {
  const lower = name.toLowerCase();
  const cls = `h-4 w-4 ${active ? "text-[#FACC15]" : "text-zinc-500"}`;
  if (lower.includes("fries") || lower.includes("chip")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cls}
      >
        <path d="M6 10l1.5 10h9L18 10" />
        <path d="M5 10h14" />
        <path d="M8 10V5" />
        <path d="M11 10V3" />
        <path d="M14 10V4" />
        <path d="M16.5 10V6" />
      </svg>
    );
  }
  if (lower.includes("chicken") || lower.includes("nugget") || lower.includes("strip")) {
    return <Drumstick className={cls} />;
  }
  if (lower.includes("samosa") || lower.includes("bite") || lower.includes("snack")) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cls}
      >
        <path d="M12 4L4 19h16L12 4z" />
        <path d="M9.5 14.5c1.5 1 3.5 1 5 0" />
      </svg>
    );
  }
  if (lower.includes("deal") || lower.includes("combo") || lower.includes("box")) {
    return <Flame className={cls} />;
  }
  if (lower.includes("drink") || lower.includes("shake") || lower.includes("beverage")) {
    return <CupSoda className={cls} />;
  }
  if (lower.includes("pizza")) {
    return <Pizza className={cls} />;
  }
  return <Utensils className={cls} />;
}

export default function PublicMenuWebsitePage() {
  const [loading, setLoading] = useState(true);
  const [shop, setShop] = useState<PublicShop | null>(null);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [activeCat, setActiveCat] = useState<string>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [storeInfoOpen, setStoreInfoOpen] = useState(false);

  // Domino's Product Detail Modal State
  const [modalProduct, setModalProduct] = useState<PublicProduct | null>(null);
  const [modalVariant, setModalVariant] = useState<string>("");
  const [modalQty, setModalQty] = useState<number>(1);
  const [modalNote, setModalNote] = useState<string>("");

  // Cart & Checkout State
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderType, setOrderType] = useState<"delivery" | "takeaway" | "dine_in">("delivery");
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custAddr, setCustAddr] = useState("");
  const [tableNo, setTableNo] = useState("");
  const [notes, setNotes] = useState("");
  const [placing, setPlacing] = useState(false);
  const [orderErr, setOrderErr] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    order_number: number;
    total: number;
  } | null>(null);

  useEffect(() => {
    async function loadMenu() {
      const { data, error } = await getSupabase().rpc("get_public_menu");
      if (!error && data) {
        const d = data as {
          shop: PublicShop;
          categories: PublicCategory[];
          products: PublicProduct[];
        };
        setShop(d.shop);
        setCategories(d.categories || []);
        setProducts(d.products || []);
      }
      setLoading(false);
    }
    loadMenu();

    // Real-time menu sync: auto-refresh public menu when products, categories, or shop change
    const supabase = getSupabase();
    const channel = supabase
      .channel("public-live-menu")
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () => loadMenu())
      .on("postgres_changes", { event: "*", schema: "public", table: "categories" }, () => loadMenu())
      .on("postgres_changes", { event: "*", schema: "public", table: "shops" }, () => loadMenu())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const currency = shop?.currency || "Rs.";

  const dealsCat = useMemo(
    () => categories.find((c) => c.name.trim().toLowerCase() === "deals") || null,
    [categories]
  );

  const featuredProduct = useMemo(() => {
    if (dealsCat) {
      const deal = products.find((p) => p.category_id === dealsCat.id);
      if (deal) return deal;
    }
    return products[0] || null;
  }, [products, dealsCat]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (activeCat !== "all" && p.category_id !== activeCat) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, activeCat, search]);

  const groupedSections = useMemo(() => {
    const catsToShow =
      activeCat === "all" ? categories : categories.filter((c) => c.id === activeCat);
    return catsToShow
      .map((cat) => ({
        cat,
        items: filteredProducts.filter((p) => p.category_id === cat.id),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [categories, filteredProducts, activeCat]);

  function openProductModal(p: PublicProduct) {
    setModalProduct(p);
    setModalVariant(
      Array.isArray(p.variants) && p.variants.length > 0 ? p.variants[0].name : ""
    );
    setModalQty(1);
    setModalNote("");
  }

  function getModalUnitPrice(): number {
    if (!modalProduct) return 0;
    if (Array.isArray(modalProduct.variants) && modalProduct.variants.length > 0) {
      const v =
        modalProduct.variants.find((x) => x.name === modalVariant) ||
        modalProduct.variants[0];
      return Number(v?.price || modalProduct.price || 0);
    }
    return Number(modalProduct.price || 0);
  }

  function addModalToCart() {
    if (!modalProduct) return;
    const unitPrice = getModalUnitPrice();
    const cleanNote = modalNote.trim();
    const key = `${modalProduct.id}__${modalVariant}__${cleanNote}`;
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.key === key);
      if (idx >= 0) {
        return prev.map((c, i) => (i === idx ? { ...c, qty: c.qty + modalQty } : c));
      }
      return [
        ...prev,
        {
          key,
          productId: modalProduct.id,
          name: modalProduct.name,
          variantName: modalVariant,
          unitPrice,
          itemNote: cleanNote,
          qty: modalQty,
        },
      ];
    });
    setModalProduct(null);
  }

  function changeQty(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  }

  const cartCount = cart.reduce((s, c) => s + c.qty, 0);
  const cartSubtotal = cart.reduce((s, c) => s + c.unitPrice * c.qty, 0);
  const taxAmt = Math.round(cartSubtotal * ((shop?.tax_percent || 0) / 100));
  const cartTotal = cartSubtotal + taxAmt;

  async function placeLiveOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!shop || cart.length === 0) return;
    setPlacing(true);
    setOrderErr(null);

    const { data, error } = await getSupabase().rpc("place_public_order", {
      p_shop_id: shop.id,
      p_order_type: orderType,
      p_customer_name: custName,
      p_customer_phone: custPhone,
      p_delivery_address: custAddr,
      p_table_number: tableNo,
      p_notes: notes,
      p_items: cart.map((c) => ({
        product_id: c.productId,
        variant_name: c.variantName,
        qty: c.qty,
        item_note: c.itemNote,
      })),
    });

    setPlacing(false);
    if (error || !data) {
      setOrderErr(error?.message || "Could not place order. Please try again.");
      return;
    }

    const res = data as { order_number: number; total: number };
    setConfirmedOrder(res);
    setCart([]);
  }

  function sendOnWhatsapp() {
    if (!shop || cart.length === 0) return;
    const phone = toWhatsappPhone(shop.phone || "");
    const lines = [
      `*New Order — ${shop.name}*`,
      `Type: ${orderType.replace("_", " ").toUpperCase()}`,
      tableNo ? `Table: ${tableNo}` : "",
      custName ? `Name: ${custName}` : "",
      custPhone ? `Phone: ${custPhone}` : "",
      custAddr ? `Address: ${custAddr}` : "",
      "",
      "*Items:*",
      ...cart.map(
        (c) =>
          `• ${c.qty}x ${c.name}${c.variantName ? ` (${c.variantName})` : ""}${
            c.itemNote ? ` [${c.itemNote}]` : ""
          } — ${currency} ${(c.unitPrice * c.qty).toLocaleString()}`
      ),
      "",
      `*Total: ${currency} ${cartTotal.toLocaleString()}*`,
      notes ? `Note: ${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(lines)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090B]">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-[#FACC15] text-[#09090B]">
            <Pizza className="h-8 w-8" />
          </div>
          <p className="text-sm font-black uppercase tracking-widest text-[#FACC15]">
            Loading Menu...
          </p>
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAFA] p-6 text-center">
        <div className="max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#09090B] text-[#FACC15]">
            <Pizza className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-black uppercase text-[#09090B]">Menu Not Ready</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Run Supabase setup and add products in Admin first.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B]">
      {/* 1. Modern Black, Yellow & White Top Navbar */}
      <header className="sticky top-0 z-30 border-b-2 border-[#FACC15] bg-[#09090B] text-white shadow-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
          {/* Left Nav Links */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={() => {
                setActiveCat("all");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="text-[11px] font-black tracking-wider text-white transition hover:text-[#FACC15] sm:text-xs"
            >
              MENU
            </button>
            <button
              type="button"
              onClick={() => setStoreInfoOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-black tracking-wider text-zinc-300 transition hover:text-[#FACC15] sm:text-xs"
            >
              <MapPin className="h-3.5 w-3.5 text-[#FACC15] sm:hidden" />
              <span className="hidden sm:inline">STORE INFO</span>
              <span className="sm:hidden">INFO</span>
            </button>
          </div>

          {/* Center Shop Brand */}
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FACC15] text-[#09090B] shadow-xs sm:h-10 sm:w-10">
              <Pizza className="h-5 w-5" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="hidden max-w-[160px] truncate text-sm font-black uppercase tracking-tight text-white sm:inline sm:max-w-none sm:text-base">
                {shop.name}
              </span>
              <span className="hidden text-[10px] font-bold tracking-wide text-[#FACC15] sm:inline">
                Good Food .. Good Mood
              </span>
            </div>
          </div>

          {/* Right Search + Cart Pill */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              aria-label="Search menu"
              onClick={() => setSearchOpen((v) => !v)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white transition hover:bg-white/10 hover:text-[#FACC15] sm:h-9 sm:w-9"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                setCartOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-3 py-1.5 text-[11px] font-black text-[#09090B] shadow-xs transition hover:bg-[#EAB308] sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>
                {cartCount} <span className="hidden sm:inline">{cartCount === 1 ? "Item" : "Items"}</span>
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-zinc-800 bg-[#111113] px-4 py-2.5">
            <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2">
              <Search className="h-4 w-4 text-[#FACC15]" />
              <input
                type="text"
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pizzas, deals, burgers, shawarma..."
                className="w-full bg-transparent text-sm text-white placeholder:text-zinc-400 outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-xs font-bold text-[#FACC15]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {/* Store Info Dropdown */}
        {storeInfoOpen && (
          <div className="border-t border-zinc-800 bg-[#FEF9C3] px-4 py-3 text-xs text-[#09090B]">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-4">
                {shop.address && (
                  <span className="inline-flex items-center gap-1.5 font-bold">
                    <MapPin className="h-3.5 w-3.5 text-[#09090B]" /> {shop.address}
                  </span>
                )}
                {shop.phone && (
                  <a
                    href={`tel:${shop.phone}`}
                    className="inline-flex items-center gap-1.5 font-black text-[#09090B] underline decoration-[#09090B]/40"
                  >
                    <Phone className="h-3.5 w-3.5" /> {shop.phone}
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => setStoreInfoOpen(false)}
                className="font-black text-[#09090B] hover:opacity-70"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 2. Premium Black & Yellow Pizzaa Hotline Hero Banner */}
      <section className="relative overflow-hidden border-b border-zinc-800 bg-[#09090B] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(250,204,21,0.18),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(250,204,21,0.10),transparent_50%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-4 py-7 sm:py-10 md:grid-cols-12">
          <div className="text-center md:col-span-8 md:text-left">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <span className="rounded-full bg-[#FACC15] px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-[#09090B]">
                Dine-In · Takeaway · Delivery
              </span>
              <span className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-300">
                11:00 AM – 11:00 PM
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-black uppercase tracking-tight text-white sm:text-5xl">
              {shop.name}
            </h1>
            <p className="mt-1.5 text-sm font-bold tracking-wide text-[#FACC15] sm:text-lg">
              Good Food .. Good Mood
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 text-xs md:justify-start">
              {shop.address && (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/90 px-3 py-1.5 font-semibold text-zinc-200">
                  <MapPin className="h-3.5 w-3.5 text-[#FACC15]" /> {shop.address}
                </span>
              )}
              {shop.phone && (
                <a
                  href={`tel:${shop.phone}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-3.5 py-1.5 font-black text-[#09090B] shadow-sm transition hover:bg-[#EAB308]"
                >
                  <Phone className="h-3.5 w-3.5" /> {shop.phone}
                </a>
              )}
            </div>
          </div>

          <div className="flex justify-center md:col-span-4 md:justify-end">
            <div className="relative w-full max-w-[280px] overflow-hidden rounded-3xl border-2 border-[#FACC15]/80 bg-zinc-900 p-2 shadow-2xl sm:max-w-[300px]">
              <img
                src="/hero-pizzaa-hotline.webp"
                alt="Pizzaa Hotline — Good Food .. Good Mood"
                fetchPriority="high"
                decoding="async"
                className="aspect-square w-full rounded-2xl object-cover"
              />
              <div className="mt-2 flex items-center justify-between px-1.5 pb-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-white">
                  Hot &amp; Fresh
                </span>
                <span className="rounded-md bg-[#FACC15] px-2 py-0.5 text-[10px] font-black text-[#09090B]">
                  Order Now
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Modern White & Black Pill Category Bar with Counts */}
      <div className="sticky top-[54px] z-20 border-b border-zinc-200 bg-white/95 shadow-xs backdrop-blur-xs sm:top-[62px]">
        <div className="no-scrollbar mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto px-4 py-3">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-black uppercase tracking-wider transition ${
              activeCat === "all"
                ? "bg-[#09090B] text-[#FACC15] shadow-sm"
                : "border border-zinc-200 bg-white text-zinc-700 hover:border-[#09090B] hover:text-[#09090B]"
            }`}
          >
            <LayoutGrid className={`h-4 w-4 ${activeCat === "all" ? "text-[#FACC15]" : "text-zinc-500"}`} />
            ALL MENU
            <span
              className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                activeCat === "all" ? "bg-[#FACC15] text-[#09090B]" : "bg-zinc-100 text-zinc-600"
              }`}
            >
              {products.length}
            </span>
          </button>
          {categories.map((c) => {
            const active = activeCat === c.id;
            const count = products.filter((p) => p.category_id === c.id).length;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveCat(c.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-black uppercase tracking-wider transition ${
                  active
                    ? "bg-[#09090B] text-[#FACC15] shadow-sm"
                    : "border border-zinc-200 bg-white text-zinc-700 hover:border-[#09090B] hover:text-[#09090B]"
                }`}
              >
                <CategoryIcon name={c.name} active={active} />
                {c.name}
                <span
                  className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    active ? "bg-[#FACC15] text-[#09090B]" : "bg-zinc-100 text-zinc-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Perfect Menu Cards Grid */}
      <main className="mx-auto max-w-6xl space-y-10 px-4 py-6 pb-10">
        {groupedSections.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-12 text-center">
            <p className="text-sm font-bold text-zinc-600">No menu items found.</p>
          </div>
        ) : (
          groupedSections.map(({ cat, items }) => (
            <section key={cat.id}>
              <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-2">
                <div className="flex items-center gap-2.5">
                  <span className="h-6 w-1.5 rounded-full bg-[#FACC15]" />
                  <h2 className="text-base font-black uppercase tracking-wider text-[#09090B] sm:text-lg">
                    {cat.name}
                  </h2>
                </div>
                <span className="rounded-full bg-[#09090B] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#FACC15]">
                  {items.length} {items.length === 1 ? "Item" : "Items"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {items.map((p) => {
                  const hasVariants = Array.isArray(p.variants) && p.variants.length > 0;
                  const minPrice = hasVariants
                    ? Math.min(...p.variants.map((v) => Number(v.price || 0)))
                    : Number(p.price || 0);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => openProductModal(p)}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white text-left shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#09090B] hover:shadow-lg"
                    >
                      <div className="relative aspect-square w-full overflow-hidden bg-zinc-100">
                        {p.image_url ? (
                          <img
                            src={p.image_url}
                            alt={p.name}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#09090B] text-[#FACC15]">
                            <Pizza className="h-12 w-12 opacity-90" />
                          </div>
                        )}
                        {hasVariants && (
                          <span className="absolute left-2.5 top-2.5 rounded-full bg-[#09090B]/90 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#FACC15] backdrop-blur-xs">
                            {p.variants.length} Sizes
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                        <div>
                          <h3 className="line-clamp-2 text-xs font-black uppercase tracking-tight text-[#09090B] sm:text-sm">
                            {p.name}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-zinc-500 sm:text-xs">
                            {p.description || "Freshly prepared to order."}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-zinc-100 pt-2.5">
                          <div className="flex flex-col leading-none">
                            {hasVariants && (
                              <span className="mb-0.5 text-[9px] font-bold uppercase text-zinc-400">
                                From
                              </span>
                            )}
                            <span className="text-sm font-black text-[#09090B]">
                              {currency} {minPrice.toLocaleString()}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-xl bg-[#FACC15] px-2.5 py-1.5 text-[11px] font-black uppercase text-[#09090B] transition group-hover:bg-[#09090B] group-hover:text-[#FACC15]">
                            <Plus className="h-3.5 w-3.5" />
                            {hasVariants ? "Select" : "Add"}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>

      <footer className="border-t-2 border-[#FACC15] bg-[#09090B] py-6 pb-24 text-center text-white">
        <p className="text-xs font-black uppercase tracking-widest text-[#FACC15]">
          Pizzaa Hotline — Good Food .. Good Mood
        </p>
      </footer>

      {/* 5. Black, Yellow & White Product Detail & Size Modal */}
      {modalProduct && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-[2px] sm:items-center sm:p-6">
          <div className="relative grid max-h-[92dvh] w-full max-w-3xl overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl md:grid-cols-12">
            <button
              type="button"
              aria-label="Close"
              onClick={() => setModalProduct(null)}
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#09090B] text-[#FACC15] shadow-sm hover:bg-zinc-800"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Left Product Visual */}
            <div className="flex items-center justify-center bg-zinc-100 p-4 sm:p-6 md:col-span-5">
              {modalProduct.image_url ? (
                <img
                  src={modalProduct.image_url}
                  alt={modalProduct.name}
                  className="aspect-square w-48 rounded-xl object-cover shadow-md sm:w-56 md:w-full md:max-w-[260px]"
                />
              ) : (
                <div className="flex aspect-square w-48 items-center justify-center rounded-xl bg-[#09090B] text-[#FACC15] shadow-md sm:w-56 md:w-full md:max-w-[260px]">
                  <Pizza className="h-16 w-16" />
                </div>
              )}
            </div>

            {/* Right Configuration Panel */}
            <div className="flex flex-col justify-between overflow-y-auto p-5 md:col-span-7 md:p-6">
              <div>
                <h2 className="pr-8 text-lg font-black uppercase text-[#09090B] sm:text-xl">
                  {modalProduct.name}
                </h2>
                <p className="mt-1 inline-block rounded-lg bg-[#FACC15] px-2.5 py-0.5 text-sm font-black text-[#09090B]">
                  {currency} {getModalUnitPrice().toLocaleString()}
                </p>
                {modalProduct.description && (
                  <p className="mt-2 text-xs text-zinc-600">{modalProduct.description}</p>
                )}

                {Array.isArray(modalProduct.variants) && modalProduct.variants.length > 0 && (
                  <div className="mt-5">
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="text-xs font-black uppercase tracking-wide text-[#09090B]">
                        CHOOSE SIZE / OPTION
                      </span>
                      <span className="rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[10px] font-black text-[#09090B]">
                        Required
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {modalProduct.variants.map((v) => {
                        const active = modalVariant === v.name;
                        return (
                          <button
                            key={v.name}
                            type="button"
                            onClick={() => setModalVariant(v.name)}
                            className={`rounded-xl border p-3 text-center transition ${
                              active
                                ? "border-[#09090B] bg-[#FEF9C3] ring-2 ring-[#09090B]"
                                : "border-zinc-200 bg-white hover:border-zinc-400"
                            }`}
                          >
                            <div className="text-xs font-black uppercase text-[#09090B]">
                              {v.name}
                            </div>
                            <div className="mt-1 text-xs font-extrabold text-zinc-700">
                              {currency} {Number(v.price).toLocaleString()}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="mt-4">
                  <label className="mb-1 block text-[11px] font-bold uppercase text-zinc-500">
                    Kitchen Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={modalNote}
                    onChange={(e) => setModalNote(e.target.value)}
                    placeholder="e.g. Extra spicy, no onion..."
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-xs outline-none focus:border-[#09090B]"
                  />
                </div>
              </div>

              {/* Pizzaa Hotline Black + Yellow Bottom Action Bar */}
              <div className="mt-6 flex items-center justify-between rounded-xl bg-[#09090B] px-4 py-3 text-white shadow-md">
                <button
                  type="button"
                  onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 hover:bg-white/25"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={addModalToCart}
                  className="flex-1 text-center text-sm font-black uppercase tracking-wide text-[#FACC15]"
                >
                  ADD · {currency} {(getModalUnitPrice() * modalQty).toLocaleString()} ({modalQty})
                </button>
                <button
                  type="button"
                  onClick={() => setModalQty((q) => q + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 hover:bg-white/25"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bottom Cart Bar (when items in cart) */}
      {cartCount > 0 && !cartOpen && !modalProduct && (
        <div className="fixed bottom-4 left-1/2 z-30 w-[92%] max-w-md -translate-x-1/2">
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              setCartOpen(true);
            }}
            className="flex w-full items-center justify-between rounded-2xl border-2 border-[#FACC15] bg-[#09090B] px-5 py-3.5 text-white shadow-xl transition hover:bg-zinc-900"
          >
            <span className="inline-flex items-center gap-2 text-sm font-black text-[#FACC15]">
              <ShoppingCart className="h-4 w-4" />
              {cartCount} {cartCount === 1 ? "Item" : "Items"}
            </span>
            <span className="text-sm font-black">
              View Cart · {currency} {cartTotal.toLocaleString()}
            </span>
          </button>
        </div>
      )}

      {/* 6. Cart & Checkout Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60">
          <div className="flex h-[100dvh] w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-[#FACC15] bg-[#09090B] px-5 py-4 text-white">
              <h2 className="text-base font-black uppercase text-[#FACC15]">
                {confirmedOrder ? "Order Confirmed" : "Your Order"}
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-lg p-1.5 text-zinc-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {confirmedOrder ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
                  <h3 className="mt-3 text-xl font-black text-[#09090B]">
                    Order #{confirmedOrder.order_number} Placed!
                  </h3>
                  <p className="mt-1 text-sm text-zinc-500">
                    Total: {currency} {Number(confirmedOrder.total).toLocaleString()}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedOrder(null);
                      setCartOpen(false);
                    }}
                    className="mt-6 w-full rounded-xl bg-[#09090B] py-3 text-sm font-black text-[#FACC15]"
                  >
                    Back to Menu
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <p className="py-12 text-center text-sm text-zinc-500">
                  Your cart is empty. Tap any item to add!
                </p>
              ) : (
                <form id="checkout-form" onSubmit={placeLiveOrder} className="space-y-4">
                  <div className="space-y-2">
                    {cart.map((c) => (
                      <div
                        key={c.key}
                        className="flex items-center justify-between rounded-xl border border-zinc-200 p-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-black uppercase text-[#09090B]">
                            {c.name}
                            {c.variantName ? ` (${c.variantName})` : ""}
                          </p>
                          {c.itemNote && (
                            <p className="text-[11px] text-zinc-500">Note: {c.itemNote}</p>
                          )}
                          <p className="text-xs font-black text-[#09090B]">
                            {currency} {(c.unitPrice * c.qty).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => changeQty(c.key, -1)}
                            className="rounded-lg border border-zinc-200 p-1 hover:bg-zinc-100"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="text-xs font-black">{c.qty}</span>
                          <button
                            type="button"
                            onClick={() => changeQty(c.key, 1)}
                            className="rounded-lg border border-zinc-200 p-1 hover:bg-zinc-100"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Type */}
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { k: "delivery" as const, label: "Delivery", Icon: Bike },
                      { k: "takeaway" as const, label: "Takeaway", Icon: Store },
                      { k: "dine_in" as const, label: "Dine-In", Icon: UtensilsCrossed },
                    ].map(({ k, label, Icon }) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setOrderType(k)}
                        className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-xs font-black transition ${
                          orderType === k
                            ? "border-[#09090B] bg-[#FACC15] text-[#09090B]"
                            : "border-zinc-200 text-zinc-600 hover:border-zinc-400"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {label}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    required
                    value={custName}
                    onChange={(e) => setCustName(e.target.value)}
                    placeholder="Your Name *"
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#09090B]"
                  />
                  <input
                    type="tel"
                    required
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    placeholder="WhatsApp / Phone Number *"
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#09090B]"
                  />
                  {orderType === "delivery" && (
                    <input
                      type="text"
                      required
                      value={custAddr}
                      onChange={(e) => setCustAddr(e.target.value)}
                      placeholder="Delivery Address *"
                      className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#09090B]"
                    />
                  )}
                  {orderType === "dine_in" && (
                    <input
                      type="text"
                      value={tableNo}
                      onChange={(e) => setTableNo(e.target.value)}
                      placeholder="Table Number"
                      className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#09090B]"
                    />
                  )}
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Order Note (Optional)"
                    className="w-full rounded-xl border border-zinc-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#09090B]"
                  />

                  {orderErr && (
                    <p className="rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-700">
                      {orderErr}
                    </p>
                  )}

                  <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs">
                    <div className="flex justify-between text-zinc-600">
                      <span>Subtotal</span>
                      <span>
                        {currency} {cartSubtotal.toLocaleString()}
                      </span>
                    </div>
                    {taxAmt > 0 && (
                      <div className="mt-1 flex justify-between text-zinc-600">
                        <span>Tax ({shop.tax_percent}%)</span>
                        <span>
                          {currency} {taxAmt.toLocaleString()}
                        </span>
                      </div>
                    )}
                    <div className="mt-2 flex justify-between border-t border-zinc-200 pt-2 text-sm font-black text-[#09090B]">
                      <span>Total</span>
                      <span>
                        {currency} {cartTotal.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {!confirmedOrder && cart.length > 0 && (
              <div className="space-y-2 border-t border-zinc-200 p-4">
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={placing}
                  className="w-full rounded-xl bg-[#FACC15] py-3 text-sm font-black uppercase text-[#09090B] shadow-xs transition hover:bg-[#EAB308] disabled:opacity-50"
                >
                  {placing ? "Placing Order..." : `Place Order · ${currency} ${cartTotal.toLocaleString()}`}
                </button>
                {shop.phone && (
                  <button
                    type="button"
                    onClick={sendOnWhatsapp}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#09090B] py-2.5 text-xs font-bold text-[#FACC15] hover:bg-zinc-800"
                  >
                    <MessageCircle className="h-4 w-4" /> Send on WhatsApp
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
