// server/api/tasks/delete.post.ts
import Task from '../../db/models/Task';  // Value: модель для CRUD
import type { ITask } from '../../db/models/Task';
import type { Model } from 'mongoose';  // Type-only: интерфейс для типизации
import mongoose from 'mongoose';  // Для ObjectId

// Приведение: теперь TaskModel имеет точный тип Model<ITask>
const TaskModel: Model<ITask> = Task;

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { id: idRaw, chatId: chatIdRaw } = body;

    if (!idRaw || !chatIdRaw) {
        throw createError({ statusCode: 400, statusMessage: 'id и chatId обязательны' });
    }

    // Фикс типов: chatId к string, id к ObjectId
    const chatId: string = String(chatIdRaw);
    let objectId;
    try {
        objectId = new mongoose.Types.ObjectId(idRaw);  // ← Валидация ObjectId в отдельном try
    } catch {
        throw createError({ statusCode: 400, statusMessage: 'Неверный формат ID' });
    }

    try {
        const deletedTask = await TaskModel.findOneAndDelete({ _id: objectId, chatId });
        if (!deletedTask) {
            // Фикс warning: Return createError вместо throw — Nuxt обработает как response 404
            return createError({ statusCode: 404, statusMessage: 'Задача не найдена' });
        }
        return { success: true, deleted: true };
    } catch (error) {
        console.error('Ошибка удаления задачи:', error);
        throw createError({ statusCode: 500, statusMessage: 'Ошибка сервера' });
    }
});