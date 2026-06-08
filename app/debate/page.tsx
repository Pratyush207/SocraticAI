"use client";

import { useState } from "react";

export default function DebatePage() {

  const [claim, setClaim] = useState("");

  const [claimValid, setClaimValid] =
    useState(false);

  const [reason, setReason] =
    useState("");

  const [messages, setMessages] =
    useState<
      {
        sender: string;
        text: string;
      }[]
    >([]);

  const [input, setInput] =
    useState("");

  const [coins, setCoins] =
    useState(0);

  const [evaluation, setEvaluation] =
    useState<any>(null);



  async function validateClaim() {

    const response = await fetch(
      "/api/validate",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          claim,
        }),
      }
    );

    const data = await response.json();

    setClaimValid(data.valid);

    setReason(data.reason);

    if (data.valid) {

      setMessages([
        {
          sender: "AI",
          text:
            "Claim accepted. Debate started.",
        },
      ]);
    }
  }



  async function sendMessage() {

    if (!input) return;

    const userMessage = {
      sender: "You",
      text: input,
    };

    const updatedMessages = [
      ...messages,
      userMessage,
    ];

    setMessages(updatedMessages);

    setInput("");

    const response =
      await fetch(
        "/api/debate",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            claim,
            history: updatedMessages,
            message: input,
          }),
        }
      );

    const data =
      await response.json();

    setMessages([
      ...updatedMessages,

      {
        sender: "AI",
        text: data.reply,
      },
    ]);
  }



  async function endDebate() {

    const response =
      await fetch(
        "/api/evaluate",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            claim,
            history: messages,
          }),
        }
      );

    const data =
      await response.json();

    setEvaluation(data);

    setCoins(
      prevCoins =>
        prevCoins +
        data.coinsAwarded
    );
  }



  return (

    <div
      className="
      min-h-screen
      bg-black
      text-white
      p-10
      "
    >

      <h1
        className="
        text-4xl
        font-bold
        mb-8
        "
      >
        Debate Arena
      </h1>



      <div className="mb-6">

        <p
          className="
          text-yellow-400
          font-semibold
          "
        >
          Coins: {coins}
        </p>

      </div>



      {!claimValid && (

        <div className="space-y-4">

          <input
            value={claim}

            onChange={(e) =>
              setClaim(e.target.value)
            }

            placeholder="
            Enter a debatable claim
            "

            className="
            w-full
            p-4
            rounded-xl
            bg-zinc-900
            border
            border-zinc-700
            "
          />



          <button
            onClick={validateClaim}

            className="
            bg-blue-600
            px-6
            py-3
            rounded-xl
            "
          >
            Validate Claim
          </button>



          <p className="text-zinc-400">
            {reason}
          </p>

        </div>
      )}



      {claimValid && (

        <div className="mt-10">

          <div
            className="
            space-y-4
            mb-6
            "
          >

            {messages.map(
              (msg, index) => (

                <div
                  key={index}

                  className="
                  bg-zinc-900
                  p-4
                  rounded-xl
                  "
                >
                  <strong>
                    {msg.sender}:
                  </strong>{" "}

                  {msg.text}

                </div>
              )
            )}

          </div>



          <div className="flex gap-4 mb-4">

            <input
              value={input}

              onChange={(e) =>
                setInput(e.target.value)
              }

              placeholder="
              Enter argument
              "

              className="
              flex-1
              p-4
              rounded-xl
              bg-zinc-900
              border
              border-zinc-700
              "
            />



            <button
              onClick={sendMessage}

              className="
              bg-green-600
              px-6
              py-3
              rounded-xl
              "
            >
              Send
            </button>

          </div>



          <button
            onClick={endDebate}

            className="
            bg-red-600
            px-6
            py-3
            rounded-xl
            "
          >
            End Debate
          </button>



          {evaluation && (

            <div
              className="
              mt-8
              bg-zinc-900
              p-6
              rounded-xl
              space-y-3
              "
            >

              <h2
                className="
                text-2xl
                font-bold
                "
              >
                Debate Results
              </h2>

              <p>
                User Score:
                {" "}
                {evaluation.userScore}
              </p>

              <p>
                AI Score:
                {" "}
                {evaluation.aiScore}
              </p>

              <p>
                Winner:
                {" "}
                {evaluation.winner}
              </p>

              <p>
                {evaluation.explanation}
              </p>

              <p>
                Coins Earned:
                {" "}
                {evaluation.coinsAwarded}
              </p>

              <p>
                Total Coins:
                {" "}
                {coins}
              </p>

            </div>
          )}

        </div>
      )}

    </div>
  );
}