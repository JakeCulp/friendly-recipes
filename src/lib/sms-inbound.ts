import twilio from "twilio";

export function validateTwilioRequest(
  signature: string | null,
  url: string,
  params: Record<string, string>,
) {
  if (!signature) {
    return false;
  }

  const authToken = process.env.TWILIO_AUTH_TOKEN;
  if (!authToken) {
    throw new Error("Missing TWILIO_AUTH_TOKEN");
  }

  return twilio.validateRequest(authToken, signature, url, params);
}

export function twimlMessage(message: string) {
  const response = new twilio.twiml.MessagingResponse();
  response.message(message);
  return response.toString();
}

export function isAllowedPhone(phone: string) {
  const allowed = process.env.ALLOWED_PHONES?.split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

  if (!allowed || allowed.length === 0) {
    return true;
  }

  return allowed.includes(phone);
}

export function parseRecipeTitle(body: string) {
  const firstLine = body.trim().split("\n")[0]?.trim() ?? "";
  if (!firstLine) {
    return "Untitled Recipe";
  }

  return firstLine.length > 60 ? `${firstLine.slice(0, 57)}...` : firstLine;
}

function parseFormBody(body: string | null) {
  const params: Record<string, string> = {};
  const searchParams = new URLSearchParams(body ?? "");
  searchParams.forEach((value, key) => {
    params[key] = value;
  });
  return params;
}

async function uploadMmsImage(mediaUrl: string, contentType: string | null) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;

  if (!accountSid || !authToken) {
    throw new Error("Missing Twilio credentials");
  }

  const response = await fetch(mediaUrl, {
    headers: {
      Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to download MMS image from Twilio");
  }

  const { createServiceClient } = await import("./supabase");
  const buffer = Buffer.from(await response.arrayBuffer());
  const extension = contentType?.split("/")[1]?.split(";")[0] ?? "jpg";
  const fileName = `${crypto.randomUUID()}.${extension}`;
  const supabase = createServiceClient();

  const { error } = await supabase.storage
    .from("recipe-images")
    .upload(fileName, buffer, {
      contentType: contentType ?? "image/jpeg",
      upsert: false,
    });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage.from("recipe-images").getPublicUrl(fileName);
  return data.publicUrl;
}

export async function handleInboundSms(
  body: string | null,
  signature: string | null,
  webhookUrl: string,
) {
  const params = parseFormBody(body);

  if (!validateTwilioRequest(signature, webhookUrl, params)) {
    return {
      statusCode: 403,
      body: "Invalid Twilio signature",
      headers: { "Content-Type": "text/plain" },
    };
  }

  const from = params.From ?? "";
  const messageBody = params.Body?.trim() ?? "";
  const mediaUrl = params.MediaUrl0;
  const mediaType = params.MediaContentType0 ?? null;
  const numMedia = Number.parseInt(params.NumMedia ?? "0", 10);

  if (!isAllowedPhone(from)) {
    return {
      statusCode: 200,
      body: twimlMessage("Sorry, this number is not authorized to add recipes."),
      headers: { "Content-Type": "text/xml" },
    };
  }

  if (!messageBody && numMedia === 0) {
    return {
      statusCode: 200,
      body: twimlMessage("Send a recipe as text, a photo, or both."),
      headers: { "Content-Type": "text/xml" },
    };
  }

  try {
    const { createServiceClient } = await import("./supabase");
    const { computeCanvasPosition } = await import("./canvas-layout");
    const supabase = createServiceClient();
    const { count } = await supabase
      .from("recipes")
      .select("*", { count: "exact", head: true });

    const position = computeCanvasPosition(count ?? 0);
    let imageUrl: string | null = null;

    if (mediaUrl) {
      imageUrl = await uploadMmsImage(mediaUrl, mediaType);
    }

    const { error } = await supabase.from("recipes").insert({
      title: parseRecipeTitle(messageBody),
      body: messageBody,
      image_url: imageUrl,
      submitted_by: from,
      canvas_x: position.x,
      canvas_y: position.y,
    });

    if (error) {
      throw error;
    }

    return {
      statusCode: 200,
      body: twimlMessage("Got it! Your recipe is live."),
      headers: { "Content-Type": "text/xml" },
    };
  } catch (error) {
    console.error("Failed to save inbound recipe", error);
    return {
      statusCode: 200,
      body: twimlMessage(
        "Something went wrong saving your recipe. Please try again.",
      ),
      headers: { "Content-Type": "text/xml" },
    };
  }
}
