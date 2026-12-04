
"use client";

import { useEffect, useRef, useState } from "react";

const PRICE = 120000;
const TITLE = "Thirty Years of Impact";

export default function PublicationsPage() {
  const [quantity, setQuantity] = useState(1);
  const [email, setEmail] = useState("");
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
          `Payment confirmed. ${data.quantity} ${
            data.quantity === 1 ? "copy" : "copies"
          } ordered. Reference: ${data.reference}`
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
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/publications/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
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
          <div className="book-stage">
            <img
              className="book-cover"
              src="/Front%20cover.png"
              alt="ECAD Architects — Thirty Years of Impact, 1995–2025 book cover"
            />
          </div>
          <p className="image-caption">
            ECAD Architects · Commemorative Edition · 1995–2025
          </p>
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
            A commemorative volume celebrating three decades
            of people, places and practice — documenting the
            work, ideas and enduring contribution of ECAD
            Architects.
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

          <p className="note">
            Secure online payment powered by Paystack.
            All prices are in Nigerian Naira.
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

      <section className="inside">
        <div className="inside-heading">
          <div>
            <p className="eyebrow">A LOOK INSIDE</p>
            <h2>People. Places. Practice.</h2>
            <p className="inside-intro">
              A selection of pages from the commemorative volume.
            </p>
          </div>
        </div>

        <div className="spread-grid">
          <figure className="spread spread-wide">
            <img
              src="/Foreword%20spread.png"
              alt="Open publication showing the foreword and architectural photography"
              loading="lazy"
            />
            <figcaption>Foreword · A practice takes root</figcaption>
          </figure>
          <figure className="spread">
            <img
              src="/Life%20%26%20Place%20spread.png"
              alt="Life and Place section opener with a Lagos aerial photograph"
              loading="lazy"
            />
            <figcaption>Life &amp; Place · Culture, community, hospitality and living</figcaption>
          </figure>
          <figure className="spread">
            <img
              src="/Koko%20Beach%20spread.png"
              alt="Koko Beach and Resorts project spread"
              loading="lazy"
            />
            <figcaption>Koko Beach &amp; Resorts</figcaption>
          </figure>
          <figure className="spread">
            <img
              src="/Fifth%20Chukker%20spread.png"
              alt="The Fifth Chukker Access Bank UNICEF School project spread"
              loading="lazy"
            />
            <figcaption>The Fifth Chukker Access Bank UNICEF School</figcaption>
          </figure>
          <figure className="spread spread-back">
            <img
              src="/Back%20cover.png"
              alt="Back cover of ECAD Architects — Thirty Years of Impact"
              loading="lazy"
            />
            <figcaption>Publication details · Back cover</figcaption>
          </figure>
        </div>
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

            <label htmlFor="customer-email">
              Email address
            </label>
            <input
              id="customer-email"
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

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

        .book-stage {
          min-height: 580px;
          background: #e8e8e8;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 40px;
        }

        .book-cover {
          display: block;
          width: min(100%, 620px);
          max-height: 620px;
          object-fit: contain;
          filter: drop-shadow(18px 22px 24px #0002);
        }

        .image-caption {
          font-size: 10px;
          color: #777;
          text-align: center;
          margin-top: 12px;
        }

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

        .note, .secure-note {
          font-size: 11px;
          color: #777;
          line-height: 1.7;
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

        .inside {
          padding: 80px 6%;
          background: #f7f7f5;
        }

        .inside-heading {
          display: flex;
          justify-content: space-between;
          align-items: end;
          margin-bottom: 35px;
        }

        .inside h2 {
          margin-bottom: 10px;
        }

        .inside-intro {
          color: #666;
          font-size: 14px;
          line-height: 1.7;
        }

        .spread-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 28px;
          align-items: start;
        }

        .spread {
          margin: 0;
          min-width: 0;
        }

        .spread-wide {
          grid-column: 1 / -1;
        }

        .spread img {
          display: block;
          width: 100%;
          height: auto;
          background: #e9e9e7;
        }

        .spread figcaption {
          color: #666;
          font-size: 11px;
          line-height: 1.6;
          padding-top: 10px;
          letter-spacing: .03em;
        }

        .spread-back {
          max-width: 720px;
        }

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

        .cart input {
          width: 100%;
          padding: 14px;
          border: 1px solid #ccc;
          font-size: 14px;
          margin-bottom: 20px;
        }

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

          .book-stage {
            min-height: 440px;
            padding: 25px;
          }

          .book-cover {
            width: min(100%, 480px);
            max-height: 500px;
          }

          .details {
            padding: 0;
          }

          .intro, .inside {
            padding: 55px 7%;
          }

          .spread-grid {
            grid-template-columns: 1fr;
            gap: 22px;
          }

          .spread-wide {
            grid-column: auto;
          }

          .bottom {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </main>
  );
}
