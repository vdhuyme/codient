import { body } from 'express-validator'

export const LOGIN_REQUEST = [
  // Keep dots/sub-addresses in the local part: normalizeEmail() strips them for
  // Gmail by default, which silently changed "vdhuy.official@gmail.com" into
  // "vdhuyofficial@gmail.com" and made it impossible to log in.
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
