<script setup lang="ts">
import { ref, computed, onMounted } from "vue";

interface Task {
  _id: string;
  text: string;
  time: string;
  days: string[];
  active: boolean;
  chatId: string;
  createdAt?: Date;
  updatedAt?: Date;
}

const text = ref("");
const time = ref("09:00");
const days = ref<string[]>([]);
const tasks = ref<Task[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

const hasDays = computed(() => days.value.length > 0);
const isFormValid = computed(() => text.value.trim() && hasDays.value);

async function loadTasks() {
  loading.value = true;
  error.value = null;
  console.log("*****************");
  const config = useRuntimeConfig();
  console.log(config.public.CHAT_ID);
  try {
    tasks.value = await $fetch("/api/tasks/list", {
      query: { chatId: config.public.CHAT_ID }
    });
  } catch (err) {
    console.error("Ошибка загрузки задач:", err);
    error.value = "Не удалось загрузить задачи. Попробуйте позже.";
    tasks.value = [];
  } finally {
    loading.value = false;
  }
}

async function addTask() {
  if (!text.value.trim()) {
    alert("Заполните текст задачи!");
    return;
  }
  if (!hasDays.value) {
    alert("Выберите хотя бы один день недели!");
    return;
  }
  loading.value = true;
  error.value = null;
  try {
    const config = useRuntimeConfig();
    await $fetch("/api/tasks/add", {
      method: "POST",
      body: {
        text: text.value,
        time: time.value,
        days: days.value,
        chatId: config.public.CHAT_ID,
        active: true
      }
    });
    // Очистка формы
    text.value = "";
    time.value = "09:00";
    days.value = [];
    await loadTasks();  // Перезагрузка списка
  } catch (err) {
    console.error("Ошибка добавления задачи:", err);
    error.value = "Не удалось добавить задачу!";
    alert(error.value);
  } finally {
    loading.value = false;
  }
}

async function deleteTask(id: string) {
  if (!confirm("Удалить задачу?")) return;
  loading.value = true;
  try {
    const config = useRuntimeConfig();
    await $fetch("/api/tasks/delete", {
      method: "POST",
      body: { id, chatId: config.public.CHAT_ID }
    });
    await loadTasks();
  } catch (err) {
    console.error("Ошибка удаления:", err);
    error.value = "Не удалось удалить задачу!";
  } finally {
    loading.value = false;
  }
}

onMounted(loadTasks);
</script>

<template>
  <v-container fluid>
    <v-row>
      <v-col cols="12" md="6">
        <v-textarea
            label="Текст"
            v-model="text"
            variant="outlined"
            rows="3"
            clearable
            :rules="[v => !!v?.trim() || 'Текст обязателен']"
        ></v-textarea>

        <v-text-field
            label="Время (HH:MM)"
            v-model="time"
            variant="outlined"
            type="time"
            clearable
            :rules="[v => /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(v || '') || 'Неверный формат времени (HH:MM)']"
        ></v-text-field>

        <!-- Чекбоксы без v-checkbox-group: общий v-model на массиве -->
        <v-row class="mt-2" dense>
          <v-col cols="6">
            <v-checkbox v-model="days" label="Пн" value="mon" color="primary" hide-details></v-checkbox>
          </v-col>
          <v-col cols="6">
            <v-checkbox v-model="days" label="Вт" value="tue" color="primary" hide-details></v-checkbox>
          </v-col>
          <v-col cols="6">
            <v-checkbox v-model="days" label="Ср" value="wed" color="primary" hide-details></v-checkbox>
          </v-col>
          <v-col cols="6">
            <v-checkbox v-model="days" label="Чт" value="thu" color="primary" hide-details></v-checkbox>
          </v-col>
          <v-col cols="6">
            <v-checkbox v-model="days" label="Пт" value="fri" color="primary" hide-details></v-checkbox>
          </v-col>
          <v-col cols="6">
            <v-checkbox v-model="days" label="Сб" value="sat" color="primary" hide-details></v-checkbox>
          </v-col>
          <v-col cols="12">
            <v-checkbox v-model="days" label="Нд" value="sun" color="primary" hide-details></v-checkbox>
          </v-col>
        </v-row>
        <v-alert v-if="!hasDays" type="warning" density="compact" class="mt-2">
          Выберите хотя бы один день недели.
        </v-alert>

        <v-btn
            color="primary"
            @click="addTask"
            :disabled="!isFormValid || loading"
            :loading="loading"
            block
        >
          Добавить задачу
        </v-btn>
      </v-col>

      <v-col cols="12" md="6">
        <v-divider class="my-4" />

        <v-alert v-if="error" type="error" density="compact" dismissible @click="error = null">
          {{ error }}
        </v-alert>

        <div v-if="loading" class="text-center pa-4">
          <v-progress-circular indeterminate size="large" color="primary"></v-progress-circular>
          <p class="mt-2">Загрузка задач...</p>
        </div>

        <v-list v-else density="compact">
          <v-list-item v-for="t in tasks" :key="t._id" two-line>
            <v-list-item-title>
              <v-chip size="small" color="info" class="mr-2">{{ t.time }}</v-chip>
              {{ t.text }}
            </v-list-item-title>
            <v-list-item-subtitle v-if="t.days?.length">
              Дни: {{ t.days.join(', ') }}
            </v-list-item-subtitle>
            <template #append>
              <v-btn
                  color="error"
                  size="small"
                  variant="text"
                  @click="deleteTask(t._id)"
                  :loading="loading"
                  icon="mdi-delete"
              ></v-btn>
            </template>
          </v-list-item>
        </v-list>

        <v-list-item v-if="!loading && !tasks.length" class="text-center text-grey">
          Нет задач. Добавьте первую!
        </v-list-item>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
/* Стили для горизонтального вида чекбоксов */
</style>