type Fields = Record<string, unknown>;

/**
 * One line per event: `<time> INFO <message>  key: value, key: value`.
 * Values are printed as JSON, so the string "false" and the boolean false
 * look different in the log.
 */
function write(level: 'info' | 'warn' | 'error', message: string, fields: Fields = {}) {
  const details = Object.entries(fields)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join(', ');
  const line = `${new Date().toISOString()} ${level.toUpperCase()} ${message}${details ? `  ${details}` : ''}`;
  if (level === 'info') console.log(line);
  else console.error(line);
}

export const logger = {
  info: (message: string, fields?: Fields) => write('info', message, fields),
  warn: (message: string, fields?: Fields) => write('warn', message, fields),
  error: (message: string, fields?: Fields) => write('error', message, fields),
};
