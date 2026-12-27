import DodoPayments from "dodopayments";
export const PRODUCTS = {
  starter: process.env.DODO_PRODUCT_STARTER || "pdt_0NuyNNvSTETyMS12o9yoA",
  core: process.env.DODO_PRODUCT_CORE || "pdt_0NuyNNzgcX6VW8cXYN7Gb",
};
export function dodoClient() {
  if (!process.env.DODO_PAYMENTS_API_KEY) return null;
  return new DodoPayments({
    bearerToken: process.env.DODO_PAYMENTS_API_KEY,
    webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY,
    environment: process.env.DODO_PAYMENTS_ENVIRONMENT === "test_mode" ? "test_mode" : "live_mode",
  });
}
