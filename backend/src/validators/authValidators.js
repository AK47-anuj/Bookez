const { body } = require('express-validator');

const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must include uppercase, lowercase, and a number'),
  body('phone').trim().matches(/^\+?[1-9]\d{7,14}$/).withMessage('Please provide a valid phone number'),
  body('city').optional().trim(),
  body('role')
    .isIn(['customer', 'owner'])
    .withMessage('Invalid role'),
  body('acceptedTerms').custom((value) => value === true || value === 'true').withMessage('You must accept the terms and conditions'),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

const tokenValidation = [body('token').isString().isLength({ min: 32, max: 128 }).withMessage('Invalid token')];
const resetValidation = [...tokenValidation, body('password').isLength({ min: 8 }).matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must include uppercase, lowercase, and a number')];
const forgotPasswordValidation = [body('email').trim().isEmail().withMessage('Please provide a valid email')];

const googleValidation = [body('credential').isString().notEmpty().withMessage('Google credential is required')];
const googleOnboardingValidation = [
  body('role').isIn(['customer', 'owner']).withMessage('Choose customer or salon owner'),
];

module.exports = { registerValidation, loginValidation, googleValidation, googleOnboardingValidation, tokenValidation, resetValidation, forgotPasswordValidation };
