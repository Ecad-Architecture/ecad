
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!secretKey) {
      return NextResponse.json(
        { success: false, message: "Payment service is unavailable." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const reference = String(body.reference ?? "").trim();

    if (!reference) {
      return NextResponse.json(
        { success: false, message: "Payment reference is required." },
        { status: 400 }
      );
    }

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    const result = await response.json();

    if (!response.ok || !result.status || !result.data) {
      return NextResponse.json(
        { success: false, message: "Unable to verify payment." },
        { status: 400 }
      );
    }

    const transaction = result.data;
    const metadata = transaction.metadata ?? {};

    const quantity = Number(metadata.quantity);
    const unitPrice = Number(metadata.unit_price);
    const expectedAmount = quantity * unitPrice * 100;

    const validPayment =
      transaction.status === "success" &&
      transaction.currency === "NGN" &&
      metadata.publication === "Thirty Years of Impact" &&
      Number.isSafeInteger(quantity) &&
      quantity >= 1 &&
      Number.isSafeInteger(unitPrice) &&
      unitPrice === 150000 &&
      transaction.amount === expectedAmount;

    if (!validPayment) {
      return NextResponse.json(
        { success: false, message: "Payment verification failed." },
        { status: 400 }
      );
    }

    const customer = metadata.customer ?? {};
    const delivery = metadata.delivery ?? {};

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully.",
      reference: transaction.reference,
      email: transaction.customer.email,
      customer: {
        fullName: customer.full_name ?? "",
        phone: customer.phone ?? "",
      },
      delivery: {
        country: delivery.country ?? "",
        state: delivery.state ?? "",
        city: delivery.city ?? "",
        address: delivery.address ?? "",
        notes: delivery.notes ?? "",
        courier: delivery.courier ?? "DHL Express",
        courierFeeStatus: delivery.courier_fee_status ?? "pending_quote",
        courierFeePayer: delivery.courier_fee_payer ?? "buyer",
        courierPaymentStatus: delivery.courier_payment_status ?? "unpaid",
      },
      quantity,
      amount: transaction.amount / 100,
      currency: transaction.currency,
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    return NextResponse.json(
      { success: false, message: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
