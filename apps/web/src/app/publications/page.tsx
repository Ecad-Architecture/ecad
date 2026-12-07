
"use client";

import { useEffect, useRef, useState } from "react";

const PRICE = 150000;
const TITLE = "Thirty Years of Impact";

export default function PublicationsPage() {
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState("/Front%20cover.png");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("Nigeria");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [paymentResult, setPaymentResult] = useState("");
  const verified = useRef(false);

  const total = quantity * PRICE;

  const money = (amount: number) =>
    new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reference = params.get("reference") || params.get("trxref");

    if (!reference || verified.current) return;

    verified.current = true;

    async function verifyPayment() {
      try {
        const response = await fetch("/api/publications/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          setPaymentResult("failed");
          setMessage(
            data.message || "We could not verify your payment."
          );
          return;
        }

        setPaymentResult("success");
        setMessage(
          `Your publication payment is confirmed for ${data.quantity} ${
            data.quantity === 1 ? "copy" : "copies"
          }. ECAD will contact you separately with your DHL delivery quotation and payment instructions. Order reference: ${data.reference}`
        );

        window.history.replaceState(
          {},
          "",
          window.location.pathname
        );
      } catch {
        setPaymentResult("failed");
        setMessage(
          "We could not verify your payment. Please contact ECAD with your payment reference."
        );
      }
    }

    verifyPayment();
  }, []);

  async function checkout() {
    if (!fullName.trim()) {
      setMessage("Please enter your full name.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage("Please enter a valid email address.");
      return;
    }
    if (!phone.trim() || phone.trim().length < 7) {
      setMessage("Please enter a valid phone number.");
      return;
    }
    if (!country.trim() || !state.trim() || !city.trim() || !address.trim()) {
      setMessage("Please complete your delivery address.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/publications/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
          },
          delivery: {
            country: country.trim(),
            state: state.trim(),
            city: city.trim(),
            address: address.trim(),
            notes: deliveryNotes.trim(),
          },
          quantity,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.authorization_url) {
        throw new Error(
          data.message || "Unable to start payment."
        );
      }

      window.location.assign(data.authorization_url);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Payment could not be started. Please try again."
      );
      setLoading(false);
    }
  }

  return (
    <main className="publication-page">
      <div className="breadcrumb">
        <a href="/">ECAD Architects</a> / Publications /
        Thirty Years of Impact
      </div>

      {paymentResult && (
        <div
          className={`payment-notice ${
            paymentResult === "success" ? "success" : "failed"
          }`}
          role="status"
        >
          <strong>
            {paymentResult === "success"
              ? "Payment successful"
              : "Payment not confirmed"}
          </strong>
          <p>{message}</p>
        </div>
      )}

      <section className="product">
        <div className="visual">
          <div className="hero-image">
            <img
              className="book-cover"
              src={selectedImage}
              alt="ECAD Architects — Thirty Years of Impact, 1995–2025 publication preview"
            />
          </div>
          <div className="gallery" aria-label="Publication image gallery">
            {[
              { src: "/Front%20cover.png", alt: "Front cover" },
              { src: "/Back%20cover.png", alt: "Back cover" },
              { src: "/Foreword%20spread.png", alt: "Foreword spread" },
              { src: "/Life%20%26%20Place%20spread.png", alt: "Life and Place spread" },
              { src: "/Koko%20Beach%20spread.png", alt: "Koko Beach spread" },
              { src: "/Fifth%20Chukker%20spread.png", alt: "Fifth Chukker spread" },
            ].map((item) => (
              <button
                key={item.src}
                type="button"
                aria-label={`View ${item.alt}`}
                aria-pressed={selectedImage === item.src}
                className={selectedImage === item.src ? "selected" : ""}
                onClick={() => setSelectedImage(item.src)}
              >
                <img src={item.src} alt={item.alt} />
              </button>
            ))}
          </div>
        </div>

        <aside className="details">
          <p className="eyebrow">
            ECAD ARCHITECTS · COMMEMORATIVE PUBLICATION
          </p>

          <h1>{TITLE}</h1>

          <p className="tagline">
            THREE+ DECADES OF DEFINING SKYLINES.
            <br />
            <span>TIMELESS. BOUNDLESS.</span>
          </p>

          <p className="sub">
            Architecture in Nigeria · 1995–2025
          </p>

          <p className="description">
            A commemorative volume celebrating three decades of people, places and practice
            <br />
            documenting the work, ideas and enduring contribution of ECAD Architects.
          </p>

          <div className="price">
            {money(PRICE)}
            <span>/ copy</span>
          </div>

          <div className="purchase">
            <div className="quantity">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() =>
                  setQuantity((q) => Math.max(1, q - 1))
                }
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity((q) => Math.min(100, q + 1))
                }
              >
                +
              </button>
            </div>

            <button
              className="primary-button"
              type="button"
              onClick={() => {
                setCartOpen(true);
                setMessage("");
              }}
            >
              Add to Cart
            </button>
          </div>

          <a
            className="inquire"
            href="mailto:info@ecadarchitects.com?subject=ECAD%20Publication%20Purchase%20Enquiry"
          >
            Inquire to Purchase ↗
          </a>
          <p className="note">
            ₦150,000 per copy. DHL delivery is quoted and paid separately by the buyer after the publication order is confirmed.
          </p>

          <div className="meta">
            <strong>Publication</strong>
            <span>{TITLE}</span>
          </div>
          <div className="meta">
            <strong>Practice</strong>
            <span>ECAD Architects</span>
          </div>
          <div className="meta">
            <strong>Period</strong>
            <span>1995–2025</span>
          </div>
          <div className="details-description">
            A considered record of the practice: its projects, collaborators, milestones and
            the architectural work that has shaped its journey across three decades.
          </div>
        </aside>
      </section>

      <section className="intro">
        <p className="eyebrow">THE PUBLICATION</p>
        <h2>Three decades, documented.</h2>
        <p>
          From the first ideas to buildings realised across
          Nigeria, this publication brings together the people,
          places and practice behind ECAD Architects. It is
          both a record of work and a reflection on a continuing
          architectural journey.
        </p>
      </section>

      <section className="spreads" aria-label="Inside the publication">
        <div className="spreadhead">
          <div>
            <p className="eyebrow">A LOOK INSIDE</p>
            <h2>Life &amp; Place</h2>
            <p className="spread-subtitle">Culture, Community, Hospitality and Living</p>
          </div>
        </div>
        <figure className="life-spread">
          <img
            src="/Life%20%26%20Place%20spread.png"
            alt="Life and Place publication spread featuring a Lagos aerial photograph"
            loading="lazy"
          />
        </figure>
      </section>

      <section className="bottom">
        <div>
          <h2>Own a piece of ECAD's history.</h2>
          <p>Order your copy of the commemorative publication.</p>
        </div>
        <button
          className="bottom-button"
          onClick={() => setCartOpen(true)}
        >
          View Cart
        </button>
      </section>

      {cartOpen && (
        <div
          className="overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCartOpen(false);
          }}
        >
          <section
            className="cart"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
          >
            <div className="cart-header">
              <h2 id="cart-title">Your Cart</h2>
              <button
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
              >
                ×
              </button>
            </div>

            <div className="cart-item">
              <img
                className="mini-book"
                src="/Front%20cover.png"
                alt=""
              />
              <div>
                <strong>{TITLE}</strong>
                <p>{money(PRICE)} × {quantity}</p>
                <button
                  className="remove"
                  onClick={() => {
                    setQuantity(1);
                    setCartOpen(false);
                  }}
                >
                  Remove
                </button>
              </div>
            </div>

            <div className="cart-total">
              <span>Subtotal</span>
              <strong>{money(total)}</strong>
            </div>

            <div className="checkout-section">
              <h3>Customer information</h3>
              <label htmlFor="customer-name">Full name</label>
              <input
                id="customer-name"
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength={120}
                required
              />

              <label htmlFor="customer-email">Email address</label>
              <input
                id="customer-email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={254}
                required
              />

              <label htmlFor="customer-phone">Phone number</label>
              <input
                id="customer-phone"
                type="tel"
                autoComplete="tel"
                placeholder="e.g. 08012345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={30}
                required
              />
            </div>

            <div className="checkout-section">
              <h3>Delivery address</h3>
              <label htmlFor="delivery-country">Country</label>
              <input
                id="delivery-country"
                type="text"
                autoComplete="country-name"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                maxLength={80}
                required
              />

              <div className="address-grid">
                <div>
                  <label htmlFor="delivery-state">State</label>
                  <input
                    id="delivery-state"
                    type="text"
                    autoComplete="address-level1"
                    placeholder="State"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    maxLength={100}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="delivery-city">City</label>
                  <input
                    id="delivery-city"
                    type="text"
                    autoComplete="address-level2"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    maxLength={100}
                    required
                  />
                </div>
              </div>

              <label htmlFor="delivery-address">Street address / delivery location</label>
              <textarea
                id="delivery-address"
                autoComplete="street-address"
                placeholder="House number, street, estate or landmark"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                maxLength={500}
                rows={3}
                required
              />

              <label htmlFor="delivery-notes">Delivery instructions (optional)</label>
              <textarea
                id="delivery-notes"
                placeholder="Any directions that will help the courier"
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                maxLength={500}
                rows={2}
              />
            </div>

            <div className="delivery-quote">
              <div>
                <strong>DHL Express delivery</strong>
                <p>Delivery is not included in this payment. ECAD will obtain a DHL quotation for your address and send you a separate delivery payment request before dispatch.</p>
              </div>
              <strong>Paid separately</strong>
            </div>

            <div className="cart-total">
              <span>Publication payment today</span>
              <strong>{money(total)}</strong>
            </div>

            {message && (
              <p className="error-message" role="alert">
                {message}
              </p>
            )}

            <button
              className="primary-button checkout"
              type="button"
              disabled={loading}
              onClick={checkout}
            >
              {loading ? "Connecting to Paystack..." : "Proceed to Payment"}
            </button>

            <p className="secure-note">
              Secure payment processing by Paystack.
            </p>
          </section>
        </div>
      )}

      <style jsx>{`
        .publication-page {
          color: #232323;
          background: #fff;
          font-family: inherit;
        }

        .breadcrumb {
          padding: 22px 4.5%;
          color: #777;
          font-size: 11px;
          letter-spacing: .1em;
          text-transform: uppercase;
        }

        .breadcrumb a:hover {
          color: #1a7b34;
        }

        .product {
          display: grid;
          grid-template-columns: 1.08fr .92fr;
          gap: 4%;
          padding: 12px 4.5% 75px;
          align-items: start;
        }

        .hero-image {
          min-height: 580px;
          background: #e8e8e8;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 5%;
          overflow: hidden;
        }

        .book-cover {
          display: block;
          width: min(72%, 560px);
          max-height: 550px;
          object-fit: contain;
          box-shadow: 0 24px 48px #0003;
        }

        .gallery {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          margin-top: 12px;
        }

        .gallery button {
          border: 0;
          padding: 6px;
          background: #e8e8e8;
          cursor: pointer;
          aspect-ratio: 1.35;
          overflow: hidden;
        }

        .gallery button.selected { outline: 1px solid #1a7b34; outline-offset: -1px; }
        .gallery img { width: 100%; height: 100%; object-fit: contain; display: block; transition: transform .3s; }
        .gallery button:hover img { transform: scale(1.04); }

        .details {
          padding: 5px 10px;
        }

        .eyebrow {
          color: #1a7b34;
          font-size: 10px;
          letter-spacing: .18em;
          font-weight: 700;
          margin-bottom: 20px;
        }

        h1 {
          font-size: clamp(36px, 4vw, 55px);
          line-height: 1.05;
          font-weight: 500;
          letter-spacing: -.05em;
          margin: 0 0 20px;
        }

        .tagline {
          font-size: 12px;
          line-height: 1.8;
          letter-spacing: .13em;
          font-weight: 700;
        }

        .tagline span {
          color: #1a7b34;
        }

        .sub {
          color: #666;
          font-size: 14px;
          margin-top: 25px;
        }

        .description {
          font-size: 14px;
          color: #666;
          line-height: 1.9;
          margin: 20px 0;
        }

        .price {
          font-size: 25px;
          font-weight: 600;
          margin: 28px 0 20px;
        }

        .price span {
          font-size: 13px;
          font-weight: 400;
          color: #777;
          margin-left: 7px;
        }

        .purchase {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .quantity {
          display: flex;
          align-items: center;
          height: 52px;
          border: 1px solid #ccc;
        }

        .quantity button {
          width: 42px;
          height: 50px;
          border: 0;
          background: transparent;
          font-size: 22px;
          cursor: pointer;
        }

        .quantity span {
          min-width: 25px;
          text-align: center;
        }

        .primary-button {
          background: #1a7b34;
          color: white;
          border: 1px solid #1a7b34;
          padding: 16px 24px;
          font-size: 11px;
          letter-spacing: .12em;
          font-weight: 700;
          cursor: pointer;
        }

        .primary-button:hover {
          background: #145e28;
        }

        .primary-button:disabled {
          opacity: .6;
          cursor: wait;
        }

        .inquire {
          display: inline-block;
          color: inherit;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .07em;
          border-bottom: 1px solid #232323;
          padding-bottom: 4px;
          margin-top: 15px;
        }

        .note, .secure-note {
          font-size: 11px;
          color: #777;
          line-height: 1.65;
          margin: 15px 0 30px;
        }

        .meta {
          border-top: 1px solid #ddd;
          padding: 17px 0;
          display: grid;
          grid-template-columns: 125px 1fr;
          font-size: 13px;
        }

        .intro {
          background: #f7f7f5;
          padding: 75px 8%;
        }

        .intro h2, .inside h2 {
          font-size: clamp(30px, 4vw, 48px);
          font-weight: 500;
          letter-spacing: -.04em;
          margin: 12px 0 20px;
        }

        .intro p:last-child {
          max-width: 760px;
          color: #666;
          font-size: 15px;
          line-height: 1.9;
        }

        .spreads {
          padding: 75px 4.5%;
          background: #fff;
        }

        .spreadhead { margin-bottom: 25px; }
        .spreads h2 {
          font-size: 36px;
          font-weight: 500;
          letter-spacing: -.04em;
          margin: 0 0 5px;
        }
        .spread-subtitle { color: #666; font-size: 12px; margin: 0; }
        .life-spread { margin: 0; background: #f1f1ef; padding: 12px; }
        .life-spread img { display: block; width: 100%; height: auto; }

        .bottom {
          background: #232323;
          color: white;
          padding: 55px 5%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
        }

        .bottom h2 {
          font-size: 32px;
          font-weight: 500;
          margin: 0 0 10px;
        }

        .bottom p {
          color: #ccc;
          font-size: 13px;
        }

        .bottom-button {
          padding: 17px 25px;
          border: 0;
          background: #fff684;
          color: #232323;
          font-weight: 700;
          cursor: pointer;
        }

        .overlay {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: #0007;
          display: flex;
          justify-content: flex-end;
        }

        .cart {
          background: white;
          width: min(460px, 100%);
          height: 100%;
          padding: 30px;
          overflow-y: auto;
        }

        .cart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #ddd;
          padding-bottom: 20px;
        }

        .cart-header h2 {
          font-size: 26px;
          font-weight: 500;
        }

        .cart-header button {
          background: none;
          border: 0;
          font-size: 28px;
          cursor: pointer;
        }

        .cart-item {
          display: flex;
          gap: 20px;
          padding: 25px 0;
          border-bottom: 1px solid #ddd;
        }

        .mini-book {
          width: 85px;
          height: 110px;
          object-fit: cover;
          object-position: center;
          background: #202b25;
        }

        .cart-item p {
          color: #777;
          font-size: 13px;
        }

        .remove {
          border: 0;
          background: none;
          text-decoration: underline;
          cursor: pointer;
        }

        .cart-total {
          display: flex;
          justify-content: space-between;
          padding: 25px 0;
          margin-bottom: 15px;
          border-bottom: 1px solid #ddd;
        }

        .cart label {
          display: block;
          font-size: 13px;
          margin-bottom: 9px;
        }

        .cart input, .cart textarea {
          width: 100%;
          padding: 14px;
          border: 1px solid #ccc;
          border-radius: 0;
          font: inherit;
          font-size: 14px;
          margin-bottom: 16px;
          background: #fff;
          color: #232323;
        }

        .cart textarea { resize: vertical; }
        .checkout-section { padding: 18px 0 8px; border-bottom: 1px solid #e2e2e2; }
        .checkout-section h3 { font-size: 16px; font-weight: 600; margin: 0 0 16px; }
        .address-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .delivery-quote { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; padding: 20px 0; border-bottom: 1px solid #ddd; font-size: 13px; }
        .delivery-quote p { color: #777; line-height: 1.5; margin: 7px 0 0; max-width: 240px; }
        .delivery-quote > strong { white-space: nowrap; font-size: 12px; }
        .checkout-section label { display: block; font-size: 12px; margin-bottom: 7px; }
        .checkout-section input, .checkout-section textarea { margin-bottom: 16px; }

        .checkout {
          width: 100%;
        }

        .error-message {
          color: #b42318;
          font-size: 13px;
          line-height: 1.6;
        }

        .payment-notice {
          margin: 20px 4.5%;
          padding: 20px;
          border: 1px solid #ddd;
          font-size: 14px;
          line-height: 1.7;
        }

        .success {
          background: #f0f8f1;
          border-color: #1a7b34;
        }

        .failed {
          background: #fff4f2;
          border-color: #b42318;
        }

        @media(max-width: 800px) {
          .product {
            grid-template-columns: 1fr;
            padding: 10px 5% 55px;
            gap: 35px;
          }

          .hero-image {
            min-height: 430px;
            padding: 5%;
          }

          .book-cover {
            width: min(76%, 420px);
            max-height: 420px;
          }

          .spreads { padding: 55px 5%; }
          .spreads h2 { font-size: 30px; }

          .details {
            padding: 0;
          }

          .intro { padding: 55px 7%; }
          .spreads { padding: 55px 5%; }

          .bottom {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </main>
  );
}
