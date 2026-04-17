require('dotenv').config()
const app = require('./src/app')
const connectToDB= require('./src/config/db')
 
app.listen(3000,()=>{
    console.log(`server started on http://localhost:3000 `)
})
connectToDB()