import { createEffect, createMemo, createResource, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { Car, CartItem, createOrder, fetchCars } from './api';

const formatMileage = (value: number) => new Intl.NumberFormat('en-US').format(value);
const formatUsd = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(cents / 100);
const galleryImages = (car: Car) => car.imageUrls?.length ? car.imageUrls : [car.imageUrl];

const heroCutouts: Record<string, string> = {
  'ferrari-458-spider-2025': '/cars/ferrari-hero-transparent.png',
  'audi-rs6-avant-2025': '/cars/hero/audi-rs6.png',
  'bmw-m4-competition-2025': '/cars/hero/bmw-m4.png',
  'nissan-gt-r-premium-2024': '/cars/hero/nissan-gtr.png',
  'ford-mustang-dark-horse-2024': '/cars/hero/ford-mustang.png',
  'toyota-gr-supra-2024': '/cars/hero/toyota-gr-supra-v3.png',
  'honda-civic-type-r-2024': '/cars/hero/honda-civic-type-r-v2.png',
  'mazda-miata-rf-club-2024': '/cars/hero/mazda-mx5.png',
  'porsche-911-carrera-2023': '/cars/hero/porsche-911.png'
};

const heroImageUrl = (car: Car) => heroCutouts[car.slug] || car.imageUrl;
const hasHeroCutout = (car: Car) => Boolean(heroCutouts[car.slug]);

function installButtonTickSounds() {
  const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return () => undefined;

  let context: AudioContext | null = null;

  const playTick = (event: PointerEvent) => {
    const target = event.target instanceof Element ? event.target.closest('button') as HTMLButtonElement | null : null;
    if (!target || target.disabled || target.getAttribute('aria-disabled') === 'true') return;

    context ||= new AudioContextCtor();
    if (context.state === 'suspended') void context.resume();

    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(980, now);
    oscillator.frequency.exponentialRampToValueAtTime(560, now + 0.045);
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(420, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.055);
  };

  document.addEventListener('pointerdown', playTick, { capture: true });
  return () => document.removeEventListener('pointerdown', playTick, { capture: true });
}

function App() {
  const [query, setQuery] = createSignal('');
  const [make, setMake] = createSignal('');
  const [bodyType, setBodyType] = createSignal('');
  const [drivetrain, setDrivetrain] = createSignal('');
  const [stock, setStock] = createSignal('in');
  const [heroIndex, setHeroIndex] = createSignal(0);
  const [selected, setSelected] = createSignal<Car | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = createSignal(0);
  const [cart, setCart] = createSignal<CartItem[]>([]);
  const [orderOpen, setOrderOpen] = createSignal(false);
  const [confirmedOrder, setConfirmedOrder] = createSignal<{ id: string; total: string } | null>(null);
  const [name, setName] = createSignal('');
  const [email, setEmail] = createSignal('');
  const [phone, setPhone] = createSignal('');
  const [paymentToken, setPaymentToken] = createSignal('approve');
  const [checkoutState, setCheckoutState] = createSignal<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [checkoutMessage, setCheckoutMessage] = createSignal('');

  const params = createMemo(() => ({
    q: query(),
    make: make(),
    bodyType: bodyType(),
    drivetrain: drivetrain(),
    stock: stock(),
    limit: '24'
  }));
  const [inventory, { refetch }] = createResource(params, fetchCars);

  const cars = createMemo(() => inventory()?.cars || []);
  const heroCar = createMemo(() => cars()[heroIndex() % Math.max(cars().length, 1)]);
  const subtotal = createMemo(() => cart().reduce((sum, item) => sum + item.car.price.cents * item.quantity, 0));
  const subtotalDisplay = createMemo(() => formatUsd(subtotal()));
  const cartCount = createMemo(() => cart().reduce((sum, item) => sum + item.quantity, 0));
  const monthlyDisplay = createMemo(() => heroCar() ? formatUsd(Math.round(heroCar()!.price.cents / 48)) : '$0');

  onMount(() => {
    const cleanupTicks = installButtonTickSounds();
    onCleanup(cleanupTicks);
  });

  createEffect(() => {
    selected()?.slug;
    setSelectedImageIndex(0);
  });

  const addToCart = (car: Car) => {
    if (car.stock <= 0) return;
    setCart((items) => {
      const existing = items.find((item) => item.car.id === car.id);
      if (existing) return items.map((item) => item.car.id === car.id ? { ...item, quantity: Math.min(item.quantity + 1, car.stock) } : item);
      return [...items, { car, quantity: 1 }];
    });
    setConfirmedOrder(null);
    setCheckoutState('idle');
    setCheckoutMessage('');
    setOrderOpen(true);
  };

  const updateQuantity = (carId: number, delta: number) => {
    setCart((items) => items.flatMap((item) => {
      if (item.car.id !== carId) return item;
      const next = item.quantity + delta;
      if (next <= 0) return [];
      return { ...item, quantity: Math.min(next, item.car.stock) };
    }));
  };

  const nextHero = (direction: 1 | -1) => {
    const total = cars().length || 1;
    setHeroIndex((current) => (current + direction + total) % total);
  };

  const submitCheckout = async () => {
    setCheckoutState('loading');
    setCheckoutMessage('');
    try {
      const response = await createOrder({
        customer: { name: name(), email: email(), phone: phone() },
        items: cart().map((item) => ({ carId: item.car.id, quantity: item.quantity })),
        payment: { testToken: paymentToken() }
      }, crypto.randomUUID());
      setCheckoutState('success');
      setConfirmedOrder({ id: response.orderId, total: response.total.display });
      setCheckoutMessage(`Reservation ${response.orderId.slice(0, 8)} confirmed. We will contact you with next steps.`);
      setCart([]);
      refetch();
    } catch (error) {
      setCheckoutState('error');
      setCheckoutMessage(error instanceof Error ? error.message : 'Checkout failed');
    }
  };

  createEffect(() => {
    if (heroIndex() >= cars().length && cars().length > 0) setHeroIndex(0);
  });

  return (
    <main>
      <nav class="nav-shell" aria-label="Main navigation">
        <a class="brand" href="#top">RPM ATELIER</a>
        <div class="nav-links">
          <a href="#inventory">Vehicles</a>
          <a href="#services">Services</a>
          <button type="button" class="nav-button" onClick={() => heroCar() && setSelected(heroCar()!)}>View car</button>
          <button type="button" class="cart-circle" onClick={() => setOrderOpen(true)} aria-label={`Open order page with ${cartCount()} items`}>{cartCount()}</button>
        </div>
      </nav>

      <section id="top" class="hero-product">
        <div class="hero-title reveal">
          <span>{heroCar() ? `${heroCar()!.year} ${heroCar()!.make} ${heroCar()!.trim}` : 'RPM Atelier'}</span>
          <h1>{heroCar() ? heroCar()!.model : 'Cars'}</h1>
        </div>

        <button class="hero-arrow hero-arrow-left" type="button" onClick={() => nextHero(-1)} aria-label="Previous vehicle" />
        <button class="hero-arrow hero-arrow-right" type="button" onClick={() => nextHero(1)} aria-label="Next vehicle" />

        <Show when={heroCar()}>{(car) => (
          <div class="hero-stage hero-photo-stage reveal" classList={{ cutout: hasHeroCutout(car()) }}>
            <img src={heroImageUrl(car())} alt={`${car().year} ${car().make} ${car().model}`} />
          </div>
        )}</Show>

        <Show when={heroCar()}>{(car) => (
          <div class="hero-bottom reveal">
            <div class="hero-price"><span class="availability" /> <strong>{car().price.display}</strong><span>or {monthlyDisplay()}/Month</span></div>
            <button class="order-button" type="button" onClick={() => setSelected(car())}><span>View product</span><i /></button>
          </div>
        )}</Show>
      </section>

      <section id="inventory" class="inventory section-shell">
        <div class="section-heading reveal">
          <h2>Inventory</h2>
          <p>Find the right vehicle quickly with focused filters. Results stay compact so the catalog can grow without making the page endless.</p>
        </div>

        <div class="filters reveal" role="search">
          <label>
            <span>Search</span>
            <input value={query()} onInput={(event) => setQuery(event.currentTarget.value)} placeholder="BMW, Type R, wagon" />
          </label>
          <label>
            <span>Make</span>
            <select value={make()} onChange={(event) => setMake(event.currentTarget.value)}>
              <option value="">All makes</option>
              <For each={inventory()?.facets.makes || []}>{(facet) => <option value={facet.make}>{facet.make}</option>}</For>
            </select>
          </label>
          <label>
            <span>Body</span>
            <select value={bodyType()} onChange={(event) => setBodyType(event.currentTarget.value)}>
              <option value="">All bodies</option>
              <For each={inventory()?.facets.bodyTypes || []}>{(facet) => <option value={facet.bodyType}>{facet.bodyType}</option>}</For>
            </select>
          </label>
          <label>
            <span>Drive</span>
            <select value={drivetrain()} onChange={(event) => setDrivetrain(event.currentTarget.value)}>
              <option value="">All drivetrains</option>
              <For each={inventory()?.facets.drivetrains || []}>{(facet) => <option value={facet.drivetrain}>{facet.drivetrain}</option>}</For>
            </select>
          </label>
          <label>
            <span>Stock</span>
            <select value={stock()} onChange={(event) => setStock(event.currentTarget.value)}>
              <option value="in">Available</option>
              <option value="low">Low stock</option>
              <option value="out">Sold out</option>
              <option value="">Any</option>
            </select>
          </label>
        </div>

        <Show when={!inventory.loading} fallback={<div class="status-panel">Loading inventory.</div>}>
          <Show when={cars().length > 0} fallback={<div class="status-panel">No cars match those filters. Clear one filter and scan again.</div>}>
            <div class="car-grid">
              <For each={cars()}>{(car) => (
                <article class="car-card reveal">
                  <button class="image-button" type="button" onClick={() => setSelected(car)} aria-label={`View ${car.year} ${car.make} ${car.model}`}>
                    <img src={car.imageUrl} alt={`${car.year} ${car.make} ${car.model}`} loading="lazy" />
                  </button>
                  <div class="car-copy">
                    <p>{car.year} {car.drivetrain} {formatMileage(car.mileage)} mi</p>
                    <h3>{car.make} {car.model}</h3>
                    <div><span>{car.trim}</span><strong>{car.price.display}</strong></div>
                  </div>
                </article>
              )}</For>
            </div>
          </Show>
        </Show>
      </section>

      <section id="services" class="experiments section-shell reveal">
        <div>
          <h2>From search to keys.</h2>
          <p>Choose the car online. We coordinate inspection, reservation, paperwork, and delivery with clear status at every step.</p>
        </div>
        <div class="experiment-board">
          <article><strong>Verified inventory</strong><span>Every listing includes mileage, trim, drivetrain, stock, and inspection-ready vehicle details.</span></article>
          <article><strong>Secure reservation</strong><span>Reserve a vehicle online with a clear order total and confirmation record.</span></article>
          <article><strong>Delivery ready</strong><span>Reserve the car now and coordinate pickup or transport after confirmation.</span></article>
        </div>
      </section>

      <footer class="footer section-shell">
        <span>RPM Atelier</span>
        <span>Curated performance vehicles with secure online ordering.</span>
      </footer>

      <Show when={selected()}>{(car) => (
        <section class="product-view" aria-label={`${car().make} ${car().model} product view`}>
          <header class="product-view-nav">
            <button class="plain-link" type="button" onClick={() => { setSelected(null); setOrderOpen(false); }}>Close</button>
            <strong>{car().make} {car().model}</strong>
            <button class="cart-circle" type="button" onClick={() => setOrderOpen(true)}>{cartCount()}</button>
          </header>
          <div class="product-name">
            <span>{car().year} {car().trim}</span>
            <h2>{car().model}</h2>
          </div>
          <div class="product-visual">
            <img class="product-main-image" src={galleryImages(car())[selectedImageIndex()] || car().imageUrl} alt={`${car().year} ${car().make} ${car().model}`} />
            <div class="product-gallery" aria-label={`${car().make} ${car().model} image gallery`}>
              <For each={galleryImages(car())}>{(image, index) => (
                <button
                  class={index() === selectedImageIndex() ? 'active' : ''}
                  type="button"
                  onClick={() => setSelectedImageIndex(index())}
                  aria-label={`View image ${index() + 1} of ${galleryImages(car()).length}`}
                >
                  <img src={image} alt="" loading="lazy" />
                </button>
              )}</For>
            </div>
          </div>
          <div class="product-bottom">
            <div class="product-price"><span class="availability" /><strong>{car().price.display}</strong><span>{car().stock} available</span></div>
            <div class="product-specs">
              <div><span>Drive</span><strong>{car().drivetrain}</strong></div>
              <div><span>Mileage</span><strong>{formatMileage(car().mileage)} mi</strong></div>
              <For each={Object.entries(car().specs).slice(0, 2)}>{([key, value]) => <div><span>{key}</span><strong>{value}</strong></div>}</For>
            </div>
            <button class="order-button" type="button" disabled={car().stock <= 0} onClick={() => addToCart(car())}><span>Order</span><i /></button>
          </div>
        </section>
      )}</Show>

      <Show when={orderOpen()}>
        <section class="order-page" aria-label="Order page" aria-live="polite">
          <header class="order-nav">
            <button type="button" class="plain-link" onClick={() => setOrderOpen(false)}>Close</button>
            <strong>Order</strong>
            <span>{cartCount()} item{cartCount() === 1 ? '' : 's'}</span>
          </header>

          <div class="order-hero">
            <span>Secure reservation</span>
            <h2>Complete your order.</h2>
            <p>Review the vehicle, enter your contact details, and reserve it. Inventory is updated immediately when the order is confirmed.</p>
          </div>

          <Show when={confirmedOrder()}>{(order) => (
            <div class="confirmation-layout">
              <div class="order-confirmation">
                <span class="confirmation-dot" />
                <p>Reservation confirmed</p>
                <h3>Order {order().id.slice(0, 8)}</h3>
                <div><span>Total</span><strong>{order().total}</strong></div>
                <p>We will contact you with inspection, paperwork, and delivery next steps.</p>
                <button class="order-button" type="button" onClick={() => { setConfirmedOrder(null); setCheckoutState('idle'); setCheckoutMessage(''); setOrderOpen(false); }}><span>Return to showroom</span><i /></button>
              </div>

              <aside class="showroom-map" aria-label="Route to showroom">
                <div class="map-head">
                  <span>Pickup route</span>
                  <strong>Path to showroom</strong>
                </div>
                <div class="map-canvas">
                  <span class="map-grid-line horizontal one" />
                  <span class="map-grid-line horizontal two" />
                  <span class="map-grid-line vertical one" />
                  <span class="map-grid-line vertical two" />
                  <svg viewBox="0 0 620 420" role="img" aria-label="Route from city drop point to RPM Atelier showroom">
                    <path class="map-road faint" d="M20 330 C130 250 170 258 238 200 C302 145 366 172 448 98 C503 48 555 45 604 58" />
                    <path class="map-road" d="M58 344 C142 290 170 278 236 224 C304 168 376 190 448 126 C506 74 552 78 590 86" />
                    <path class="map-route" d="M70 338 C154 292 186 276 250 224 C315 172 374 190 448 134 C504 92 544 92 578 92" />
                    <circle class="map-pin start" cx="70" cy="338" r="13" />
                    <circle class="map-pin end" cx="578" cy="92" r="16" />
                  </svg>
                  <div class="map-label start"><span>01</span><strong>City arrival</strong></div>
                  <div class="map-label mid"><span>12 min</span><strong>Inspection lane</strong></div>
                  <div class="map-label end"><span>02</span><strong>RPM Atelier</strong></div>
                </div>
                <div class="map-footer">
                  <div><span>Address</span><strong>88 Meridian Row, Showroom District</strong></div>
                  <div><span>Pickup window</span><strong>Today · 10:00–18:00</strong></div>
                </div>
              </aside>
            </div>
          )}</Show>

          <Show when={!confirmedOrder()}>
            <Show when={cart().length > 0} fallback={
              <div class="order-empty">
                <h3>No vehicles selected.</h3>
                <p>Add a car from the inventory or product page to start a reservation.</p>
                <button class="order-button" type="button" onClick={() => setOrderOpen(false)}><span>Browse inventory</span><i /></button>
              </div>
            }>
              <div class="order-layout">
                <section class="order-summary" aria-label="Order summary">
                  <div class="order-section-head"><span>01</span><strong>Vehicle summary</strong></div>
                  <div class="order-lines">
                    <For each={cart()}>{(item) => (
                      <article class="order-line">
                        <img src={item.car.imageUrl} alt={`${item.car.year} ${item.car.make} ${item.car.model}`} />
                        <div>
                          <span>{item.car.year} {item.car.trim}</span>
                          <strong>{item.car.make} {item.car.model}</strong>
                          <p>{item.car.drivetrain} · {formatMileage(item.car.mileage)} mi · {item.car.stock} available</p>
                        </div>
                        <div class="order-line-actions">
                          <strong>{item.car.price.display}</strong>
                          <div class="qty"><button type="button" onClick={() => updateQuantity(item.car.id, -1)}>-</button><span>{item.quantity}</span><button type="button" onClick={() => updateQuantity(item.car.id, 1)}>+</button></div>
                        </div>
                      </article>
                    )}</For>
                  </div>
                  <div class="order-total"><span>Total due</span><strong>{subtotalDisplay()}</strong></div>
                </section>

                <form class="order-form" onSubmit={(event) => { event.preventDefault(); submitCheckout(); }}>
                  <div class="order-section-head"><span>02</span><strong>Contact details</strong></div>
                  <label><span>Name</span><input required value={name()} placeholder="Your name" onInput={(event) => setName(event.currentTarget.value)} /></label>
                  <label><span>Email</span><input required type="email" value={email()} placeholder="you@example.com" onInput={(event) => setEmail(event.currentTarget.value)} /></label>
                  <label><span>Phone</span><input required value={phone()} placeholder="Best contact number" onInput={(event) => setPhone(event.currentTarget.value)} /></label>
                  <div class="order-assurance">
                    <strong>Reservation terms</strong>
                    <p>Your selected vehicle is reserved when the order is confirmed. Stock is checked again during submission to avoid double-selling.</p>
                  </div>
                  <button class="order-button full" disabled={checkoutState() === 'loading'} type="submit"><span>{checkoutState() === 'loading' ? 'Processing' : `Reserve ${subtotalDisplay()}`}</span><i /></button>
                  <Show when={checkoutMessage()}><p class={`checkout-message ${checkoutState()}`}>{checkoutMessage()}</p></Show>
                </form>
              </div>
            </Show>
          </Show>
        </section>
      </Show>
    </main>
  );
}

export default App;
