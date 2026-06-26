import mongoose from 'mongoose'

const connect=async ()=>{
    try {
        const connected = await mongoose.connect(process.env.MONGO_URI)
        console.log(`DB connected successfully to ${connected.connection.host}:${connected.connection.port}`)
    } catch (error) {
        console.log(error);
        process.exit(1);
    }
}
export default connect