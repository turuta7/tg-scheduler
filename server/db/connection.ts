import mongoose from 'mongoose';

const config = useRuntimeConfig();
const MONGODB_URI = config.mongodbUri;

if (!MONGODB_URI) {
    throw new Error('MONGODB_URI не задана!');
}

// Интерфейс для кэша
interface MongooseCache {
    conn: mongoose.Connection | null;
    promise: Promise<mongoose.Connection> | null;
}

// Расширение global (типизируем)
declare global {
    var mongoose: MongooseCache | undefined;
}

// Type guard: проверяет, определён ли cached
function isMongooseCache(cached: MongooseCache | undefined): cached is MongooseCache {
    return cached !== undefined && cached.conn !== undefined && cached.promise !== undefined;
}

// Кэширование: всегда инициализируем
let cached: MongooseCache = (global.mongoose ??= { conn: null, promise: null });

export async function dbConnect(): Promise<mongoose.Connection> {
    // Проверяем conn
    if (cached.conn) {
        return cached.conn;
    }

    // Проверяем promise
    if (!cached.promise) {
        const opts = { bufferCommands: false };
        cached.promise = mongoose.connect(MONGODB_URI, opts)
            .then((mongooseInstance) => {
                console.log('✅ MongoDB подключена');
                return mongooseInstance.connection;
            })
            .catch((error) => {
                console.error('❌ Ошибка MongoDB:', error);
                throw error;
            });
    }

    // Ждём promise
    cached.conn = await cached.promise;
    return cached.conn;
}