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

    const history =
      body.history;

    const message =
      body.message;

    const model =
      genAI.getGenerativeModel({
        model: "gemini-3.1-flash-lite",
      });

    const formattedHistory =
      history
        .map(
          (msg: any) =>
            `${msg.sender}: ${msg.text}`
        )
        .join("\n");

    const prompt = `
You are an intelligent debate opponent.

Your goal:
- disagree with the user
- provide logical rebuttals
- stay concise
- sound intelligent

Original Claim:
${claim}

Conversation History:
${formattedHistory}

User's Latest Argument:
${message}

Respond with ONLY your debate reply.
`;

    const result =
      await model.generateContent(
        prompt
      );

    const text =
      result.response.text();

    return Response.json({
      reply: text,
    });

  } catch (error) {

    console.log(
      "SERVER ERROR:",
      error
    );

    return Response.json({
      reply:
        "Backend debate error.",
    });
  }
}