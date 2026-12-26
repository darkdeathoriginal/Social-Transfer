// Baileys removed makeInMemoryStore. This keeps recent messages in memory so
// getMessage can answer retry requests.
function makeMessageStore(limit = 5000) {
  const messages = new Map();
  const keyOf = (jid, id) => `${jid}:${id}`;

  return {
    bind(ev) {
      ev.on("messages.upsert", ({ messages: incoming }) => {
        for (const msg of incoming) {
          if (!msg.key?.remoteJid || !msg.key.id) continue;
          const key = keyOf(msg.key.remoteJid, msg.key.id);
          messages.delete(key);
          messages.set(key, msg);
        }
        while (messages.size > limit) {
          messages.delete(messages.keys().next().value);
        }
      });
    },
    async loadMessage(jid, id) {
      return messages.get(keyOf(jid, id));
    },
  };
}

module.exports = { makeMessageStore };
