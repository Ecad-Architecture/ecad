
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const PUBLICATION_TITLE = "Thirty Years of Impact";
const PRICE_NGN = 120000;

export async function POST(request: NextRequest) {
  try {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!secretKey) {
      console.error("PAYSTACK_SECRET_KEY is not configured.");

      return NextResponse.json(
        { success: false, message: "Payment service is unavailable." },
        { status: 503 }
      );
    }

    const body = await request.json();

    const email = String(body.email ?? "").trim().toLowerCase();
    const quantity = Number(body.quantity);

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid email or order quantity." },
        { status: 400 }
      );
    }

    // Calculate the amount on the server, not from the browser.
    const amount = PRICE_NGN * quantity * 100;

    const reference = `ECAD-PUB-${crypto.randomUUID()}`;

    const response = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
  email,
  amount,
  currency: "NGN",
  reference,
  callback_url: new URL("/publications", request.url).toString(),
  metadata: {
            publication: PUBLICATION_TITLE,
            quantity,
            unit_price: PRICE_NGN,
          },
        }),
        cache: "no-store",
      }
    );

    const result = await response.json();

    if (!response.ok || !result.status) {
      console.error("Paystack initialization failed:", result.message);

      return NextResponse.json(
        { success: false, message: "Unable to initialize payment." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      authorization_url: result.data.authorization_url,
      access_code: result.data.access_code,
      reference: result.data.reference,
    });
  } catch (error) {
    console.error("Payment initialization error:", error);

    return NextResponse.json(
      { success: false, message: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
