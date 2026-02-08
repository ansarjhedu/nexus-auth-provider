const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const express= require('express');
const mongoose= require('mongoose');
const userRoutes= require('./routes/userRoute')
const cookieParser= require('cookie-parser')


const app=express();
const port= process.env.PORT || 5000;


mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Database connected successfully');
    })
    .catch((err) => {
        console.error('Error connecting to database:', err.message);
    });

app.use(cookieParser())
app.use(express.json())

app.use('/api/users',userRoutes)


app.get('/', (req,res)=>{
    res.send("Server is working")
})


app.listen(port,()=>{
    console.log(`Server is listening on port http://localhost:${port}`)
})