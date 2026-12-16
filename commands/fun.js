import { registerCommand } from "../commands.js";
import { reply } from "../lib/functions.js";

export function registerFunCommands() {

  registerCommand("joke", async ({ sock, jid, message }) => {
    const jokes = [
      "Why did the computer go to the doctor? It had a virus. 😂",
      "Why was the phone wearing glasses? It lost its contacts. 🤓",
      "Why do programmers prefer dark mode? Because light attracts bugs. 🐛",
      "Why did the developer go broke? Too many cache misses. 😂",
      "What is a computer's favourite snack? Microchips. 🍟"
    ];

    const joke = jokes[Math.floor(Math.random() * jokes.length)];
    await reply(sock, jid, joke, message);
  }, { description: "Tell a random joke." });

  registerCommand("quote", async ({ sock, jid, message }) => {
    const quotes = [
      "Great things take time. Stay consistent.",
      "Discipline creates results that motivation cannot.",
      "Your progress matters more than your speed.",
      "Think clearly. Build wisely. Move silently.",
      "Every expert was once a beginner."
    ];

    const quote = quotes[Math.floor(Math.random() * quotes.length)];
    await reply(sock, jid, `💭 ${quote}`, message);
  }, { description: "Get an inspirational quote." });

  registerCommand("flip", async ({ sock, jid, message }) => {
    const result = Math.random() < 0.5 ? "HEADS" : "TAILS";
    await reply(sock, jid, `🪙 ${result}`, message);
  }, { description: "Flip a coin." });

  registerCommand("roll", async ({ sock, jid, message, args }) => {
    const sides = Number(args[0]) || 6;

    if (!Number.isInteger(sides) || sides < 2 || sides > 1000) {
      return reply(sock, jid, "Usage: .roll 6\nChoose between 2 and 1000 sides.", message);
    }

    const result = Math.floor(Math.random() * sides) + 1;
    await reply(sock, jid, `🎲 You rolled: ${result}`, message);
  }, { description: "Roll a dice." });

  registerCommand("8ball", async ({ sock, jid, message }) => {
    const answers = [
      "Yes, definitely. ✅",
      "It looks promising. ✨",
      "Try again later. ⏳",
      "Cannot predict that right now. 🤔",
      "Probably not. ❌",
      "Absolutely! 🎯"
    ];

    const result = answers[Math.floor(Math.random() * answers.length)];
    await reply(sock, jid, `🎱 ${result}`, message);
  }, { description: "Ask the magic 8-ball." });

  registerCommand("fact", async ({ sock, jid, message }) => {
    const facts = [
      "A day on Venus is longer than its year.",
      "Octopuses have three hearts.",
      "Honey can remain preserved for a very long time.",
      "Bananas are botanically berries.",
      "The human brain contains billions of neurons."
    ];

    const fact = facts[Math.floor(Math.random() * facts.length)];
    await reply(sock, jid, `🧠 DID YOU KNOW?\n${fact}`, message);
  }, { description: "Get a random interesting fact." });

}
