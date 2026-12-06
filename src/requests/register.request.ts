import { body, ValidationChain } from 'express-validator'

export const REGISTER_REQUEST: ValidationChain[] = [
  body('name').notEmpty().isLength({ max: 50 }),
  // Same normalization as the login request, so register/login always match.
  body('email')
    .notEmpty()
    .isEmail()
    .trim()
    .normalizeEmail({
      gmail_remove_dots: false,
      gmail_remove_subaddress: false,
      gmail_convert_googlemaildotcom: false,
      icloud_remove_subaddress: false
    }),
  body('password').notEmpty().isLength({ max: 50 })
]
