// use to create and config server
const express =require('express')
const cookie_parser= require('cookie-parser')


const app=express()


app.use(express.json())
app.use(cookie_parser())


const authRouter= require('./routes/auth.routes')
const accountRouter= require('./routes/account.routes')
const transactionRoute= require('./routes/transaction.routes')


app.use("/api/auth", authRouter)
app.use("/api/accounts",accountRouter)
app.use("/api/transactions",transactionRoute)



module.exports=app 