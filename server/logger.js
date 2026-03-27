import fs from 'fs';
import path from 'path';

const logsDir = path.resolve(process.cwd(), 'server', 'logs');
fs.mkdirSync(logsDir, { recursive: true });

const accessPath = path.join(logsDir, 'access.log');
const errorPath = path.join(logsDir, 'error.log');

const accessStream = fs.createWriteStream(accessPath, { flags: 'a' });
const errorStream = fs.createWriteStream(errorPath, { flags: 'a' });

function timeStamp() {
  return new Date().toISOString();
}

function logAccessLine(line) {
  accessStream.write(line + '\n');
}

function logErrorLine(line) {
  errorStream.write(line + '\n');
}

function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const len = res.getHeader('content-length') || '-';
    const ip = req.ip || req.connection?.remoteAddress || '-';
    const line = `${timeStamp()} ${ip} "${req.method} ${req.originalUrl}" ${res.statusCode} ${len} ${duration}ms`;
    logAccessLine(line);
  });
  next();
}

function errorHandler(err, req, res, next) {
  try {
    const ip = req?.ip || req?.connection?.remoteAddress || '-';
    const line = `${timeStamp()} ${ip} "${req.method} ${req.originalUrl}" ERROR ${err && err.stack ? err.stack : String(err)}`;
    logErrorLine(line);
  } catch (e) {
    // swallow logging errors
  }

  if (res.headersSent) {
    return next(err);
  }
  res.status(500).json({ message: 'Internal Server Error' });
}

export { requestLogger, errorHandler, logAccessLine, logErrorLine };
