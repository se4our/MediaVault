<script setup>
import { ref, onMounted } from 'vue';
import { itemsApi } from '../api/items';

const API_URL = 'http://localhost:3000';

const items = ref([]);
const loading = ref(false);
const error = ref('');
const editingId = ref(null);

const search = ref('');
const filterType = ref('');
const page = ref(1);
const limit = 10;
const totalPages = ref(1);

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
    const { data: res } = await itemsApi.getAll({
      search: search.value || undefined,
      type: filterType.value || undefined,
      page: page.value,
      limit,
    });
    items.value = res.data;
    totalPages.value = res.meta.totalPages || 1;
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка загрузки каталога';
  } finally {
    loading.value = false;
  }
};

const applyFilters = () => {
  page.value = 1;
  fetchItems();
};

const resetFilters = () => {
  search.value = '';
  filterType.value = '';
  page.value = 1;
  fetchItems();
};

const changePage = (newPage) => {
  if (newPage < 1 || newPage > totalPages.value) return;
  page.value = newPage;
  fetchItems();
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

const handleCoverUpload = async (id, event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  error.value = '';
  try {
    await itemsApi.uploadCover(id, file);
    await fetchItems();
  } catch (err) {
    const msg = err.response?.data?.message;
    error.value = Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка загрузки обложки';
  } finally {
    event.target.value = '';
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
    if (items.value.length === 1 && page.value > 1) {
      page.value -= 1;
    }
    await fetchItems();
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка удаления';
  }
};

onMounted(fetchItems);
</script>

<template>
  <div>
    <h1>Общий каталог (Книги и Фильмы)</h1>

    <div v-if="error" style="color: var(--danger); margin-bottom: 15px; padding: 10px; border: 1px solid var(--danger); border-radius: var(--radius); background: #fef2f2;">
      {{ error }}
    </div>

    <form @submit.prevent="handleSubmit" style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px;">
      <h3 style="margin: 0 0 4px;">{{ editingId ? 'Редактировать запись' : 'Добавить новую запись' }}</h3>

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
        <button v-if="editingId" type="button" class="btn-secondary" @click="resetForm">Отмена</button>
      </div>
    </form>

    <!-- Блок поиска и фильтрации -->
    <div style="display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap;">
      <input
        v-model="search"
        placeholder="Поиск по названию, автору или режиссёру..."
        style="flex: 2; min-width: 220px;"
        @keyup.enter="applyFilters"
      />
      <select v-model="filterType" style="flex: 1; min-width: 140px;" @change="applyFilters">
        <option value="">Все типы</option>
        <option value="BOOK">Книги</option>
        <option value="MOVIE">Фильмы</option>
      </select>
      <button type="button" @click="applyFilters">Найти</button>
      <button v-if="search || filterType" type="button" class="btn-secondary" @click="resetFilters">Сбросить</button>
    </div>

    <div v-if="loading">Загрузка...</div>
    <div v-else-if="items.length === 0">Ничего не найдено.</div>
    <div v-else style="display: flex; flex-direction: column; gap: 10px;">
      <div v-for="item in items" :key="item.id" style="background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 15px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px;">
        <div style="display: flex; gap: 14px; align-items: flex-start;">
          <img
            v-if="item.cover_url"
            :src="`${API_URL}${item.cover_url}`"
            alt="Обложка"
            style="width: 72px; height: 104px; object-fit: cover; border-radius: 4px; border: 1px solid var(--border); flex-shrink: 0;"
          />
          <div
            v-else
            style="width: 72px; height: 104px; border-radius: 4px; border: 1px dashed var(--border); display: flex; align-items: center; justify-content: center; font-size: 11px; color: var(--text-muted); text-align: center; padding: 4px; flex-shrink: 0;"
          >
            Нет обложки
          </div>

          <div>
            <strong>[{{ item.type === 'BOOK' ? 'Книга' : 'Фильм' }}] {{ item.title }}</strong>
            <span v-if="item.year"> ({{ item.year }})</span>
            <div v-if="item.genre" style="font-size: 0.9em; color: var(--text-muted);">Жанр: {{ item.genre }}</div>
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
        </div>

        <div style="display: flex; flex-direction: column; gap: 6px; flex-shrink: 0; align-items: flex-end;">
          <div style="display: flex; gap: 6px;">
            <button class="btn-secondary" @click="startEdit(item)">Изменить</button>
            <button class="btn-danger" @click="handleDelete(item.id)">Удалить</button>
          </div>
          <label class="btn-secondary" style="padding: 6px 12px; border-radius: var(--radius); font-size: 13px; cursor: pointer; background-color: #e5e7eb; color: var(--text);">
            {{ item.cover_url ? 'Сменить обложку' : 'Загрузить обложку' }}
            <input type="file" accept="image/jpeg,image/png" style="display: none;" @change="handleCoverUpload(item.id, $event)" />
          </label>
        </div>
      </div>

      <!-- Пагинация -->
      <div v-if="totalPages > 1" style="display: flex; justify-content: center; align-items: center; gap: 12px; margin-top: 16px;">
        <button class="btn-secondary" :disabled="page === 1" @click="changePage(page - 1)">Назад</button>
        <span>Страница {{ page }} из {{ totalPages }}</span>
        <button class="btn-secondary" :disabled="page === totalPages" @click="changePage(page + 1)">Вперёд</button>
      </div>
    </div>
  </div>
</template>
