<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { librariesApi } from '../api/libraries';

const libraries = ref([]);
const loading = ref(false);
const error = ref('');
const editingId = ref(null);

const form = ref({
  title: '',
  description: '',
});

const fetchLibraries = async () => {
  loading.value = true;
  error.value = '';
  try {
    const { data } = await librariesApi.getAll();
    libraries.value = data;
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка загрузки библиотек';
  } finally {
    loading.value = false;
  }
};

const handleSubmit = async () => {
  error.value = '';
  const payload = {
    title: form.value.title,
    description: form.value.description || undefined,
  };

  try {
    if (editingId.value) {
      await librariesApi.update(editingId.value, payload);
    } else {
      await librariesApi.create(payload);
    }
    resetForm();
    await fetchLibraries();
  } catch (err) {
    const msg = err.response?.data?.message;
    error.value = Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка сохранения';
  }
};

const startEdit = (lib) => {
  editingId.value = lib.id;
  form.value = {
    title: lib.title,
    description: lib.description || '',
  };
};

const resetForm = () => {
  editingId.value = null;
  form.value = { title: '', description: '' };
};

const handleDelete = async (id) => {
  if (!confirm('Удалить библиотеку вместе со всеми вещами на полке?')) return;
  error.value = '';
  try {
    await librariesApi.remove(id);
    await fetchLibraries();
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка удаления';
  }
};

onMounted(fetchLibraries);
</script>

<template>
  <div>
    <h1>Мои библиотеки</h1>

    <div v-if="error" style="color: var(--danger); margin-bottom: 15px; padding: 10px; border: 1px solid var(--danger); border-radius: var(--radius); background: #fef2f2;">
      {{ error }}
    </div>

    <form @submit.prevent="handleSubmit" style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px;">
      <h3 style="margin: 0 0 4px;">{{ editingId ? 'Редактировать библиотеку' : 'Создать новую библиотеку' }}</h3>

      <input v-model="form.title" placeholder="Название библиотеки (например, Домашняя полка) *" required />
      <textarea v-model="form.description" placeholder="Описание (необязательно)"></textarea>

      <div style="display: flex; gap: 10px;">
        <button type="submit">{{ editingId ? 'Сохранить' : 'Создать' }}</button>
        <button v-if="editingId" type="button" class="btn-secondary" @click="resetForm">Отмена</button>
      </div>
    </form>

    <div v-if="loading">Загрузка...</div>
    <div v-else-if="libraries.length === 0">У вас пока нет ни одной библиотеки.</div>
    <div v-else style="display: flex; flex-direction: column; gap: 10px;">
      <div v-for="lib in libraries" :key="lib.id" style="background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 15px; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
        <div style="text-align: left;">
          <RouterLink :to="`/libraries/${lib.id}`" style="display: block; font-size: 18px; font-weight: 600; color: var(--primary); text-decoration: none;">
            {{ lib.title }}
          </RouterLink>
          <p v-if="lib.description" style="margin: 6px 0 0; font-size: 0.9em; color: var(--text-muted);">
            {{ lib.description }}
          </p>
        </div>


        <div style="display: flex; gap: 6px; flex-shrink: 0;">
          <RouterLink :to="`/libraries/${lib.id}`" style="padding: 8px 14px; border-radius: var(--radius); background: var(--primary); color: #fff; text-decoration: none; font-size: 14px;">
            Открыть
          </RouterLink>
          <button class="btn-secondary" @click="startEdit(lib)">Изменить</button>
          <button class="btn-danger" @click="handleDelete(lib.id)">Удалить</button>
        </div>
      </div>
    </div>
  </div>
</template>
