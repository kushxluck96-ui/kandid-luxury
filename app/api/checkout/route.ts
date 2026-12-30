
import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  try {
    // 1. Validate request content type.
    const contentType = request.headers.get("content-type") ?? "";

    if (!contentType.toLowerCase().includes("application/json")) {
      return jsonError("Invalid checkout request format.", 415);
    }

    // 2. Safely parse the request body.
    let body: Record<string, unknown>;

    try {
      body = await request.json();
    } catch {
      return jsonError(
        "Invalid or empty checkout request. Please refresh and try again.",
        400
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return jsonError("Invalid checkout request.", 400);
    }

    // 3. Authenticate the customer if signed in.
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) {
      console.error("Checkout authentication check:", authError.message);
    }

    const customerId = user?.id ?? null;

    // 4. Validate shipping details.
    const name =
      typeof body.name === "string" ? body.name.trim() : "";

    const email =
      typeof body.email === "string" ? body.email.trim() : "";

    const phone =
      typeof body.phone === "string" ? body.phone.trim() : "";

    const address =
      typeof body.address === "string" ? body.address.trim() : "";

    const city =
      typeof body.city === "string" ? body.city.trim() : "";

    const state =
      typeof body.state === "string" ? body.state.trim() : "";

    const pincode =
      typeof body.pincode === "string" ? body.pincode.trim() : "";

    if (!name || !phone || !address || !city || !pincode) {
      return jsonError(
        "Please complete all required shipping details.",
        400
      );
    }

    if (
      name.length > 120 ||
      address.length > 500 ||
      city.length > 100 ||
      email.length > 254 ||
      state.length > 100
    ) {
      return jsonError(
        "Please check your shipping and contact details.",
        400
      );
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return jsonError(
        "Enter a valid 10-digit Indian mobile number.",
        400
      );
    }

    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      return jsonError(
        "Enter a valid 6-digit Indian PIN code.",
        400
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return jsonError("Enter a valid email address.", 400);
    }

    // 5. Validate cart items.
    if (
      !Array.isArray(body.items) ||
      body.items.length === 0 ||
      body.items.length > 10
    ) {
      return jsonError(
        "Your bag is empty or contains too many items.",
        400
      );
    }

    const items = body.items.map((item: unknown) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        throw new Error("INVALID_CART");
      }

      const cartItem = item as {
        id?: unknown;
        quantity?: unknown;
      };

      if (
        typeof cartItem.id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          cartItem.id
        ) ||
        !Number.isInteger(cartItem.quantity) ||
        (cartItem.quantity as number) < 1 ||
        (cartItem.quantity as number) > 200
      ) {
        throw new Error("INVALID_CART");
      }

      return {
        product_id: cartItem.id,
        quantity: cartItem.quantity as number,
      };
    });

    // 6. Generate a secure checkout recovery token.
    const checkoutToken = randomBytes(32).toString("hex");

    const checkoutTokenHash = createHash("sha256")
      .update(checkoutToken)
      .digest("hex");

    // 7. Create order and reserve stock atomically in Supabase.
    const { data, error } = await supabaseAdmin.rpc(
      "create_checkout_order",
      {
        p_customer_name: name,
        p_customer_email: email,
        p_customer_phone: phone,
        p_shipping_address: address,
        p_shipping_city: city,
        p_shipping_state: state,
        p_shipping_pincode: pincode,
        p_items: items,
        p_checkout_token_hash: checkoutTokenHash,
        p_customer_id: customerId,
      }
    );

    if (error) {
      console.error("Checkout order creation failed:", {
        message: error.message,
        code: error.code,
      });

      const stockOrProductIssue =
        /stock|unavailable|quantity|empty|invalid product/i.test(
          error.message
        );

      return jsonError(
        stockOrProductIssue
          ? "A product is unavailable or stock has changed. Please review your bag."
          : "We couldn't prepare your order. Please check your details and try again.",
        stockOrProductIssue ? 409 : 400
      );
    }

    // 8. Validate the database response.
    const order = Array.isArray(data) ? data[0] : data;

    if (
      !order ||
      typeof order !== "object" ||
      !order.order_id ||
      order.order_total == null
    ) {
      console.error("Checkout RPC returned an unexpected response:", {
        hasData: data != null,
        isArray: Array.isArray(data),
      });

      return jsonError(
        "We couldn't confirm your order. Please check order status before retrying.",
        500
      );
    }

    const total = Number(order.order_total);

    if (!Number.isFinite(total) || total <= 0) {
      console.error("Checkout RPC returned an invalid order total.");

      return jsonError(
        "The order amount could not be verified. Please contact support.",
        500
      );
    }

    // 9. Return a valid JSON response.
    return NextResponse.json(
      {
        orderId: order.order_id,
        total,
        checkoutToken,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_CART") {
      return jsonError(
        "Your bag contains invalid items. Please refresh and try again.",
        400
      );
    }

    console.error("Checkout request failed:", error);

    return jsonError(
      "Something went wrong while preparing checkout. Please check your order status before retrying.",
      500
    );
  }
}
