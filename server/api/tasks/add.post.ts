import Task from '../../db/models/Task';  // Value: модель для CRUD
import type { ITask } from '../../db/models/Task';
import type {Model} from "mongoose";  // Type-only: интерфейс для типизации

const TaskModel: Model<ITask> = Task;
export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { text, time, days, chatId, active = true } = body;

    if (!text?.trim() || !time || !chatId) {
        throw createError({
            statusCode: 400,
            statusMessage: 'text, time и chatId обязательны',
        });
    }

    if (!days || !Array.isArray(days) || days.length === 0) {
        throw createError({
            statusCode: 400,
            statusMessage: 'Выберите хотя бы один день недели',
        });
    }

    try {
        const newTask = new TaskModel({  // ← TaskModel
            text: text.trim(),
            time,
            days,
            active,
            chatId,
        });

        const savedTask = await newTask.save();
        return { success: true, task: savedTask };
    } catch (error: any) {
        console.error('Ошибка добавления задачи:', error);
        if (error.name === 'ValidationError') {
            throw createError({
                statusCode: 400,
                statusMessage: `Ошибка валидации: ${Object.values(error.errors).map((e: any) => e.message).join(', ')}`,
            });
        }
        throw createError({
            statusCode: 500,
            statusMessage: 'Ошибка сервера',
        });
    }
});