import mongoose, { Schema, Document, Model, Types } from 'mongoose';  // ← Добавь Types

export interface ITask extends Document {
    _id: Types.ObjectId;  // ← Измени на ObjectId (не string!)
    text: string;
    time: string;  // HH:MM
    days: string[];  // ['mon', 'tue', ...]
    active: boolean;
    chatId: string;
    createdAt?: Date;
    updatedAt?: Date;
}

// Опционально: Интерфейс для lean() вывода (где _id = string)
export interface ITaskLean {
    _id: string;  // string для JSON
    text: string;
    time: string;
    days: string[];
    active: boolean;
    chatId: string;
    createdAt?: Date;
    updatedAt?: Date;
}

const TaskSchema: Schema<ITask> = new Schema<ITask>({
    text: { type: String, required: true, trim: true },
    time: { type: String, required: true, match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Неверный формат времени (HH:MM)'] },
    days: [{
        type: String,
        enum: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
    }],
    active: { type: Boolean, default: true },
    chatId: { type: String, required: true },
}, {
    timestamps: true,
});

// Индекс для быстрых запросов по chatId
TaskSchema.index({ chatId: 1 });

const Task = mongoose.models.Task || mongoose.model<ITask>('Task', TaskSchema);

export const TaskModel: Model<ITask> = Task;

export default Task;