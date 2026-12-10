(function (root) {
  function encodeText(text) {
    return [...text.trim().replace(/\s+/g, " ")].map((character) => {
      if (character === " ") return "/";
      const upper = character.toUpperCase();
      if (upper.length === 1 && upper >= "A" && upper <= "Z") {
        const dots = ".".repeat(upper.charCodeAt(0) - 64);
        return character === upper ? dots : `~${character.codePointAt(0).toString(16)}~`;
      }
      return `~${character.codePointAt(0).toString(16)}~`;
    }).join(" ");
  }

  function decodeDots(code) {
    const trimmed = code.trim();
    if (!trimmed) return "";

    // Ignore repeated whitespace and whitespace around word separators.
    const tokens = trimmed.replace(/\s*\/\s*/g, " / ").split(/\s+/).filter(Boolean);
    const words = [[]];
    for (const token of tokens) {
      if (token === "/") {
        if (words[words.length - 1].length === 0) throw new Error("A slash must sit between encoded words.");
        words.push([]);
        continue;
      }
      if (/^~[0-9a-f]+~$/i.test(token)) {
        const point = Number.parseInt(token.slice(1, -1), 16);
        if (!Number.isInteger(point) || point < 0 || point > 0x10ffff || (point >= 0xd800 && point <= 0xdfff)) {
          throw new Error(`Invalid escaped character: ${token}`);
        }
        words[words.length - 1].push(String.fromCodePoint(point));
        continue;
      }
      if (!/^\.+$/.test(token)) throw new Error(`“${token}” is not a valid dot sequence. Use dots for letters and / between words.`);
      if (token.length > 26) throw new Error("Dot sequences must contain 1 to 26 dots. Spaces between words use /.");
      words[words.length - 1].push(String.fromCharCode(64 + token.length));
    }
    if (!words[words.length - 1].length) throw new Error("A slash must sit between encoded words.");
    return words.map((word) => word.join("")).join(" ");
  }

  root.DotSecretCodec = { encodeText, decodeDots };
})(typeof window === "undefined" ? globalThis : window);
