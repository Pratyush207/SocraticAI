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
You are an impartial debate judge.

Claim:
${claim}

Debate Transcript:
${formattedHistory}

Evaluate:

1. User score (0-100)
2. AI score (0-100)
3. Winner
4. Short explanation

Return ONLY valid JSON:

{
  "userScore": 0,
  "aiScore": 0,
  "winner": "",
  "explanation": "",
  "coinsAwarded": 0
}

Award:
80+ = 100 coins
60-79 = 50 coins
40-59 = 20 coins
Below 40 = 0 coins
`;

    const result =
      await model.generateContent(
        prompt
      );

    const text =
      result.response.text();

    const evaluation =
      JSON.parse(text);

    return Response.json(
      evaluation
    );

  } catch (error) {

    console.log(error);

    return Response.json({
      userScore: 0,
      aiScore: 0,
      winner: "Error",
      explanation:
        "Evaluation failed.",
      coinsAwarded: 0,
    });
  }
}