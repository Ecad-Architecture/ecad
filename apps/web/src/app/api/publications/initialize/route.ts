
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const PUBLICATION_TITLE = "Thirty Years of Impact";
const PRICE_NGN = 150000;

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

    const customer = body.customer ?? {};
    const delivery = body.delivery ?? {};
    const fullName = String(customer.fullName ?? "").trim();
    const email = String(customer.email ?? "").trim().toLowerCase();
    const phone = String(customer.phone ?? "").trim();
    const country = String(delivery.country ?? "").trim();
    const state = String(delivery.state ?? "").trim();
    const city = String(delivery.city ?? "").trim();
    const address = String(delivery.address ?? "").trim();
    const notes = String(delivery.notes ?? "").trim();
    const quantity = Number(body.quantity);

    if (
      !fullName ||
      fullName.length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      !phone ||
      phone.length < 7 ||
      phone.length > 30 ||
      !country ||
      country.length > 80 ||
      !state ||
      state.length > 100 ||
      !city ||
      city.length > 100 ||
      !address ||
      address.length > 500 ||
      notes.length > 500 ||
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
            customer: {
              full_name: fullName,
              phone,
            },
            delivery: {
              country,
              state,
              city,
              address,
              notes,
              courier: "DHL Express",
              courier_fee_status: "pending_quote",
              courier_fee_payer: "buyer",
              courier_payment_status: "unpaid",
            },
            custom_fields: [
              { display_name: "Customer name", variable_name: "customer_name", value: fullName },
              { display_name: "Phone number", variable_name: "phone_number", value: phone },
              { display_name: "Delivery country", variable_name: "delivery_country", value: country },
              { display_name: "Delivery state", variable_name: "delivery_state", value: state },
              { display_name: "Delivery city", variable_name: "delivery_city", value: city },
              { display_name: "Delivery address", variable_name: "delivery_address", value: address },
            ],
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
