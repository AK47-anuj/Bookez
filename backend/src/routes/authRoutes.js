const express = require('express');
const authController = require('../controllers/authController');
const { registerValidation, loginValidation, googleValidation, googleOnboardingValidation, tokenValidation, resetValidation, forgotPasswordValidation } = require('../validators/authValidators');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');

const router = express.Router();

router.post('/register', registerValidation, validate, authController.register);
router.post('/login', loginValidation, validate, authController.login);
router.post('/google', googleValidation, validate, authController.google);
router.post('/google/onboarding', auth.allowOnboarding, googleOnboardingValidation, validate, authController.completeGoogleOnboarding);
router.post('/verify-email', tokenValidation, validate, authController.verifyEmail);
router.post('/forgot-password', forgotPasswordValidation, validate, authController.forgotPassword);
router.post('/reset-password', resetValidation, validate, authController.resetPassword);
router.get('/me', auth, authController.getMe);
router.post('/logout', auth.allowOnboarding, authController.logout);

module.exports = router;
