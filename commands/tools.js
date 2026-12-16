
import { registerCommand } from "../commands.js";
import { reply } from "../lib/functions.js";

export function registerToolsCommands() {

  registerCommand("calc", async ({ sock, jid, message, args }) => {
    const expression = args.join("").trim();

    if (!expression || expression.length > 40) {
      return reply(sock, jid, "Usage: .calc 25*4+10", message);
    }

    if (!/^[0-9+\-*/().% ]+$/.test(expression)) {
      return reply(sock, jid, "Only basic mathematical expressions are allowed.", message);
    }

    try {
      const result = Function(`"use strict"; return (${expression})`)();

      if (!Number.isFinite(result)) {
        throw new Error("Invalid result");
      }

      await reply(sock, jid, `🧮 CALCULATOR\n\n${expression} = ${result}`, message);
    } catch {
      await reply(sock, jid, "Invalid calculation.", message);
    }
  }, { description: "Calculate a basic mathematical expression." });

  registerCommand("wordcount", async ({ sock, jid, message, args }) => {
    const text = args.join(" ").trim();

    if (!text) {
      return reply(sock, jid, "Usage: .wordcount Your text here", message);
    }

    const words = text.split(/\s+/).filter(Boolean).length;
    const characters = [...text].length;

    await reply(
      sock,
      jid,
      `📝 TEXT STATISTICS\n\nWords: ${words}\nCharacters: ${characters}\nCharacters without spaces: ${text.replace(/\s/g, "").length}`,
      message
    );
  }, { description: "Count words and characters in text." });

  registerCommand("uppercase", async ({ sock, jid, message, args }) => {
    const text = args.join(" ").trim();

    if (!text) {
      return reply(sock, jid, "Usage: .uppercase hello world", message);
    }

    await reply(sock, jid, text.toUpperCase(), message);
  }, { description: "Convert text to uppercase." });

  registerCommand("lowercase", async ({ sock, jid, message, args }) => {
    const text = args.join(" ").trim();

    if (!text) {
      return reply(sock, jid, "Usage: .lowercase HELLO WORLD", message);
    }

    await reply(sock, jid, text.toLowerCase(), message);
  }, { description: "Convert text to lowercase." });

  registerCommand("reverse", async ({ sock, jid, message, args }) => {
    const text = args.join(" ");

    if (!text) {
      return reply(sock, jid, "Usage: .reverse Hello world", message);
    }

    await reply(sock, jid, [...text].reverse().join(""), message);
  }, { description: "Reverse supplied text." });

  registerCommand("binary", async ({ sock, jid, message, args }) => {
    const text = args.join(" ");

    if (!text) {
      return reply(sock, jid, "Usage: .binary Hello", message);
    }

    const result = [...text]
      .map(char => char.codePointAt(0).toString(2))
      .join(" ");

    await reply(sock, jid, `💻 BINARY TEXT\n\n${result}`, message);
  }, { description: "Convert text into binary." });

  registerCommand("unbinary", async ({ sock, jid, message, args }) => {
    const binary = args.join(" ").trim();

    if (!binary || !/^[01\s]+$/.test(binary)) {
      return reply(sock, jid, "Usage: .unbinary 01001000 01101001", message);
    }

    try {
      const result = binary
        .trim()
        .split(/\s+/)
        .map(value => String.fromCodePoint(parseInt(value, 2)))
        .join("");

      await reply(sock, jid, `💻 DECODED TEXT\n\n${result}`, message);
    } catch {
      await reply(sock, jid, "Could not decode that binary text.", message);
    }
  }, { description: "Convert binary into readable text." });

}
