import type { Handler } from "@netlify/functions";
import { handleInboundSms } from "../../src/lib/sms-inbound";

export const handler: Handler = async (event) => {
  const host = event.headers.host ?? "localhost:8888";
  const proto = event.headers["x-forwarded-proto"] ?? "https";
  const webhookUrl = `${proto}://${host}/api/sms/inbound`;

  const result = await handleInboundSms(
    event.body,
    event.headers["x-twilio-signature"] ?? null,
    webhookUrl,
  );

  return {
    statusCode: result.statusCode,
    headers: result.headers,
    body: result.body,
  };
};
