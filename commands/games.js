
import { registerCommand } from "../commands.js";
import { reply } from "../lib/functions.js";

const games = new Map();

export function registerGamesCommands() {

  registerCommand("guess", async ({ sock, jid, message, args }) => {
    const key = `${jid}:${message.key.participant || message.key.remoteJid}`;
    const guess = Number(args[0]);

    if (!args[0]) {
      const secret = Math.floor(Math.random() * 20) + 1;
      games.set(key, secret);

      return reply(
        sock,
        jid,
        "🎮 NUMBER GUESSING GAME\n\nI'm thinking of a number from 1 to 20.\nUse .guess NUMBER to play!",
        message
      );
    }

    if (!Number.isInteger(guess) || guess < 1 || guess > 20) {
      return reply(sock, jid, "Choose a whole number from 1 to 20.", message);
    }

    if (!games.has(key)) {
      return reply(sock, jid, "Start a new game first using .guess", message);
    }

    const secret = games.get(key);

    if (guess === secret) {
      games.delete(key);
      return reply(sock, jid, "🎉 Correct! You won! Start again with .guess", message);
    }

    await reply(
      sock,
      jid,
      guess < secret ? "📈 Too low! Try again." : "📉 Too high! Try again.",
      message
    );
  }, { description: "Play a number guessing game." });

  registerCommand("rps", async ({ sock, jid, message, args }) => {
    const choices = ["rock", "paper", "scissors"];
    const player = args[0]?.toLowerCase();

    if (!choices.includes(player)) {
      return reply(sock, jid, "Usage: .rps rock/paper/scissors", message);
    }

    const bot = choices[Math.floor(Math.random() * choices.length)];

    let result;

    if (player === bot) {
      result = "It's a draw!";
    } else if (
      (player === "rock" && bot === "scissors") ||
      (player === "paper" && bot === "rock") ||
      (player === "scissors" && bot === "paper")
    ) {
      result = "You win! 🎉";
    } else {
      result = "I win! 🤖";
    }

    await reply(
      sock,
      jid,
      `🎮 ROCK PAPER SCISSORS\n\nYou: ${player}\nBot: ${bot}\n\n${result}`,
      message
    );
  }, { description: "Play rock, paper and scissors." });

  registerCommand("slots", async ({ sock, jid, message }) => {
    const symbols = ["🍒", "🍋", "🍇", "⭐", "7️⃣"];

    const result = Array.from(
      { length: 3 },
      () => symbols[Math.floor(Math.random() * symbols.length)]
    );

    const won = result.every(symbol => symbol === result[0]);

    await reply(
      sock,
      jid,
      `🎰 SLOT GAME\n\n${result.join(" | ")}\n\n${won ? "🎉 Three matching symbols!" : "Try again!"}`,
      message
    );
  }, { description: "Play a free, no-money slot game." });

  registerCommand("trivia", async ({ sock, jid, message }) => {
    const questions = [
      {
        q: "Which planet is known as the Red Planet?",
        a: "Mars"
      },
      {
        q: "What is the largest ocean on Earth?",
        a: "Pacific Ocean"
      },
      {
        q: "How many sides does a hexagon have?",
        a: "6"
      },
      {
        q: "Which language runs in a web browser?",
        a: "JavaScript"
      },
      {
        q: "What is the capital city of Kenya?",
        a: "Nairobi"
      }
    ];

    const item = questions[Math.floor(Math.random() * questions.length)];

    await reply(
      sock,
      jid,
      `🧠 TRIVIA CHALLENGE\n\n${item.q}\n\nAnswer: ${item.a}`,
      message
    );
  }, { description: "Get a random trivia question and answer." });

}
