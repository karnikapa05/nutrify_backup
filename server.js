const app=require('./app');
const connectdb=require('./config/db')
require('dotenv').config();
const startServer=()=>{
    connectdb();
    app.listen(process.env.port,()=>{
        console.log(`Server is Running on Port ${process.env.port}`)
    })
}
startServer()
