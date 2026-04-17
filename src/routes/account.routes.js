const express= require('express')
const authmiddleware= require('../middleware/auth.middleware')
const accountController=require("../controllers/account.controller")

const router= express.Router()

/**
 * -POST /api/accounts
 * - Create a new account
 * - Protected route
 */

router.post("/", authmiddleware.authmiddleware,accountController.createAccountController)

module.exports= router