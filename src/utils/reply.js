function box(title, lines) {
  const body = Array.isArray(lines) ? lines.join('\n') : lines;
  return `┌─── 𓈆 ${title} ───┐\n${body}\n└──────────────────┘`;
}

function info(text) {
  return box('𝟎% CᎾᎠᎬ BᏒᎬᎪᏦᎬᏒ', `│ > ${text}`);
}

function success(text) {
  return box('DONE_', `│ > ${text}`);
}

function loading() {
  return box('PROCESSING_', `│ > Please wait..._`);
}

function error(text) {
  return box('ERROR', `│ > ${text}\n│ > Contact Dev: wa.me/254794648028`);
}

module.exports = { box, info, success, loading, error };
