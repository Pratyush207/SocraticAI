import { GoogleGenerativeAI }
from "@google/generative-ai";

const genAI =
  new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY!
  );

export async function POST(
  req: Request
) {

  try {

    const body =
      await req.json();

    const claim =
      body.claim;

    const model =
  genAI.getGenerativeModel({
    model: "gemini-3.1-flash-lite",
  });

    const prompt = `
Determine whether this claim
is genuinely debatable.

Reject:
- personal preferences
- objective facts

Respond ONLY in this JSON format:

{
  "valid": true,
  "reason": "short reason"
}

Claim:
${claim}
`;

    const result =
      await model.generateContent(
        prompt
      );

    const rawText =
      result.response.text();

    console.log(rawText);

    const cleanedText =
      rawText
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

    const parsed =
      JSON.parse(cleanedText);

    return Response.json(parsed);

  } catch (error) {

    console.log("SERVER ERROR:");
    console.log(error);

    return Response.json({
      valid: false,
      reason:
        "Backend server error.",
    });
  }
}