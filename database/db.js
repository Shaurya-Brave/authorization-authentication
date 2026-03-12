const mongoose = require('mongoose');
require("node:dns/promises").setServers(["1.1.1.1", "8.8.8.8"]);   
const connectToDB = async ()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connect successfully');
    }catch(err){    
        console.log('Database connnection failed', err); 
        process.exit(1);
    }
}

module.exports = connectToDB;