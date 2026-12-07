import { useState, type FormEvent, type ReactNode } from "react";
import "./commerce.css";

type PetRef = { id: number; name: string; image: string };
type Product = {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  stock: number;
  image: number;
  colors: string[];
  sizes: string[];
  active: boolean;
};
type Line = { productId: string; size: string; color: string; qty: number };
type PurchasedLine = Line & { name: string; price: number; image: number };
type Tag = { id: string; code: string; petId: number | null };
type Order = {
  id: string;
  customer: string;
  role: string;
  email: string;
  address: string;
  date: string;
  status: string;
  lines: PurchasedLine[];
  total: number;
  discount: number;
  shipping: number;
  tags: Tag[];
};
type Subscription = { plan: string; cycle: string; expires: string | null; status: string };
type Payment = {
  id: string;
  reference: string;
  customer: string;
  type: string;
  amount: number;
  status: string;
  date: string;
};
type Config = { owner: number; clinic: number; shop: number; booking: number; food: number };
type Dialog = {
  type: "product" | "edit" | "subscribe" | "cancel" | "remove" | "customer";
  product?: Product;
  customer?: Order;
};
const productsSeed: Product[] = [
  {
    id: "classic",
    name: "The Everyday Collar",
    subtitle: "Their everyday essential. Your peace of mind.",
    price: 1499,
    stock: 48,
    image: 0,
    colors: ["Forest teal", "Midnight"],
    sizes: ["S", "M", "L"],
    active: true,
  },
  {
    id: "soft",
    name: "The Little Explorer",
    subtitle: "Soft on little necks. Ready for big adventures.",
    price: 1299,
    stock: 32,
    image: 1,
    colors: ["Terracotta", "Sand"],
    sizes: ["XS", "S", "M"],
    active: true,
  },
  {
    id: "adventure",
    name: "The Trail Companion",
    subtitle: "A little tougher, for the paths less traveled.",
    price: 1899,
    stock: 24,
    image: 2,
    colors: ["Sage", "Midnight"],
    sizes: ["M", "L", "XL"],
    active: true,
  },
];
const money = (value: number) => `PKR ${Math.round(value).toLocaleString("en-PK")}`;
const id = (prefix: string) => `${prefix}-${crypto.randomUUID().toUpperCase()}`;
const dateLabel = (value: string) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const newTags = (qty: number): Tag[] =>
  Array.from({ length: qty }, () => ({
    id: id("FMP"),
    code: crypto.randomUUID().slice(0, 8).toUpperCase(),
    petId: null,
  }));
const roleCustomer = (role: string) =>
  role === "Veterinarian"
    ? "Greenwood Veterinary Clinic"
    : role === "Shop / Groomer"
      ? "The Happy Paw Grooming"
      : role === "Shelter / Rescue"
        ? "Second Chance Rescue"
        : "Alex Morgan";
const initialSubscription = (): Subscription => ({
  plan: "Basic",
  cycle: "monthly",
  expires: null,
  status: "Free",
});
export const commercePages = [
  "Shop",
  "Collar store",
  "Cart",
  "Checkout",
  "My orders",
  "Activate a collar",
  "Plans & membership",
  "Business plans",
  "Commerce admin",
];

function ProductImage({
  product,
  className = "",
}: {
  product: Pick<Product, "image" | "name">;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={`${product.name} with attached waterproof QR tag`}
      className={`collar-image ${className}`}
      style={{
        backgroundImage: "url('/images/collar-collection.jpg')",
        backgroundPosition: `${product.image * 50}% center`,
      }}
    />
  );
}
function Symbol({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden="true" className="commerce-symbol">
      {children}
    </span>
  );
}
function DemoNotice({ children }: { children?: ReactNode }) {
  return (
    <div className="commerce-notice">
      <Symbol>i</Symbol>
      <p>
        {children ||
          "A little preview of what’s possible. Payments, delivery, QR codes, and integrations are simulated. Changes last for this session only."}
      </p>
    </div>
  );
}
function CField({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="field">
      <span>
        {label}
        {props.required ? " *" : ""}
      </span>
      <input {...props} />
    </label>
  );
}
function Heading({
  eyebrow,
  title,
  text,
  children,
}: {
  eyebrow?: string;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-title commerce-title">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      {children}
    </div>
  );
}
function Message({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="panel commerce-empty">
      <Symbol>♡</Symbol>
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}

export function useCommerce({
  role,
  pets,
  navigate,
  notify,
  onPreview,
}: {
  role: string;
  pets: PetRef[];
  navigate: (page: string) => void;
  notify: (message: string) => void;
  onPreview: (id: number) => void;
}) {
  const [products, setProducts] = useState(productsSeed);
  const [cart, setCart] = useState<Line[]>([]);
  const [orders, setOrders] = useState<Order[]>(() => [
    {
      id: "FMP-1001",
      customer: "Alex Morgan",
      role: "Pet owner",
      email: "alex@example.com",
      address: "Demo address · Lahore, Punjab, Pakistan",
      date: new Date().toISOString(),
      status: "Delivered",
      lines: [
        {
          productId: "classic",
          name: productsSeed[0].name,
          price: 1499,
          image: 0,
          size: "M",
          color: "Forest teal",
          qty: 1,
        },
      ],
      total: 1749,
      discount: 0,
      shipping: 250,
      tags: [{ id: "FMP-DEMO-0001", code: "PAW-2026", petId: null }],
    },
  ]);
  const [payments, setPayments] = useState<Payment[]>([
    {
      id: "PAY-DEMO-1001",
      reference: "FMP-1001",
      customer: "Alex Morgan",
      type: "Collar order",
      amount: 1749,
      status: "Paid",
      date: new Date().toISOString(),
    },
  ]);
  const [config, setConfig] = useState<Config>({
    owner: 399,
    clinic: 3499,
    shop: 2499,
    booking: 5,
    food: 8,
  });
  const [subscriptions, setSubscriptions] = useState<Record<string, Subscription>>({});
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [size, setSize] = useState("M");
  const [color, setColor] = useState("Forest teal");
  const [qty, setQty] = useState(1);
  const [bulk, setBulk] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All collars");
  const [cycle, setCycle] = useState("monthly");
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [delivery, setDelivery] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postal: "",
    organization: "",
  });
  const [failPayment, setFailPayment] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [adminTab, setAdminTab] = useState("Overview");
  const [activation, setActivation] = useState({ tagId: "", code: "", petId: "" });
  const [activated, setActivated] = useState<string | null>(null);
  const [orderFilter, setOrderFilter] = useState("All");
  const [pendingRefund, setPendingRefund] = useState<string | null>(null);
  const vendor = role === "Veterinarian" || role === "Shop / Groomer";
  const subscriptionKey = vendor ? role : "Pet owner";
  const current = subscriptions[subscriptionKey] || initialSubscription();
  const isPaid = current.plan !== "Basic" && current.plan !== "Community";
  const expired = !!current.expires && new Date(current.expires) < new Date();
  const hasAccess =
    isPaid && !expired && (current.status === "Active" || current.status === "Cancels at expiry");
  const myOrders = orders.filter((o) => o.role === role);
  const cartQty = cart.reduce((a, l) => a + l.qty, 0);
  const cartLines = cart
    .map((l) => ({ ...l, product: products.find((p) => p.id === l.productId)! }))
    .filter((l) => l.product);
  const subtotal = cartLines.reduce((a, l) => a + l.qty * l.product.price, 0);
  const discountRate = cartQty >= 25 ? 0.2 : cartQty >= 10 ? 0.15 : 0;
  const discount = Math.round(subtotal * discountRate);
  const shipping = subtotal - discount >= 5000 || !cartQty ? 0 : 250;
  const total = subtotal - discount + shipping;
  const monthlyPrice = vendor
    ? role === "Veterinarian"
      ? config.clinic
      : config.shop
    : config.owner;
  const planPrice = monthlyPrice * (cycle === "yearly" ? 10 : 1);
  const planName = vendor
    ? role === "Veterinarian"
      ? "Clinic Partner"
      : "Shop Partner"
    : "Premium";
  function openDialog(next: Dialog) {
    setDialog(next);
    setError("");
    setFailPayment(false);
  }
  function openProduct(p: Product) {
    setSize(p.sizes[0]);
    setColor(p.colors[0]);
    setQty(bulk ? 10 : 1);
    openDialog({ type: "product", product: p });
  }
  function stockError(lines = cart): string {
    for (const l of lines) {
      const p = products.find((p) => p.id === l.productId);
      const count = lines.filter((x) => x.productId === l.productId).reduce((a, x) => a + x.qty, 0);
      if (!p || !p.active)
        return "One of your collars is no longer available. Please remove it from your cart.";
      if (!p.sizes.includes(l.size) || !p.colors.includes(l.color))
        return `${p.name} has changed. Please remove it and choose a new variant.`;
      if (count > p.stock)
        return `Only ${p.stock} ${p.name} collars are available across all sizes and colors. Please adjust your cart.`;
    }
    return "";
  }
  function addToCart(p: Product) {
    if (!Number.isInteger(qty) || qty < 1 || qty > 100) {
      setError("Choose a whole quantity from 1 to 100.");
      return;
    }
    const exists = cart.find((l) => l.productId === p.id && l.size === size && l.color === color);
    const next = exists
      ? cart.map((l) => (l === exists ? { ...l, qty: l.qty + qty } : l))
      : [...cart, { productId: p.id, size, color, qty }];
    const problem = stockError(next);
    if (problem) {
      setError(problem);
      return;
    }
    setCart(next);
    setDialog(null);
    notify(`${qty} ${p.name} ${qty === 1 ? "collar" : "collars"} added to your cart.`);
  }
  function recordPayment(
    reference: string,
    type: string,
    amount: number,
    status: string,
    customer = roleCustomer(role),
  ) {
    setPayments((old) => [
      { id: id("PAY"), reference, customer, type, amount, status, date: new Date().toISOString() },
      ...old,
    ]);
  }
  function startCheckout() {
    setError("");
    setConfirmation(null);
    const problem = stockError();
    if (!cart.length || problem) {
      setError(problem || "Add a collar to your cart first.");
      return;
    }
    setCheckoutStep(1);
    navigate("Checkout");
  }
  async function placeOrder() {
    if (busy) return;
    setError("");
    const problem = stockError();
    if (problem || !cart.length) {
      setError(problem || "Your cart is empty.");
      return;
    }
    if (!delivery.name || !delivery.email || !delivery.address || !delivery.city) {
      setError("Please complete delivery details first.");
      setCheckoutStep(1);
      return;
    }
    setBusy(true);
    await new Promise((resolve) => setTimeout(resolve, 650));
    if (failPayment) {
      recordPayment("Checkout attempt", "Collar order", total, "Failed", delivery.name);
      setBusy(false);
      setError(
        "Demo payment declined. No money was charged and no stock was reserved. Switch to successful payment to retry.",
      );
      return;
    }
    const orderId = id("ORD");
    const order: Order = {
      id: orderId,
      customer: delivery.name,
      role,
      email: delivery.email,
      address: `${delivery.organization ? delivery.organization + " · " : ""}${delivery.address}, ${delivery.city}, ${delivery.postal}, Pakistan · ${delivery.phone}`,
      date: new Date().toISOString(),
      status: "Processing",
      lines: cartLines.map(({ product, ...l }) => ({
        ...l,
        name: product.name,
        price: product.price,
        image: product.image,
      })),
      total,
      discount,
      shipping,
      tags: newTags(cartQty),
    };
    setOrders((old) => [order, ...old]);
    setProducts((old) =>
      old.map((p) => ({
        ...p,
        stock: p.stock - cart.filter((l) => l.productId === p.id).reduce((a, l) => a + l.qty, 0),
      })),
    );
    recordPayment(orderId, "Collar order", total, "Paid", delivery.name);
    setCart([]);
    setConfirmation(orderId);
    setBusy(false);
    setCheckoutStep(3);
    notify("Demo order placed. No real charge or shipment was made.");
  }
  async function buySubscription() {
    if (busy) return;
    setBusy(true);
    setError("");
    await new Promise((resolve) => setTimeout(resolve, 650));
    if (failPayment) {
      recordPayment(planName, "Subscription", planPrice, "Failed");
      setBusy(false);
      setError(
        "Demo payment declined. Your current plan is unchanged. Choose a successful payment and retry.",
      );
      return;
    }
    const base =
      current.expires && new Date(current.expires) > new Date()
        ? new Date(current.expires)
        : new Date();
    if (cycle === "yearly") base.setFullYear(base.getFullYear() + 1);
    else base.setMonth(base.getMonth() + 1);
    setSubscriptions((old) => ({
      ...old,
      [subscriptionKey]: { plan: planName, cycle, expires: base.toISOString(), status: "Active" },
    }));
    recordPayment(planName, "Subscription", planPrice, "Paid");
    setBusy(false);
    setDialog(null);
    notify(`${planName} ${hasAccess ? "renewed" : "activated"} in demo. No real payment was made.`);
  }
  function beginActivation(tag: Tag) {
    setActivation({ tagId: tag.id, code: tag.code, petId: pets[0] ? String(pets[0].id) : "" });
    setActivated(null);
    setError("");
    navigate("Activate a collar");
  }
  function activate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const order = myOrders.find((o) => o.tags.some((t) => t.id === activation.tagId.trim()));
    const tag = order?.tags.find((t) => t.id === activation.tagId.trim());
    if (!order || !tag) {
      setError(
        "We couldn’t find that tag in your orders. Check the full tag ID, or use the delivered demo order.",
      );
      return;
    }
    if (order.status !== "Delivered") {
      setError(
        "Your collar needs to be marked as received before activation. Open My orders and simulate delivery.",
      );
      return;
    }
    if (tag.code !== activation.code.trim().toUpperCase()) {
      setError("The activation code doesn’t match. Check the code included with your demo order.");
      return;
    }
    if (tag.petId !== null) {
      setError("This tag is already activated. Each physical tag can only be linked once.");
      return;
    }
    const pet = pets.find((p) => p.id === Number(activation.petId));
    if (!pet) {
      setError("Choose a registered pet first. You can add one in My pets.");
      return;
    }
    setOrders((old) =>
      old.map((o) =>
        o.id === order.id
          ? { ...o, tags: o.tags.map((t) => (t.id === tag.id ? { ...t, petId: pet.id } : t)) }
          : o,
      ),
    );
    setActivated(tag.id);
    notify(`A little safer: your collar is now linked to ${pet.name}.`);
  }
  const linkedTags = orders
    .filter((o) => o.role === role)
    .flatMap((o) => o.tags)
    .filter((t) => t.petId !== null);
  function linkedTagPanel() {
    if (!linkedTags.length) return null;
    return (
      <section className="panel commerce-linked">
        <div className="section-heading">
          <h2>Your activated collars</h2>
          <button className="text-button" onClick={() => navigate("Activate a collar")}>
            Activate another →
          </button>
        </div>
        {linkedTags.map((t) => {
          const pet = pets.find((p) => p.id === t.petId);
          return (
            <div className="linked-tag-row" key={t.id}>
              <TagPreview value={t.id} />
              <div>
                <strong>{pet?.name || "Pet profile removed"}</strong>
                <code>{t.id}</code>
                <span className="pill mint">
                  {pet ? "Active · Linked to emergency profile" : "Profile unavailable"}
                </span>
              </div>
              <button
                className="button outline"
                disabled={!pet}
                onClick={() => onPreview(t.petId!)}
              >
                Preview scan
              </button>
            </div>
          );
        })}
        <p className="fine-print">
          Unique demo identities; QR-style illustrations do not resolve to a public URL.
        </p>
      </section>
    );
  }
  function summary() {
    return (
      <section className="panel order-summary">
        <h2>A little peace of mind, delivered.</h2>
        <div>
          <span>Collars ({cartQty})</span>
          <strong>{money(subtotal)}</strong>
        </div>
        {discount > 0 && (
          <div className="saving">
            <span>Bulk saving ({discountRate * 100}%)</span>
            <strong>−{money(discount)}</strong>
          </div>
        )}
        <div>
          <span>Demo delivery</span>
          <strong>{shipping ? money(shipping) : "On us"}</strong>
        </div>
        <hr />
        <div className="summary-total">
          <span>Total</span>
          <strong>{money(total)}</strong>
        </div>
        <p>
          All prices in PKR. No additional demo taxes. Free delivery on collar totals of PKR 5,000
          or more after discounts.
        </p>
        <div className="checkout-trust">Waterproof QR tag included with every collar.</div>
      </section>
    );
  }
  function store() {
    const filtered = products.filter(
      (p) =>
        p.active &&
        p.name.toLowerCase().includes(search.toLowerCase()) &&
        (category !== "In stock" || p.stock > 0),
    );
    return (
      <>
        <Heading
          eyebrow="THE FINDMYPAW COLLAR COLLECTION"
          title="A little collar. A way back home."
          text="Thoughtfully made for their adventures, and your peace of mind."
        >
          <button className="button outline" onClick={() => navigate("Cart")}>
            Your bag <span className="commerce-count">{cartQty}</span> →
          </button>
        </Heading>
        <section className="store-hero">
          <div>
            <span className="eyebrow">MADE FOR THE ONES YOU LOVE</span>
            <h2>
              For every adventure.
              <br />
              For the way home.
            </h2>
            <p>
              A comfortable collar. A waterproof QR tag.
              <br />A little connection that means everything.
            </p>
            <div className="store-hero-pills">
              <span>Unique tag included</span>
              <span>No battery needed</span>
              <span>Free Basic plan</span>
            </div>
          </div>
          <div className="store-hero-image" />
          <span className="store-hero-label">GOOD LOOKS. GREATER PEACE OF MIND.</span>
        </section>
        <div className="commerce-feature-strip">
          <span>
            <Symbol>✓</Symbol> Waterproof, unique QR tags
          </span>
          <span>
            <Symbol>♡</Symbol> Comfortable, adjustable fit
          </span>
          <span>
            <Symbol>↗</Symbol> Bulk savings from 10 collars
          </span>
        </div>
        <div className="toolbar">
          <label className="search-field">
            <span aria-hidden="true">⌕</span>
            <input
              aria-label="Search collars"
              placeholder="Find their perfect collar…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <div className="tabs">
            {["All collars", "In stock"].map((t) => (
              <button
                className={category === t ? "active" : ""}
                key={t}
                onClick={() => setCategory(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <label className="bulk-toggle">
            <input type="checkbox" checked={bulk} onChange={(e) => setBulk(e.target.checked)} />{" "}
            Shopping for a pack?
          </label>
        </div>
        {bulk && (
          <div className="bulk-banner">
            <strong>More collars. More safe journeys home.</strong>
            <p>
              For shops, clinics & rescue centres: 15% off 10–24 collars, 20% off 25+. Mix designs,
              colors, and sizes. Discounts apply automatically in your bag.
            </p>
          </div>
        )}
        <div className="product-grid">
          {filtered.map((p) => (
            <article className="product-card" key={p.id}>
              <button
                className="product-image-button"
                onClick={() => openProduct(p)}
                aria-label={`View ${p.name}`}
              >
                <ProductImage product={p} />
                <span className={`pill ${p.stock ? "white" : "peach"}`}>
                  {p.stock ? "QR tag included" : "Temporarily sold out"}
                </span>
                <span className="product-arrow">↗</span>
              </button>
              <div className="product-card-body">
                <div className="product-card-title">
                  <h2>{p.name}</h2>
                  <span>{money(p.price)}</span>
                </div>
                <p>{p.subtitle}</p>
                <div className="product-swatches">
                  {p.colors.map((c) => (
                    <span key={c} title={c} style={{ background: colorHex(c) }} />
                  ))}
                  <small>{p.sizes.join(" · ")}</small>
                </div>
                <button className="button outline full" onClick={() => openProduct(p)}>
                  {p.stock ? "Find their fit" : "View details"} <span>→</span>
                </button>
              </div>
            </article>
          ))}
        </div>
        {!filtered.length && (
          <Message
            title="No collars found"
            text="Try a different name or check back for new arrivals."
          >
            <button
              className="button outline"
              onClick={() => {
                setSearch("");
                setCategory("All collars");
              }}
            >
              Clear filters
            </button>
          </Message>
        )}
        <section className="store-bottom">
          <div>
            <span className="eyebrow">LITTLE TAG. LIFELONG CONNECTION.</span>
            <h2>Pick it. Tag them. Breathe a little easier.</h2>
            <p>Choose a collar, activate its unique tag, and link it to a pet you love.</p>
          </div>
          <button className="button primary" onClick={() => navigate("Activate a collar")}>
            Already have a collar? Activate it →
          </button>
        </section>
        <DemoNotice />
      </>
    );
  }
  function cartScreen() {
    return (
      <>
        <Heading
          title="A bag full of peace of mind."
          text="A few little things, for the ones who mean everything."
        >
          <button className="text-button" onClick={() => navigate("Collar store")}>
            ← Keep exploring
          </button>
        </Heading>
        {cart.length ? (
          <>
            <div className="commerce-two-column">
              <div className="panel cart-items">
                {cartLines.map((l, i) => (
                  <article className="cart-item" key={`${l.productId}-${l.size}-${l.color}`}>
                    <ProductImage product={l.product} />
                    <div className="cart-item-info">
                      <h3>{l.product.name}</h3>
                      <p>
                        {l.color} · Size {l.size}
                      </p>
                      <strong>{money(l.product.price)}</strong>
                      <button
                        className="text-button"
                        onClick={() => {
                          setCart((old) => old.filter((_, n) => n !== i));
                          setError("");
                        }}
                      >
                        Remove
                      </button>
                    </div>
                    <div className="quantity-control">
                      <button
                        aria-label={`Decrease ${l.product.name} quantity`}
                        disabled={l.qty <= 1}
                        onClick={() =>
                          setCart((old) =>
                            old.map((x, n) => (n === i ? { ...x, qty: x.qty - 1 } : x)),
                          )
                        }
                      >
                        −
                      </button>
                      <span aria-label="Quantity">{l.qty}</span>
                      <button
                        aria-label={`Increase ${l.product.name} quantity`}
                        disabled={
                          cart
                            .filter((x) => x.productId === l.productId)
                            .reduce((a, x) => a + x.qty, 0) >= l.product.stock || l.qty >= 100
                        }
                        onClick={() =>
                          setCart((old) =>
                            old.map((x, n) => (n === i ? { ...x, qty: x.qty + 1 } : x)),
                          )
                        }
                      >
                        +
                      </button>
                    </div>
                  </article>
                ))}
                <div className="bulk-cart-note">
                  {cartQty >= 25
                    ? "Your pack gets 20% off. A little more care, for a little less."
                    : cartQty >= 10
                      ? `15% bulk saving unlocked. Add ${25 - cartQty} more collars for 20% off.`
                      : `Shopping for more than one? Add ${10 - cartQty} more collars to save 15%.`}
                </div>
              </div>
              <div>
                {summary()}
                <button className="button primary full space-top" onClick={startCheckout}>
                  Continue to checkout →
                </button>
              </div>
            </div>
            {error && (
              <div className="commerce-error" role="alert">
                {error}
              </div>
            )}
          </>
        ) : (
          <Message
            title="Their next adventure starts here."
            text="Your bag is empty. Find a collar they’ll love wearing."
          >
            <button className="button primary" onClick={() => navigate("Collar store")}>
              Explore the collection →
            </button>
          </Message>
        )}
        <DemoNotice />
      </>
    );
  }
  function checkout() {
    const confirmed = orders.find((o) => o.id === confirmation);
    if (checkoutStep === 3 && confirmed)
      return (
        <>
          <div className="order-confirmation panel">
            <span className="confirmation-check">✓</span>
            <span className="eyebrow">A LITTLE SAFER, ALREADY</span>
            <h1>Good things are on their way.</h1>
            <p>Your demo order is confirmed. No actual payment or shipment was made.</p>
            <code>{confirmed.id}</code>
            <strong>{money(confirmed.total)} · Demo payment successful</strong>
            <div className="confirmation-next">
              <span>
                01 <b>We get it ready</b>
              </span>
              <span>
                02 <b>You receive their collar</b>
              </span>
              <span>
                03 <b>Activate. Link. Love.</b>
              </span>
            </div>
            <div className="modal-actions">
              <button className="button outline" onClick={() => navigate("Collar store")}>
                Keep exploring
              </button>
              <button className="button primary" onClick={() => navigate("My orders")}>
                View my order →
              </button>
            </div>
          </div>
          <DemoNotice />
        </>
      );
    if (!cart.length)
      return (
        <Message title="Your bag is waiting to be filled." text="Add a collar before checking out.">
          <button className="button primary" onClick={() => navigate("Collar store")}>
            Browse collars →
          </button>
        </Message>
      );
    return (
      <>
        <Heading
          title="One step closer to safer adventures."
          text="A simple checkout for something that matters."
        />
        <div className="checkout-steps">
          <button
            className={checkoutStep === 1 ? "active" : ""}
            disabled={busy}
            onClick={() => setCheckoutStep(1)}
          >
            1 <span>Delivery details</span>
          </button>
          <span>—</span>
          <button
            className={checkoutStep === 2 ? "active" : ""}
            disabled={checkoutStep < 2 || busy}
          >
            2 <span>Demo payment</span>
          </button>
          <span>—</span>
          <span>
            3 <span>Confirmation</span>
          </span>
        </div>
        <div className="commerce-two-column">
          <section className="panel checkout-form">
            {checkoutStep === 1 ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setError("");
                  setCheckoutStep(2);
                }}
              >
                <h2>Where should their collar go?</h2>
                <div className="form-grid">
                  <CField
                    label="Full name"
                    name="name"
                    value={delivery.name}
                    onChange={(e) => setDelivery({ ...delivery, name: e.target.value })}
                    required
                  />
                  <CField
                    label="Email"
                    type="email"
                    value={delivery.email}
                    onChange={(e) => setDelivery({ ...delivery, email: e.target.value })}
                    required
                  />
                  <CField
                    label="Phone"
                    type="tel"
                    minLength={7}
                    value={delivery.phone}
                    onChange={(e) => setDelivery({ ...delivery, phone: e.target.value })}
                    required
                  />
                  <CField
                    label="Organization (optional)"
                    value={delivery.organization}
                    onChange={(e) => setDelivery({ ...delivery, organization: e.target.value })}
                  />
                </div>
                <CField
                  label="Street address"
                  value={delivery.address}
                  onChange={(e) => setDelivery({ ...delivery, address: e.target.value })}
                  required
                />
                <div className="form-grid">
                  <CField
                    label="City"
                    value={delivery.city}
                    onChange={(e) => setDelivery({ ...delivery, city: e.target.value })}
                    required
                  />
                  <CField
                    label="Postal code"
                    pattern="[0-9]{5}"
                    title="Enter a 5-digit Pakistan postal code"
                    value={delivery.postal}
                    onChange={(e) => setDelivery({ ...delivery, postal: e.target.value })}
                    required
                  />
                </div>
                <p className="muted">
                  Pakistan · Demo delivery in 3–5 working days. Use sample contact details, not
                  sensitive information.
                </p>
                <button className="button primary full space-top">
                  Continue to demo payment →
                </button>
              </form>
            ) : (
              <>
                <span className="eyebrow">SIMULATED CHECKOUT</span>
                <h2>A safe place to try things out.</h2>
                <DemoNotice>
                  No payment provider is connected. Never enter real card or banking details. This
                  demo does not charge you or send confirmation emails.
                </DemoNotice>
                <div className="delivery-review">
                  <strong>
                    {delivery.name}
                    {delivery.organization ? ` · ${delivery.organization}` : ""}
                  </strong>
                  <p>
                    {delivery.address}, {delivery.city}, {delivery.postal}
                  </p>
                  <p>
                    {delivery.email} · {delivery.phone}
                  </p>
                  <button
                    className="text-button"
                    disabled={busy}
                    onClick={() => setCheckoutStep(1)}
                  >
                    Edit delivery
                  </button>
                </div>
                {paymentChoices()}
                <button className="button primary full" disabled={busy} onClick={placeOrder}>
                  {busy ? "Processing demo payment…" : `Place demo order · ${money(total)}`}
                </button>
              </>
            )}
            {error && (
              <p className="commerce-error" role="alert">
                {error}
              </p>
            )}
          </section>
          <div>{summary()}</div>
        </div>
      </>
    );
  }
  function paymentChoices() {
    return (
      <fieldset className="demo-payment-choices" disabled={busy}>
        <legend>Choose a demo payment outcome</legend>
        <label>
          <input
            type="radio"
            name="paymentOutcome"
            checked={!failPayment}
            onChange={() => {
              setFailPayment(false);
              setError("");
            }}
          />
          <span>
            <strong>Successful payment</strong>
            <small>No real money moves.</small>
          </span>
          <span className="pill mint">DEMO</span>
        </label>
        <label>
          <input
            type="radio"
            name="paymentOutcome"
            checked={failPayment}
            onChange={() => setFailPayment(true)}
          />
          <span>
            <strong>Declined payment</strong>
            <small>Try the error and retry experience.</small>
          </span>
        </label>
      </fieldset>
    );
  }
  function ordersScreen() {
    const visible = myOrders.filter(
      (o) =>
        orderFilter === "All" ||
        (orderFilter === "Bulk" && o.lines.reduce((a, l) => a + l.qty, 0) >= 10) ||
        (orderFilter === "Individual" && o.lines.reduce((a, l) => a + l.qty, 0) < 10),
    );
    return (
      <>
        <Heading
          title="Their little essentials, on the way."
          text="Follow your collars from our little store to their next adventure."
        >
          <button className="button outline" onClick={() => navigate("Collar store")}>
            Explore collars →
          </button>
        </Heading>
        <div className="tabs wide-tabs">
          {["All", "Individual", "Bulk"].map((t) => (
            <button
              key={t}
              className={orderFilter === t ? "active" : ""}
              onClick={() => setOrderFilter(t)}
            >
              {t} orders
            </button>
          ))}
        </div>
        {visible.map((o) => (
          <section className="panel commerce-order" key={o.id}>
            <div className="section-heading">
              <div>
                <code>{o.id}</code>
                <p className="muted">
                  {dateLabel(o.date)} ·{" "}
                  {o.lines.reduce((a, l) => a + l.qty, 0) >= 10 ? "Bulk order" : "Individual order"}{" "}
                  · {o.customer}
                </p>
              </div>
              <span className={`pill ${o.status === "Cancelled" ? "peach" : "mint"}`}>
                {o.status}
              </span>
            </div>
            {o.lines.map((l, i) => (
              <div className="order-product" key={i}>
                <ProductImage product={l} />
                <div>
                  <strong>{l.name}</strong>
                  <p>
                    {l.color} · {l.size} · Qty {l.qty}
                  </p>
                </div>
                <span>{money(l.qty * l.price)}</span>
              </div>
            ))}
            <div className="order-total">
              <span>
                Includes {money(o.shipping)} delivery
                {o.discount ? ` · ${money(o.discount)} bulk saving` : ""}
              </span>
              <strong>{money(o.total)}</strong>
            </div>
            <p className="muted">{o.address}</p>
            {o.status !== "Cancelled" && (
              <>
                <div className="order-actions">
                  {o.status !== "Delivered" && (
                    <button
                      className="button outline"
                      onClick={() => {
                        setOrders((old) =>
                          old.map((x) => (x.id === o.id ? { ...x, status: "Delivered" } : x)),
                        );
                        notify("Delivery simulated. You can now activate your tags.");
                      }}
                    >
                      Simulate receiving this order ✓
                    </button>
                  )}
                  <button
                    className="text-button"
                    onClick={() => {
                      const receipt = `FindMyPaw — DEMO RECEIPT\\n${o.id}\\n${o.customer}\\n${o.lines.map((l) => `${l.name} ${l.size} ${l.color} x ${l.qty}: ${money(l.price * l.qty)}`).join("\\n")}\\nDiscount: ${money(o.discount)}\\nDelivery: ${money(o.shipping)}\\nTotal: ${money(o.total)}\\nNo real payment or delivery.`;
                      downloadText(`FindMyPaw-${o.id}.txt`, receipt);
                    }}
                  >
                    Download demo receipt ↓
                  </button>
                </div>
                <details className="order-tags" open={o.tags.length <= 2}>
                  <summary>
                    {o.tags.length} unique {o.tags.length === 1 ? "tag" : "tags"} · Activation
                    details <span>+</span>
                  </summary>
                  {o.tags.map((t) => (
                    <div className="order-tag" key={t.id}>
                      <div>
                        <code>{t.id}</code>
                        <small>
                          Activation code: <b>{t.code}</b>
                        </small>
                        <span className={`pill ${t.petId !== null ? "mint" : "peach"}`}>
                          {t.petId !== null
                            ? `Linked to ${pets.find((p) => p.id === t.petId)?.name || "removed profile"}`
                            : "Not activated"}
                        </span>
                      </div>
                      <button
                        className="button outline"
                        disabled={t.petId !== null || o.status !== "Delivered"}
                        onClick={() => beginActivation(t)}
                      >
                        {t.petId !== null ? "Activated" : "Activate tag →"}
                      </button>
                    </div>
                  ))}
                  {o.status !== "Delivered" && (
                    <p className="fine-print">
                      Simulate receiving your order above to unlock activation.
                    </p>
                  )}
                </details>
              </>
            )}
          </section>
        ))}
        {!visible.length && (
          <Message
            title="A new adventure is waiting."
            text="No orders here just yet. Find their next everyday essential."
          >
            <button className="button primary" onClick={() => navigate("Collar store")}>
              Shop the collection →
            </button>
          </Message>
        )}
        <DemoNotice />
      </>
    );
  }
  function activateScreen() {
    const tag = orders.flatMap((o) => o.tags).find((t) => t.id === activated);
    const pet = pets.find((p) => p.id === tag?.petId);
    return (
      <>
        <Heading
          title="A little tag. A lifelong connection."
          text="Link their new collar to the emergency profile you already know and love."
        />
        <div className="commerce-two-column">
          <section className="panel activation-panel">
            {activated && tag ? (
              <>
                <span className="confirmation-check">✓</span>
                <h2>{pet?.name} is a little safer.</h2>
                <p className="muted">This unique tag is now connected to their pet profile.</p>
                <TagPreview value={tag.id} />
                <code className="activation-identity">{tag.id}</code>
                <span className="pill mint">Activated · {pet?.name}</span>
                <button
                  className="button primary full space-top"
                  onClick={() => onPreview(tag.petId!)}
                >
                  Simulate scanning this collar →
                </button>
                <button
                  className="button outline full space-top-sm"
                  onClick={() => navigate("My QR Tag")}
                >
                  View linked pet QR codes
                </button>
                <button
                  className="text-button space-top"
                  onClick={() => {
                    setActivated(null);
                    setActivation({ tagId: "", code: "", petId: "" });
                  }}
                >
                  Activate another collar →
                </button>
              </>
            ) : (
              <form onSubmit={activate}>
                <span className="eyebrow">LET’S MAKE IT THEIRS</span>
                <h2>Meet their new safety tag.</h2>
                <CField
                  label="Unique tag ID"
                  placeholder="Find this inside My orders"
                  value={activation.tagId}
                  onChange={(e) => setActivation({ ...activation, tagId: e.target.value })}
                  required
                />
                <CField
                  label="Activation code"
                  placeholder="Included with your collar"
                  value={activation.code}
                  onChange={(e) => setActivation({ ...activation, code: e.target.value })}
                  required
                />
                <label className="field">
                  <span>Link to a registered pet *</span>
                  <select
                    required
                    value={activation.petId}
                    onChange={(e) => setActivation({ ...activation, petId: e.target.value })}
                  >
                    <option value="">Choose your pet</option>
                    {pets.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
                {!pets.length && (
                  <p className="commerce-error">Add a pet in My pets before activating a collar.</p>
                )}
                {error && (
                  <p className="commerce-error" role="alert">
                    {error}
                  </p>
                )}
                <button className="button primary full" disabled={!pets.length}>
                  Activate & link collar →
                </button>
              </form>
            )}
          </section>
          <section className="activation-help">
            <span className="eyebrow">THREE LITTLE STEPS</span>
            <h2>
              Ready for whatever
              <br />
              the day brings.
            </h2>
            <ol>
              <li>
                <b>Find their tag ID & code</b>
                <p>Open a delivered order or use the details included with their collar.</p>
              </li>
              <li>
                <b>Choose their pet profile</b>
                <p>Health details, allergies, and your secure contact journey stay connected.</p>
              </li>
              <li>
                <b>Clip it on. Head out.</b>
                <p>Each collar has its own identity. One tag, one pet, one way back home.</p>
              </li>
            </ol>
            <button className="button outline" onClick={() => navigate("My orders")}>
              Find my tag details →
            </button>
            <p className="fine-print">
              Want to try it now? A delivered demo collar is waiting in the Pet owner’s My orders.
              Code: PAW-2026.
            </p>
          </section>
        </div>
        {linkedTagPanel()}
        <DemoNotice>
          Activation and QR scan journeys are local simulations. Tag IDs are unique per collar; QR
          illustrations are not production-scannable codes.
        </DemoNotice>
      </>
    );
  }
  function plansScreen(business = false) {
    const businessView = business || vendor;
    const eligible = businessView ? vendor : role !== "Finder" && role !== "Admin";
    return (
      <>
        <Heading
          eyebrow={
            businessView ? "GROW WITH THE FINDMYPAW COMMUNITY" : "A LITTLE MORE CARE, EVERY DAY"
          }
          title={
            businessView
              ? "Good for your business. Better for their pets."
              : "Their wellbeing, with a little extra."
          }
          text={
            businessView
              ? "Meaningful connections, simple tools, and a place in a caring community."
              : "Start with the essentials. Add a little more support when you need it."
          }
        />
        <div className="membership-current panel">
          <span className="square-icon mint">
            <Symbol>✓</Symbol>
          </span>
          <div>
            <span className="eyebrow">YOUR CURRENT {vendor ? "BUSINESS " : ""}PLAN</span>
            <h2>
              {vendor && !hasAccess ? "Community preview" : current.plan}{" "}
              <span className={`pill ${expired ? "peach" : "mint"}`}>
                {expired ? "Expired" : current.status}
              </span>
            </h2>
            <p>
              {current.expires
                ? `${current.status === "Cancels at expiry" ? "Access until" : "Expiry"} ${dateLabel(current.expires)} · ${current.cycle === "yearly" ? "Yearly" : "Monthly"} billing`
                : "No expiry. No card required."}
            </p>
          </div>
          {hasAccess && (
            <div className="membership-actions">
              <button className="button outline" onClick={() => openDialog({ type: "subscribe" })}>
                Renew
              </button>
              <button className="text-button" onClick={() => openDialog({ type: "cancel" })}>
                {current.status === "Cancels at expiry" ? "Resume membership" : "Cancel membership"}
              </button>
            </div>
          )}
        </div>
        <div className="plan-cycle">
          <div className="tabs">
            <button
              className={cycle === "monthly" ? "active" : ""}
              onClick={() => setCycle("monthly")}
            >
              Monthly
            </button>
            <button
              className={cycle === "yearly" ? "active" : ""}
              onClick={() => setCycle("yearly")}
            >
              Yearly <span>Save 16.7%</span>
            </button>
          </div>
          <p>Simple pricing. In PKR. No surprise demo charges.</p>
        </div>
        <div className="plan-grid">
          {businessView ? (
            <>
              {businessPlanCard(
                "Clinic Partner",
                config.clinic,
                [
                  "Verified clinic discovery profile",
                  "Appointment management & secure messaging",
                  "Owner-authorized medical notes",
                  "Clinic hours, services & images",
                ],
                "Veterinarian",
              )}
              {businessPlanCard(
                "Shop Partner",
                config.shop,
                [
                  "Shop & grooming discovery profile",
                  "Services, products, prices & stock",
                  "Booking requests & customer messages",
                  "Business hours & product images",
                ],
                "Shop / Groomer",
              )}
            </>
          ) : (
            <>
              <section className="plan-card">
                <span className="eyebrow">THE EVERYDAY ESSENTIALS</span>
                <h2>Basic</h2>
                <p>A safer start for every pet.</p>
                <div className="plan-price">
                  Free <small>forever</small>
                </div>
                <ul>
                  {[
                    "Unique QR identification",
                    "In-app scan alerts",
                    "Illustrative scan history & maps",
                    "Limited care chatbot · 5 prompts/month",
                    "Emergency pet profile & secure contact",
                  ].map((f) => (
                    <li key={f}>
                      <span>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  className="button outline full"
                  disabled={!isPaid}
                  onClick={() => openDialog({ type: "cancel" })}
                >
                  {!isPaid ? "Your current plan" : "Switch to Basic at expiry"}
                </button>
              </section>
              <section className="plan-card featured">
                <span className="recommended">A LITTLE EXTRA PEACE OF MIND</span>
                <span className="eyebrow">FOR THEIR WHOLE WELLBEING</span>
                <h2>Premium</h2>
                <p>More guidance. A little less worry.</p>
                <div className="plan-price">
                  {money(config.owner * (cycle === "yearly" ? 10 : 1))}
                  <small>/{cycle === "yearly" ? "year" : "month"}</small>
                </div>
                {cycle === "yearly" && (
                  <p className="annual-note">
                    {money((config.owner * 10) / 12)}/month equivalent · billed yearly
                  </p>
                )}
                <ul>
                  {[
                    "Everything in Basic",
                    "AI pet-care guidance",
                    "Personalized diet recommendations",
                    "SMS scan & Lost Mode alerts",
                    "Unlimited care chatbot access",
                  ].map((f) => (
                    <li key={f}>
                      <span>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  className="button primary full"
                  disabled={!eligible}
                  onClick={() => openDialog({ type: "subscribe" })}
                >
                  {hasAccess ? "Renew Premium" : expired ? "Renew Premium" : "Subscribe to Premium"}{" "}
                  →
                </button>
                <small className="plan-footnote">Proposed monthly range: PKR 300–500</small>
              </section>
            </>
          )}
        </div>
        {businessView && (
          <section className="panel commissions">
            <span className="eyebrow">CLEAR PRICING. SHARED GROWTH.</span>
            <h2>A small fee for new opportunities.</h2>
            <div>
              <article>
                <strong>{config.booking}%</strong>
                <h3>Booking commission</h3>
                <p>
                  On completed platform bookings, in addition to your plan. A PKR 2,000 booking
                  would incur {money((2000 * config.booking) / 100)}.
                </p>
              </article>
              <article>
                <strong>{config.food}%</strong>
                <h3>Food-order commission</h3>
                <p>
                  On completed food orders through the platform. A PKR 1,000 food order would incur{" "}
                  {money((1000 * config.food) / 100)}.
                </p>
              </article>
              <article>
                <strong>0%</strong>
                <h3>Collar purchase fee</h3>
                <p>
                  No vendor commission on collars you buy from FindMyPaw. Automatic bulk savings
                  still apply.
                </p>
              </article>
            </div>
            <p className="fine-print">
              Commission figures are proposals, configurable by admin. No commissions are collected
              and no vendor food-order payment integration is connected in this demo.
            </p>
          </section>
        )}
        {businessView && (
          <div className="vendor-access panel">
            <div>
              <h2>
                {hasAccess
                  ? "Your business workspace is ready."
                  : "Take a look around your business workspace."}
              </h2>
              <p>
                {hasAccess
                  ? `Access active until ${dateLabel(current.expires!)}.`
                  : "Explore existing tools for free in demo preview. A paid partner plan would enable live business access."}
              </p>
            </div>
            <button
              className="button outline"
              onClick={() => {
                if (vendor) navigate("Overview");
                else
                  notify(
                    "Switch to Veterinarian or Shop / Groomer in the role menu to preview their dashboard.",
                  );
              }}
            >
              {hasAccess ? "Open vendor dashboard" : "Preview vendor dashboard"} →
            </button>
          </div>
        )}
        {!eligible && (
          <DemoNotice>
            {businessView
              ? "Switch to Veterinarian or Shop / Groomer to subscribe to the matching partner plan."
              : "Switch to Pet owner to try an owner subscription."}
          </DemoNotice>
        )}
        <details className="membership-faq">
          <summary>
            What happens when I cancel? <span>+</span>
          </summary>
          <p>
            Your paid features remain available until the expiry date, then your account returns to
            the free tier. Your pet profiles and QR identification remain yours. This demo preserves
            all existing screens and provides preview access rather than enforcing live feature
            limits.
          </p>
        </details>
        <DemoNotice>
          Subscription payments are simulated. AI, diet advice, maps, and SMS are demo features, not
          live integrations. Renewal is manual; no automatic charges occur. Admin can configure
          prices.
        </DemoNotice>
      </>
    );
  }
  function businessPlanCard(name: string, price: number, features: string[], forRole: string) {
    const selected = role === forRole;
    return (
      <section className={`plan-card ${selected ? "featured" : ""}`}>
        {selected && <span className="recommended">BUILT FOR YOUR BUSINESS</span>}
        <span className="eyebrow">A PARTNER IN BETTER PET CARE</span>
        <h2>{name}</h2>
        <p>
          {forRole === "Veterinarian"
            ? "For the people keeping them healthy."
            : "For the places making their tails wag."}
        </p>
        <div className="plan-price">
          {money(price * (cycle === "yearly" ? 10 : 1))}
          <small>/{cycle === "yearly" ? "year" : "month"}</small>
        </div>
        {cycle === "yearly" && (
          <p className="annual-note">{money((price * 10) / 12)}/month equivalent · billed yearly</p>
        )}
        <ul>
          {features.map((f) => (
            <li key={f}>
              <span>✓</span>
              {f}
            </li>
          ))}
        </ul>
        <button
          className={`button ${selected ? "primary" : "outline"} full`}
          onClick={() =>
            selected
              ? openDialog({ type: "subscribe" })
              : notify(`Switch to ${forRole} using the role selector to choose this plan.`)
          }
        >
          {selected
            ? hasAccess
              ? "Renew partner plan"
              : "Subscribe to partner plan"
            : `For ${forRole === "Veterinarian" ? "veterinary clinics" : "pet shops"}`}{" "}
          →
        </button>
        <small className="plan-footnote">Proposed monthly range: PKR 2,000–5,000</small>
      </section>
    );
  }
  function admin() {
    if (role !== "Admin")
      return (
        <Message
          title="This little corner is for administrators."
          text="Switch to Admin using the role selector to manage commerce."
        />
      );
    const tabs = [
      "Overview",
      "Products",
      "Inventory",
      "Orders",
      "Customers",
      "Owner plans",
      "Vendor plans",
      "Subscriptions",
      "Payments",
    ];
    const customers = Array.from(new Map(orders.map((o) => [o.email, o])).values());
    return (
      <>
        <Heading
          eyebrow="FINDMYPAW BUSINESS MANAGEMENT"
          title="A thoughtful business. A safer community."
          text="Products, people, and the little numbers that keep it all connected."
        />
        <div className="commerce-admin-tabs tabs">
          {tabs.map((t) => (
            <button
              className={adminTab === t ? "active" : ""}
              onClick={() => {
                setAdminTab(t);
                setError("");
              }}
              key={t}
            >
              {t}
            </button>
          ))}
        </div>
        {adminTab === "Overview" && (
          <>
            <div className="stats-grid">
              {[
                [
                  "Collar revenue",
                  money(
                    orders.filter((o) => o.status !== "Cancelled").reduce((a, o) => a + o.total, 0),
                  ),
                ],
                ["Orders", String(orders.length)],
                ["Collars in stock", String(products.reduce((a, p) => a + p.stock, 0))],
                [
                  "Paid subscriptions",
                  String(Object.values(subscriptions).filter((s) => s.plan !== "Basic").length),
                ],
              ].map(([label, value]) => (
                <div className="stat-card" key={label}>
                  <span className="stat-label">{label}</span>
                  <strong className="commerce-stat-value">{value}</strong>
                  <span className="stat-detail">Demo session only</span>
                </div>
              ))}
            </div>
            <div className="commerce-admin-quick">
              <section className="panel">
                <h2>Every collar is a connection home.</h2>
                <p className="muted">
                  Keep the collection fresh, stock up for new adventures, and help owners activate
                  their tags.
                </p>
                <button
                  className="button outline space-top"
                  onClick={() => setAdminTab("Products")}
                >
                  Manage the collection →
                </button>
              </section>
              <section className="panel">
                <h2>A sustainable little ecosystem.</h2>
                <p className="muted">
                  Revenue comes from physical collars, owner Premium, vendor plans, and proposed
                  booking & food-order commissions.
                </p>
                <button
                  className="button outline space-top"
                  onClick={() => setAdminTab("Vendor plans")}
                >
                  Manage pricing & commissions →
                </button>
              </section>
            </div>
          </>
        )}
        {(adminTab === "Products" || adminTab === "Inventory") && (
          <section className="panel">
            <div className="section-heading">
              <h2>
                {adminTab === "Products"
                  ? "The collar collection"
                  : "Inventory across all variants"}
              </h2>
              <button className="button primary" onClick={() => openDialog({ type: "edit" })}>
                + Add product
              </button>
            </div>
            <p className="muted">
              Stock is pooled per collar design across its sizes and colors. Paid orders deduct
              stock immediately.
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Available stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>
                        {p.name}
                        <small className="table-subline">
                          {p.sizes.join(", ")} · {p.colors.join(", ")}
                        </small>
                      </td>
                      <td>{money(p.price)}</td>
                      <td>
                        <span className={`pill ${p.stock < 10 ? "peach" : "mint"}`}>
                          {p.stock} collars
                        </span>
                      </td>
                      <td>{p.active ? "Published" : "Archived"}</td>
                      <td>
                        <div className="inline-actions">
                          <button
                            className="text-button"
                            onClick={() => openDialog({ type: "edit", product: p })}
                          >
                            Edit
                          </button>
                          <button
                            className="text-button"
                            onClick={() => {
                              setProducts((old) =>
                                old.map((x) => (x.id === p.id ? { ...x, active: !x.active } : x)),
                              );
                              notify(
                                p.active
                                  ? "Product archived from the store."
                                  : "Product published.",
                              );
                            }}
                          >
                            {p.active ? "Archive" : "Publish"}
                          </button>
                          <button
                            className="text-button danger-text"
                            onClick={() => openDialog({ type: "remove", product: p })}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {adminTab === "Orders" && (
          <section className="panel">
            <div className="section-heading">
              <h2>Individual & bulk orders</h2>
              <select
                className="commerce-select"
                aria-label="Order type filter"
                value={orderFilter}
                onChange={(e) => setOrderFilter(e.target.value)}
              >
                {["All", "Individual", "Bulk"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Order / Customer</th>
                    <th>Type / Quantity</th>
                    <th>Total</th>
                    <th>Fulfillment</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders
                    .filter(
                      (o) =>
                        orderFilter === "All" ||
                        (orderFilter === "Bulk"
                          ? o.lines.reduce((a, l) => a + l.qty, 0) >= 10
                          : o.lines.reduce((a, l) => a + l.qty, 0) < 10),
                    )
                    .map((o) => (
                      <tr key={o.id}>
                        <td>
                          <code title={o.id}>{o.id.slice(0, 16)}</code>
                          <small className="table-subline">
                            {o.customer} · {o.role}
                          </small>
                          <details>
                            <summary>Delivery & items</summary>
                            <p className="admin-order-details">
                              {o.email}
                              <br />
                              {o.address}
                              <br />
                              {o.lines
                                .map((l) => `${l.name} · ${l.color} · ${l.size} × ${l.qty}`)
                                .join("; ")}
                            </p>
                          </details>
                        </td>
                        <td>
                          {o.lines.reduce((a, l) => a + l.qty, 0) >= 10 ? "Bulk" : "Individual"} ·{" "}
                          {o.lines.reduce((a, l) => a + l.qty, 0)}
                        </td>
                        <td>{money(o.total)}</td>
                        <td>
                          <span className={`pill ${o.status === "Cancelled" ? "peach" : "mint"}`}>
                            {o.status}
                          </span>
                        </td>
                        <td>
                          {o.status !== "Cancelled" && (
                            <div className="inline-actions">
                              <select
                                className="commerce-select"
                                aria-label={`Fulfillment for ${o.id}`}
                                value={o.status}
                                onChange={(e) => {
                                  setOrders((old) =>
                                    old.map((x) =>
                                      x.id === o.id ? { ...x, status: e.target.value } : x,
                                    ),
                                  );
                                  notify("Demo fulfillment updated.");
                                }}
                              >
                                <option>Processing</option>
                                <option>Shipped</option>
                                <option>Delivered</option>
                              </select>
                              <button
                                className="text-button danger-text"
                                disabled={o.tags.some((t) => t.petId !== null)}
                                onClick={() => setPendingRefund(o.id)}
                              >
                                Cancel & refund
                              </button>
                            </div>
                          )}
                          {o.tags.some((t) => t.petId !== null) && (
                            <small className="table-subline">
                              Activated tags cannot be refunded.
                            </small>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {adminTab === "Customers" && (
          <section className="panel table-wrap">
            <h2>Your connected customers</h2>
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email / Role</th>
                  <th>Orders</th>
                  <th>Spend</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.email}>
                    <td>{c.customer}</td>
                    <td>
                      {c.email}
                      <small className="table-subline">{c.role}</small>
                    </td>
                    <td>{orders.filter((o) => o.email === c.email).length}</td>
                    <td>
                      {money(
                        orders
                          .filter((o) => o.email === c.email && o.status !== "Cancelled")
                          .reduce((a, o) => a + o.total, 0),
                      )}
                    </td>
                    <td>
                      <button
                        className="text-button"
                        onClick={() => openDialog({ type: "customer", customer: c })}
                      >
                        Edit contact
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="fine-print">
              Customers appear automatically when they place an order. This demo contains no real
              customer accounts.
            </p>
          </section>
        )}
        {(adminTab === "Owner plans" || adminTab === "Vendor plans") && (
          <section className="panel config-panel">
            <h2>
              {adminTab === "Owner plans"
                ? "Owner plan pricing"
                : "Partner plans & platform commissions"}
            </h2>
            <p className="muted">
              Changes apply to new purchases and renewals. Existing paid periods are not repriced.
            </p>
            <form
              key={adminTab}
              onSubmit={(e) => {
                e.preventDefault();
                const d = new FormData(e.currentTarget);
                setConfig((old) =>
                  adminTab === "Owner plans"
                    ? { ...old, owner: Number(d.get("owner")) }
                    : {
                        ...old,
                        clinic: Number(d.get("clinic")),
                        shop: Number(d.get("shop")),
                        booking: Number(d.get("booking")),
                        food: Number(d.get("food")),
                      },
                );
                notify("Pricing updated across the demo store and plan pages.");
              }}
            >
              {adminTab === "Owner plans" ? (
                <>
                  <div className="fixed-free-plan">
                    <strong>Basic · Free</strong>
                    <p>QR identification, in-app scan alerts, demo maps & limited chatbot.</p>
                  </div>
                  <CField
                    label="Premium monthly price (PKR)"
                    name="owner"
                    type="number"
                    min="1"
                    max="100000"
                    defaultValue={config.owner}
                    required
                  />
                  <p className="fine-print">
                    Proposed range: PKR 300–500/month. Includes AI guidance, diet recommendations &
                    SMS alerts.
                  </p>
                </>
              ) : (
                <div className="form-grid">
                  <CField
                    label="Clinic Partner monthly (PKR)"
                    name="clinic"
                    type="number"
                    min="1"
                    max="1000000"
                    defaultValue={config.clinic}
                    required
                  />
                  <CField
                    label="Shop Partner monthly (PKR)"
                    name="shop"
                    type="number"
                    min="1"
                    max="1000000"
                    defaultValue={config.shop}
                    required
                  />
                  <CField
                    label="Booking commission (%)"
                    name="booking"
                    type="number"
                    min="0"
                    max="100"
                    step=".1"
                    defaultValue={config.booking}
                    required
                  />
                  <CField
                    label="Food-order commission (%)"
                    name="food"
                    type="number"
                    min="0"
                    max="100"
                    step=".1"
                    defaultValue={config.food}
                    required
                  />
                </div>
              )}
              <p className="fine-print">
                Annual price = 10 × monthly price (two months free). Partner proposed range: PKR
                2,000–5,000/month. No live billing integration.
              </p>
              <button className="button primary space-top">Save pricing ✓</button>
            </form>
          </section>
        )}
        {adminTab === "Subscriptions" && (
          <section className="panel table-wrap">
            <h2>Memberships & renewals</h2>
            <table>
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Plan / Cycle</th>
                  <th>Status</th>
                  <th>Expiry</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(subscriptions).map(([key, s]) => (
                  <tr key={key}>
                    <td>
                      {roleCustomer(key)}
                      <small className="table-subline">{key}</small>
                    </td>
                    <td>
                      {s.plan} · {s.cycle}
                    </td>
                    <td>
                      <span className="pill mint">{s.status}</span>
                    </td>
                    <td>{s.expires ? dateLabel(s.expires) : "No expiry"}</td>
                    <td>
                      <button
                        className="text-button"
                        disabled={s.plan === "Basic"}
                        onClick={() => {
                          setSubscriptions((old) => ({
                            ...old,
                            [key]: {
                              ...s,
                              status: s.status === "Active" ? "Cancels at expiry" : "Active",
                            },
                          }));
                          notify("Subscription renewal status updated. No real billing changes.");
                        }}
                      >
                        {s.status === "Active" ? "Cancel at expiry" : "Resume"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!Object.keys(subscriptions).length && (
              <Message
                title="Room to grow, together."
                text="Owner and vendor subscriptions will appear here after a successful demo subscription."
              />
            )}
          </section>
        )}
        {adminTab === "Payments" && (
          <section className="panel table-wrap">
            <h2>Demo payment ledger</h2>
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer / Type</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <code title={p.id}>{p.id.slice(0, 16)}</code>
                      <small className="table-subline" title={p.reference}>
                        {p.reference.slice(0, 24)}
                      </small>
                    </td>
                    <td>
                      {p.customer}
                      <small className="table-subline">{p.type}</small>
                    </td>
                    <td>{money(p.amount)}</td>
                    <td>
                      <span className={`pill ${p.status === "Paid" ? "mint" : "peach"}`}>
                        {p.status}
                      </span>
                    </td>
                    <td>{dateLabel(p.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
        <DemoNotice>
          Admin changes update this shared demo session. All revenue, payments, fulfillment, and
          customer data shown here are simulated.
        </DemoNotice>
        {pendingRefund && (
          <div className="modal-backdrop">
            <section
              className="modal"
              role="dialog"
              aria-modal="true"
              aria-label="Cancel and refund order"
            >
              <div className="modal-inner">
                <h2>Cancel this little delivery?</h2>
                <p className="muted">
                  The order will be cancelled, stock restored, and a simulated refund added to the
                  payment ledger. No actual refund is issued. This cannot be undone.
                </p>
                <div className="modal-actions">
                  <button className="button outline" onClick={() => setPendingRefund(null)}>
                    Keep order
                  </button>
                  <button
                    className="button danger"
                    onClick={() => {
                      const o = orders.find((x) => x.id === pendingRefund);
                      if (o && o.status !== "Cancelled") {
                        setOrders((old) =>
                          old.map((x) => (x.id === o.id ? { ...x, status: "Cancelled" } : x)),
                        );
                        setProducts((old) =>
                          old.map((p) => ({
                            ...p,
                            stock:
                              p.stock +
                              o.lines
                                .filter((l) => l.productId === p.id)
                                .reduce((a, l) => a + l.qty, 0),
                          })),
                        );
                        recordPayment(o.id, "Order refund", -o.total, "Refunded", o.customer);
                        notify("Order cancelled, stock restored, and demo refund recorded.");
                      }
                      setPendingRefund(null);
                    }}
                  >
                    Cancel & demo refund
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}
      </>
    );
  }
  function commerceDialog() {
    if (!dialog) return null;
    const p = dialog.product;
    return (
      <div
        className="modal-backdrop"
        onClick={(e) => {
          if (e.target === e.currentTarget && !busy) setDialog(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape" && !busy) setDialog(null);
        }}
      >
        <section
          className={`modal commerce-dialog ${dialog.type === "product" ? "product-dialog" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={p?.name || "Membership details"}
        >
          <button
            className="modal-close icon-button"
            aria-label="Close dialog"
            disabled={busy}
            onClick={() => setDialog(null)}
          >
            ×
          </button>
          {dialog.type === "product" && p && (
            <>
              <ProductImage product={p} />
              <div className="modal-inner">
                <span className="eyebrow">A LITTLE CONNECTION HOME</span>
                <h2>{p.name}</h2>
                <p className="muted">{p.subtitle}</p>
                <strong className="detail-price">{money(p.price)}</strong>
                <p className="product-detail-text">
                  Soft, adjustable woven webbing with a secure buckle and an attached waterproof QR
                  tag. Every collar includes its own unique tag identity and a free Basic safety
                  profile. No battery or GPS tracker included.
                </p>
                <div className="variant-label">
                  Color <strong>{color}</strong>
                </div>
                <div className="color-options">
                  {p.colors.map((c) => (
                    <button
                      className={color === c ? "selected" : ""}
                      key={c}
                      aria-label={c}
                      aria-pressed={color === c}
                      onClick={() => setColor(c)}
                    >
                      <i style={{ background: colorHex(c) }} />
                      {c}
                    </button>
                  ))}
                </div>
                <div className="variant-label">
                  Size <small>Measure their neck; leave room for two fingers.</small>
                </div>
                <div className="size-options">
                  {p.sizes.map((s) => (
                    <button
                      key={s}
                      aria-pressed={size === s}
                      className={size === s ? "selected" : ""}
                      onClick={() => setSize(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <details className="size-guide">
                  <summary>Size guide +</summary>
                  <p>
                    XS: 18–25 cm · S: 25–35 cm · M: 30–45 cm · L: 40–55 cm · XL: 50–65 cm. Fit
                    varies by pet; check regularly.
                  </p>
                </details>
                <div className="product-quantity">
                  <CField
                    label="Quantity"
                    type="number"
                    min="1"
                    max={Math.min(p.stock, 100) || 1}
                    value={qty}
                    onChange={(e) => setQty(Number(e.target.value))}
                  />
                  <span className={`pill ${p.stock ? "mint" : "peach"}`}>
                    {p.stock ? `${p.stock} in stock · all variants` : "Sold out"}
                  </span>
                </div>
                {qty >= 10 && (
                  <p className="saving">Bulk savings apply in your bag. Mix & match any design.</p>
                )}
                {error && (
                  <p className="commerce-error" role="alert">
                    {error}
                  </p>
                )}
                <button
                  className="button primary full"
                  disabled={!p.stock}
                  onClick={() => addToCart(p)}
                >
                  {p.stock
                    ? `Add to bag · ${money(p.price * Math.max(0, qty))}`
                    : "Temporarily unavailable"}{" "}
                  →
                </button>
                <p className="fine-print">
                  Photographs illustrate each design’s primary color; alternate colors are shown as
                  swatches. Demo catalog, not an actual physical offer.
                </p>
              </div>
            </>
          )}
          {dialog.type === "edit" && (
            <div className="modal-inner">
              <h2>{p ? "A little collection update." : "Make room for a new essential."}</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const d = new FormData(e.currentTarget);
                  const sizes = String(d.get("sizes"))
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
                  const colors = String(d.get("colors"))
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
                  if (!sizes.length || !colors.length) {
                    setError("Add at least one size and color.");
                    return;
                  }
                  const next: Product = {
                    id: p?.id || id("COL"),
                    name: String(d.get("name")).trim(),
                    subtitle: String(d.get("subtitle")),
                    price: Number(d.get("price")),
                    stock: Number(d.get("stock")),
                    image: Number(d.get("image")),
                    sizes,
                    colors,
                    active: p?.active ?? true,
                  };
                  setProducts((old) =>
                    p ? old.map((x) => (x.id === p.id ? next : x)) : [...old, next],
                  );
                  setDialog(null);
                  notify("Product and inventory updated.");
                }}
              >
                <CField label="Product name" name="name" required defaultValue={p?.name} />
                <CField
                  label="Short description"
                  name="subtitle"
                  required
                  defaultValue={p?.subtitle}
                />
                <div className="form-grid">
                  <CField
                    label="Price (PKR)"
                    name="price"
                    type="number"
                    min="1"
                    max="1000000"
                    required
                    defaultValue={p?.price}
                  />
                  <CField
                    label="Available stock (all variants)"
                    name="stock"
                    type="number"
                    min="0"
                    max="10000"
                    step="1"
                    required
                    defaultValue={p?.stock ?? 0}
                  />
                </div>
                <CField
                  label="Sizes (comma separated)"
                  name="sizes"
                  required
                  defaultValue={p?.sizes.join(", ") || "S, M, L"}
                />
                <CField
                  label="Colors (comma separated)"
                  name="colors"
                  required
                  defaultValue={p?.colors.join(", ") || "Forest teal"}
                />
                <label className="field">
                  <span>Catalog photo</span>
                  <select name="image" defaultValue={p?.image ?? 0}>
                    <option value="0">Everyday · teal</option>
                    <option value="1">Little Explorer · terracotta</option>
                    <option value="2">Trail Companion · sage</option>
                  </select>
                </label>
                {error && <p className="commerce-error">{error}</p>}
                <div className="modal-actions">
                  <button className="button outline" type="button" onClick={() => setDialog(null)}>
                    Cancel
                  </button>
                  <button className="button primary">Save product ✓</button>
                </div>
              </form>
            </div>
          )}
          {dialog.type === "customer" && dialog.customer && (
            <div className="modal-inner">
              <h2>A little contact update.</h2>
              <p className="muted">
                Updates this customer’s contact details across their orders. Payment records remain
                unchanged as a historical ledger.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  const email = String(data.get("email")).trim();
                  const name = String(data.get("name")).trim();
                  if (!name) {
                    setError("Please enter a customer name.");
                    return;
                  }
                  if (orders.some((o) => o.email === email && o.email !== dialog.customer!.email)) {
                    setError(
                      "That email belongs to another demo customer. Choose a different email.",
                    );
                    return;
                  }
                  setOrders((old) =>
                    old.map((o) =>
                      o.email === dialog.customer!.email ? { ...o, customer: name, email } : o,
                    ),
                  );
                  setDialog(null);
                  notify("Customer contact details updated across their orders.");
                }}
              >
                <CField
                  label="Customer name"
                  name="name"
                  required
                  defaultValue={dialog.customer.customer}
                />
                <CField
                  label="Email address"
                  name="email"
                  type="email"
                  required
                  defaultValue={dialog.customer.email}
                />
                {error && (
                  <p className="commerce-error" role="alert">
                    {error}
                  </p>
                )}
                <div className="modal-actions">
                  <button className="button outline" type="button" onClick={() => setDialog(null)}>
                    Cancel
                  </button>
                  <button className="button primary">Save contact ✓</button>
                </div>
              </form>
            </div>
          )}
          {dialog.type === "remove" && p && (
            <div className="modal-inner">
              <h2>Remove {p.name}?</h2>
              <p className="muted">
                This removes the product from the store and any current cart. Historical orders and
                their unique tag identities are kept.
              </p>
              <div className="modal-actions">
                <button className="button outline" onClick={() => setDialog(null)}>
                  Keep product
                </button>
                <button
                  className="button danger"
                  onClick={() => {
                    setProducts((old) => old.filter((x) => x.id !== p.id));
                    setCart((old) => old.filter((x) => x.productId !== p.id));
                    setDialog(null);
                    notify("Product removed; historical orders preserved.");
                  }}
                >
                  Delete product
                </button>
              </div>
            </div>
          )}
          {dialog.type === "subscribe" && (
            <div className="modal-inner">
              <span className="eyebrow">A LITTLE MORE PEACE OF MIND</span>
              <h2>{hasAccess ? "Keep the good care going." : `Say hello to ${planName}.`}</h2>
              <p className="muted">
                {cycle === "yearly" ? "One year" : "One month"} of {planName} · {money(planPrice)}.{" "}
                {hasAccess
                  ? "Your new period will be added after your current expiry."
                  : "Your membership starts after successful demo payment."}
              </p>
              <div className="tabs wide-tabs">
                <button
                  disabled={busy}
                  className={cycle === "monthly" ? "active" : ""}
                  onClick={() => setCycle("monthly")}
                >
                  Monthly
                </button>
                <button
                  disabled={busy}
                  className={cycle === "yearly" ? "active" : ""}
                  onClick={() => setCycle("yearly")}
                >
                  Yearly · 2 months free
                </button>
              </div>
              <DemoNotice>
                No card details needed. No real money is collected. This is a manual demo renewal,
                not an automatic recurring payment.
              </DemoNotice>
              {paymentChoices()}
              {error && (
                <p className="commerce-error" role="alert">
                  {error}
                </p>
              )}
              <button className="button primary full" disabled={busy} onClick={buySubscription}>
                {busy
                  ? "Processing demo payment…"
                  : `Confirm demo ${hasAccess ? "renewal" : "subscription"} · ${money(planPrice)}`}
              </button>
            </div>
          )}
          {dialog.type === "cancel" && (
            <div className="modal-inner">
              <h2>
                {current.status === "Cancels at expiry"
                  ? "A little more care, continued."
                  : "Less extras. The same love."}
              </h2>
              <p className="muted">
                {current.status === "Cancels at expiry"
                  ? "Resume your membership status. No payment is taken and your expiry date stays the same."
                  : `Your paid access remains until ${current.expires ? dateLabel(current.expires) : "the end of your current period"}. After that, you return to ${vendor ? "Community preview" : "Basic"} without losing pet profiles or QR identification. No automatic charges occur in this demo.`}
              </p>
              <div className="modal-actions">
                <button className="button outline" onClick={() => setDialog(null)}>
                  Go back
                </button>
                <button
                  className="button primary"
                  onClick={() => {
                    setSubscriptions((old) => ({
                      ...old,
                      [subscriptionKey]: {
                        ...current,
                        status:
                          current.status === "Cancels at expiry" ? "Active" : "Cancels at expiry",
                      },
                    }));
                    setDialog(null);
                    notify(
                      current.status === "Cancels at expiry"
                        ? "Membership resumed."
                        : "Membership set to cancel at expiry. Your pets stay protected.",
                    );
                  }}
                >
                  {current.status === "Cancels at expiry"
                    ? "Resume membership"
                    : "Confirm cancellation"}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }
  function render(page: string) {
    let content: ReactNode;
    if (page === "Shop" || page === "Collar store") content = store();
    else if (page === "Cart") content = cartScreen();
    else if (page === "Checkout") content = checkout();
    else if (page === "My orders") content = ordersScreen();
    else if (page === "Activate a collar") content = activateScreen();
    else if (page === "Plans & membership" || page === "Business plans")
      content = plansScreen(page === "Business plans");
    else if (page === "Commerce admin") content = admin();
    else return null;
    return (
      <div className="commerce">
        {content}
        {commerceDialog()}
      </div>
    );
  }
  return { render, cartQty, linkedTagPanel, linkedTags, hasAccess };
}
function colorHex(color: string) {
  const palette: Record<string, string> = {
    "Forest teal": "#237568",
    Midnight: "#37423e",
    Terracotta: "#b86b4b",
    Sand: "#d7bc93",
    Sage: "#85937b",
  };
  return palette[color] || "#a5bba6";
}
function downloadText(name: string, content: string) {
  const url = URL.createObjectURL(
    new Blob([content.split("\\n").join("\n")], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
function TagPreview({ value }: { value: string }) {
  // An identity-dependent illustration, deliberately not presented as a production QR.
  const seed =
    Array.from(value).reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return (
    <svg
      className="commerce-tag-qr"
      viewBox="0 0 116 116"
      role="img"
      aria-label={`Demo QR illustration for unique tag ${value}`}
    >
      <rect width="116" height="116" rx="8" fill="white" />
      {Array.from({ length: 625 }, (_, i) => {
        const x = i % 25,
          y = Math.floor(i / 25);
        if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) return null;
        const random = (Math.imul(seed ^ (i + 1), 2654435761) ^ (seed >>> (i % 16))) >>> 0;
        return random % 3 === 0 ? (
          <rect key={i} x={8 + x * 4} y={8 + y * 4} width="4" height="4" fill="#167c70" />
        ) : null;
      })}
      {[
        [8, 8],
        [80, 8],
        [8, 80],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="28" height="28" rx="3" fill="#167c70" />
          <rect x={x + 4} y={y + 4} width="20" height="20" fill="white" />
          <rect x={x + 8} y={y + 8} width="12" height="12" fill="#167c70" />
        </g>
      ))}
    </svg>
  );
}
