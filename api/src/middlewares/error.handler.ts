import { config } from '@config/app'
import logger from '@config/logging'
import { INTERNAL_SERVER_ERROR } from '@constants/http.status.code'
import { NextFunction, Request, Response } from 'express'
import { ValidationError } from 'express-validator'

/** Keys whose values must never reach the logs (credentials, tokens, cookies, secrets...). */
const SENSITIVE_KEY = /pass(word)?|token|secret|authorization|cookie|api[-_]?key/i
const MAX_REDACT_DEPTH = 6
const isProduction = config.app.env === 'production'

type HttpError = Error & { status: number }
type ValidationErrorShape = HttpError & { errors: ValidationError[] }

type LogContext = {
  method: string
  url: string
  ip?: string
  userId?: number
  params: unknown
  query: unknown
  body: unknown
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const toError = (error: unknown): Error => {
  if (isObject(error) && typeof error.message === 'string') {
    return error as unknown as Error
  }

  return new Error(typeof error === 'string' ? error : 'Unknown error')
}

const hasStatus = (error: Error): error is HttpError =>
  typeof (error as { status?: unknown }).status === 'number'

const isValidationError = (error: Error): error is ValidationErrorShape =>
  hasStatus(error) && Array.isArray((error as { errors?: unknown }).errors)

/**
 * Recursively replaces sensitive values with a placeholder so secrets coming
 * from the request (login password, bearer tokens, ...) never end up in logs.
 */
const redact = (value: unknown, depth = 0): unknown => {
  if (depth > MAX_REDACT_DEPTH) {
    return '[Max depth reached]'
  }

  if (Array.isArray(value)) {
    return value.map(item => redact(item, depth + 1))
  }

  if (!isObject(value)) {
    return value
  }

  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      SENSITIVE_KEY.test(key) ? '[REDACTED]' : redact(item, depth + 1)
    ])
  )
}

/** Validation errors carry the submitted value, so only log the safe fields. */
const summarizeValidationErrors = (errors: ValidationError[]) =>
  errors.map(error => ({
    message: error.msg,
    path: 'path' in error ? error.path : undefined,
    location: 'location' in error ? error.location : undefined
  }))

const getLogContext = (req: Request): LogContext => ({
  method: req.method,
  // Strip the query string: it can hold tokens or authorization codes.
  url: req.originalUrl.split('?')[0],
  ip: req.ip,
  userId: req.auth?.userId,
  params: redact(req.params),
  query: redact(req.query),
  body: redact(req.body)
})

const respondValidationError = (req: Request, res: Response, err: ValidationErrorShape): void => {
  logger.warn('Request validation failed', {
    ...getLogContext(req),
    status: err.status,
    errors: summarizeValidationErrors(err.errors)
  })

  res.status(err.status).json({
    status: err.status,
    message: err.message,
    errors: err.errors
  })
}

const respondHttpError = (req: Request, res: Response, err: HttpError): void => {
  const isServerError = err.status >= INTERNAL_SERVER_ERROR

  logger.log(isServerError ? 'error' : 'warn', err.message, {
    ...getLogContext(req),
    name: err.name,
    status: err.status,
    // Client errors (4xx) are expected: no stack, lower severity.
    ...(isServerError ? { stack: err.stack } : {})
  })

  res.status(err.status).json({
    status: err.status,
    message: err.message
  })
}

const respondUnexpectedError = (req: Request, res: Response, err: Error): void => {
  logger.error(err.message, {
    ...getLogContext(req),
    name: err.name,
    stack: err.stack
  })

  res.status(INTERNAL_SERVER_ERROR).json({
    status: INTERNAL_SERVER_ERROR,
    message: 'Internal Server Error',
    // Never leak internal error details to clients in production.
    ...(isProduction ? {} : { error: err.message })
  })
}

export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Response already started: Express closes the connection.
  if (res.headersSent) {
    next(error)
    return
  }

  const err = toError(error)

  if (isValidationError(err)) {
    respondValidationError(req, res, err)
    return
  }

  if (hasStatus(err)) {
    respondHttpError(req, res, err)
    return
  }

  respondUnexpectedError(req, res, err)
}
