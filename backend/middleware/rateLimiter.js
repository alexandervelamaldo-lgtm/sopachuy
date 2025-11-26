import rateLimit from 'express-rate-limit';

// Rate limiter general para todas las rutas API
export const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutos
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    error: 'Demasiadas solicitudes desde esta IP, por favor intenta de nuevo más tarde'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter estricto para login (protección contra brute force)
export const loginLimiter = rateLimit({
  windowMs: parseInt(process.env.LOGIN_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutos
  max: parseInt(process.env.LOGIN_RATE_LIMIT_MAX_REQUESTS) || 5,
  message: {
    error: 'Demasiados intentos de inicio de sesión, por favor intenta de nuevo en 15 minutos'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // No contar intentos exitosos
});

// Rate limiter para creación de recursos
export const createLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10,
  message: {
    error: 'Demasiadas solicitudes de creación, por favor espera un momento'
  },
  standardHeaders: true,
  legacyHeaders: false,
});
