import Task from '../../db/models/Task';  // Value: модель для CRUD
import type { ITask } from '../../db/models/Task';
import type {Model} from "mongoose";  // Type-only: интерфейс для типизации

// Приведение: теперь TaskModel имеет точный тип Model<ITask>
const TaskModel: Model<ITask> = Task;

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const chatId: string | null = query.chatId ? String(query.chatId) : null;

    if (!chatId) {
        throw createError({ statusCode: 400, statusMessage: 'chatId обязателен' });
    }

    try {
        return await TaskModel.find({ chatId, active: true })  // ← Используй TaskModel
            .sort({ createdAt: -1 })
            .lean();
    } catch (error) {
        console.error('Ошибка получения задач:', error);
        throw createError({ statusCode: 500, statusMessage: 'Ошибка сервера' });
    }
});