<script setup>
import { ref, onMounted } from 'vue';
import { itemsApi } from '../api/items';

const items = ref([]);
const loading = ref(false);
const error = ref('');
const editingId = ref(null);

const initialForm = {
  type: 'BOOK',
  title: '',
  year: '',
  genre: '',
  description: '',
  author: '',
  pages: '',
  director: '',
  duration_minutes: '',
};

const form = ref({ ...initialForm });

const fetchItems = async () => {
  loading.value = true;
  error.value = '';
  try {
    const { data } = await itemsApi.getAll();
    items.value = data;
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка загрузки каталога';
  } finally {
    loading.value = false;
  }
};

const handleSubmit = async () => {
  error.value = '';
  const payload = {
    type: form.value.type,
    title: form.value.title,
    year: form.value.year ? Number(form.value.year) : undefined,
    genre: form.value.genre || undefined,
    description: form.value.description || undefined,
    author: form.value.type === 'BOOK' ? form.value.author || undefined : undefined,
    pages: form.value.type === 'BOOK' && form.value.pages ? Number(form.value.pages) : undefined,
    director: form.value.type === 'MOVIE' ? form.value.director || undefined : undefined,
    duration_minutes: form.value.type === 'MOVIE' && form.value.duration_minutes ? Number(form.value.duration_minutes) : undefined,
  };

  try {
    if (editingId.value) {
      await itemsApi.update(editingId.value, payload);
    } else {
      await itemsApi.create(payload);
    }
    resetForm();
    await fetchItems();
  } catch (err) {
    const msg = err.response?.data?.message;
    error.value = Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка сохранения';
  }
};

const startEdit = (item) => {
  editingId.value = item.id;
  form.value = {
    type: item.type,
    title: item.title,
    year: item.year || '',
    genre: item.genre || '',
    description: item.description || '',
    author: item.author || '',
    pages: item.pages || '',
    director: item.director || '',
    duration_minutes: item.duration_minutes || '',
  };
};

const resetForm = () => {
  editingId.value = null;
  form.value = { ...initialForm };
};

const handleDelete = async (id) => {
  if (!confirm('Удалить запись из каталога?')) return;
  error.value = '';
  try {
    await itemsApi.remove(id);
    await fetchItems();
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка удаления';
  }
};

onMounted(fetchItems);
</script>

<template>
  <div style="max-width: 800px; margin: 0 auto; padding: 20px;">
    <h1>Общий каталог (Книги и Фильмы)</h1>

    <div v-if="error" style="color: red; margin-bottom: 15px; padding: 10px; border: 1px solid red;">
      {{ error }}
    </div>

    <form @submit.prevent="handleSubmit" style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 30px; border: 1px solid #ccc; padding: 15px;">
      <h3>{{ editingId ? 'Редактировать запись' : 'Добавить новую запись' }}</h3>

      <select v-model="form.type">
        <option value="BOOK">Книга</option>
        <option value="MOVIE">Фильм</option>
      </select>

      <input v-model="form.title" placeholder="Название *" required />
      <input v-model="form.year" type="number" placeholder="Год выхода" />
      <input v-model="form.genre" placeholder="Жанр" />
      <textarea v-model="form.description" placeholder="Описание"></textarea>

      <template v-if="form.type === 'BOOK'">
        <input v-model="form.author" placeholder="Автор" />
        <input v-model="form.pages" type="number" min="1" placeholder="Количество страниц" />
      </template>

      <template v-if="form.type === 'MOVIE'">
        <input v-model="form.director" placeholder="Режиссёр" />
        <input v-model="form.duration_minutes" type="number" min="1" placeholder="Длительность (мин)" />
      </template>

      <div style="display: flex; gap: 10px;">
        <button type="submit">{{ editingId ? 'Сохранить' : 'Добавить' }}</button>
        <button v-if="editingId" type="button" @click="resetForm">Отмена</button>
      </div>
    </form>

    <div v-if="loading">Загрузка...</div>
    <div v-else-if="items.length === 0">Каталог пока пуст.</div>
    <div v-else style="display: flex; flex-direction: column; gap: 10px;">
      <div v-for="item in items" :key="item.id" style="border: 1px solid #ddd; padding: 15px; display: flex; justify-content: space-between; align-items: flex-start;">
        <div>
          <strong>[{{ item.type === 'BOOK' ? 'Книга' : 'Фильм' }}] {{ item.title }}</strong>
          <span v-if="item.year"> ({{ item.year }})</span>
          <div v-if="item.genre" style="font-size: 0.9em; color: #666;">Жанр: {{ item.genre }}</div>
          <div v-if="item.type === 'BOOK' && (item.author || item.pages)" style="font-size: 0.9em;">
            <span v-if="item.author">Автор: {{ item.author }}. </span>
            <span v-if="item.pages">Страниц: {{ item.pages }}</span>
          </div>
          <div v-if="item.type === 'MOVIE' && (item.director || item.duration_minutes)" style="font-size: 0.9em;">
            <span v-if="item.director">Режиссёр: {{ item.director }}. </span>
            <span v-if="item.duration_minutes">Длительность: {{ item.duration_minutes }} мин.</span>
          </div>
          <p v-if="item.description" style="margin: 5px 0 0; font-size: 0.9em;">{{ item.description }}</p>
        </div>

        <div style="display: flex; gap: 5px;">
          <button @click="startEdit(item)">Изменить</button>
          <button @click="handleDelete(item.id)" style="color: red;">Удалить</button>
        </div>
      </div>
    </div>
  </div>
</template>
