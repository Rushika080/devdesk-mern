import app from './app.js';
import { connectDB } from './config/db.js';

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('MONGO_URI and JWT_SECRET are required');

await connectDB(MONGO_URI);
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
