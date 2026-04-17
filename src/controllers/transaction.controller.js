const accountModel= require('../models/account.model')
const TransactionModel= require('../models/transaction.model')
const accountModel=require('../models/account.model')
const emailServices= require('../services/email.service')
const mongoose=require("mongoose")
const transactionModel = require('../models/transaction.model')
const ledgerModel = require('../models/ledger.model')
/**
 * - CREATE A NEW TRANSACTION
 * THE 10 STEP TRANSFER FLOW IS AS FOLLOW :
    * 1. Validate request
    * 2. validate idempotency key
    * 3. check account status
    * 4. derive sender balance from ledger
    * 5. create transaction (pending)
    * 6. create DEBIT ledger entry
    * 7. create CREDIT ledger entry
    * 8. Mark transaction completed
    * 9. commit mongoDB session
    * 10. send email notification
 */

async function createTransaction(){
    const {fromAccount, toAccount, amount, idempotencyKey}= req.body


    /**
     * 1. Validating from and to account user
     */
    if(!fromAccount || !toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message: "fromAccount, toAccount and amount and idemptency key is required"
        })
    }

    const fromUserAccount= await accountModel.findOne({
        _id: fromAccount
    })
    const toUserAccount= await accountModel.findOne({
        _id: toAccount
    })

    if(!fromUserAccount || !toUserAccount){
        return res.status(400).json({
            message: "fromAccount user or toAccount user doesn't exist"
        })
    }

    /**
     * 2. Validate idempotency Key
     */
     
    const isTransactionAlreadyExist= await TransactionModel.findOne({
        idempotencyKey: idempotencyKey
    })

    if(isTransactionAlreadyExist){
       if(isTransactionAlreadyExist.status== "COMPLETED"){
        return res.status(200).json({
            message: "Transaction already processed",
            transaction : isTransactionAlreadyExist
        })
       }

       if(isTransactionAlreadyExist.status=="PENDING"){
        return res.status(200).json({
            message: "Transaction is still processing",
        })
       }

       if(isTransactionAlreadyExist.status=="FAILED"){
        return res.status(500).json({
            message: "Transaction processing failed, please retry!",
        })
       }

       if(isTransactionAlreadyExist.status=="REVERSED"){
        return res.status(500).json({
            message: "Transaction was reversed,please retry! ",
        })
       }
    }

    /**
     * 3. check account status
     */

    if(fromUserAccount.status!= "ACTIVE" || toUserAccount.status!="ACTIVE"){
        return res.status(400).json({
            message: "both account must be active to proceed further"
        })
    }

    /**
     * 4. derive sender balance and check if has sufficient balance or not!!!
     */

    const balance= await fromUserAccount.getBalance()
    
    if(balance < amount){
        return res.status(400).json({
            message: `Insufficent balance. current balance is ${balance}, requested amount is ${amount}`
        })
    } 

    /**
     *  5. create transaction (pending)
     *  6. create DEBIT ledger entry
     *  7. create CREDIT ledger entry
     *  8. Mark transaction completed
     *  9. commit mongoDB session
     */

    const session=  await mongoose.startSession()
    session.startTransaction()

    const transaction = await transactionModel.create({
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING",
    },{session})

    const debitLedgerEntry= await ledgerModel.create({
        account: fromAccount,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT"
    },{session})
    const creditLedgerEntry= await ledgerModel.create({
        account: toAccount,
        amount:amount,
        transaction: transaction._id,
        type: "CREDIT",
    },{session})

    transaction.status="COMPLETED"
    await transaction.save({session})


    await session.commitTransaction()
    session.endSession()

    /**
     * 10. send email notification
     */

    await emailServices.sendTransactionEmail(req.user.email, req.user.name, amount, toAccount)

    return res.status(201).json({
        message: "Transaction completed successfully",
        transaction: transaction
    })


}
module.exports= {
    createTransaction
}