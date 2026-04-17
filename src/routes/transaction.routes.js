const {Router}= require('express')

const authMiddleware= require('../middleware/auth.middleware')
const transactionController= require('../controllers/transaction.controller')
 

const transactionRoute= Router()

transactionRoute.post('/',authMiddleware.authmiddleware,transactionController )

module.exports= transactionRoute