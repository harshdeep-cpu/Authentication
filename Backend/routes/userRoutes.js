const express = require('express');
const {registerUser, verification,loginUser, logoutUser, forgetPassword, verifyOtp, changePassword} = require('../controllers/userController');
const {isAuthenticated} = require('../Middleware/isAuthenticated');
const { validateUser, userSchema } = require('../Validators/userValidate');
const router = express.Router();

router.post('/register',validateUser(userSchema), registerUser);
router.post('/verify',verification);
router.post('/login', loginUser);
router.post('/logout',isAuthenticated, logoutUser)
router.post('/forgetPassword',forgetPassword)
router.post('/verifyOtp/:email',verifyOtp)
router.post('/setNewPassword/:email',changePassword)

module.exports = router;