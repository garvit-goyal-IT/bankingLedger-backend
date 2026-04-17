const mongoose= require('mongoose')

const ledgerSchema= new mongoose.Schema({
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"account",
        required: [true, "Ledger must be associated with an account"],
        index: true,
        immutable: true
    },
    amount: {
        type: Number,
        required: [true, "amount is required"],
        immutable: true
    },
    transaction : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "transaction",
        index: true,
        required:[true, "transaction is required field"],
        immutable: true
    },
    type: {
        type: String,
        enum: {
            values: ["CREDIT","DEBIT"],
            message: "type can be either credit or debit"
        },
        immutable: true,
        required: [true, "ledger type is requir ed"]
    }
})

function preventLedgerModification(){
    throw new Error("ledger entries can not be modified or deleted")
}

ledgerSchema.pre('findOneAndUpdate',preventLedgerModification)
ledgerSchema.pre('updateOne',preventLedgerModification)
ledgerSchema.pre('updateMany',preventLedgerModification)
ledgerSchema.pre('remove',preventLedgerModification)
ledgerSchema.pre('deleteMany',preventLedgerModification)
ledgerSchema.pre('deleteOne',preventLedgerModification)
ledgerSchema.pre('findOneAndDelete',preventLedgerModification)
ledgerSchema.pre('findOneAndReplace',preventLedgerModification)

const ledgerModel= mongoose.model("ledger", ledgerSchema)

module.exports= ledgerModel