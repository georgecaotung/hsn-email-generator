function logWithTimestamp(message, ...args) {
  const now = new Date().toISOString();
  console.log(`[${now}] ${message}`, ...args);
}

module.exports = {
  logWithTimestamp,
};
