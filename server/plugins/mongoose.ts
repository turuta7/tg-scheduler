import { dbConnect } from '../db/connection';  // Относительный путь от plugins/ к db/

export default defineNitroPlugin(async () => {
    // Подключаемся один раз на старте Nitro (серверного runtime)
    try {
        await dbConnect();
        console.log('🟢 MongoDB подключена глобально на старте!');
    } catch (error) {
        console.error('🔴 Ошибка глобального подключения MongoDB:', error);
        // Не крашим сервер, но API будет падать на запросах
    }
});