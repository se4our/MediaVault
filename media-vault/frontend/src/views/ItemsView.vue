<script setup>
import { ref, onMounted } from 'vue';
import { itemsApi } from '../api/items';

const API_URL = 'http://localhost:3000';

const items = ref([]);
const loading = ref(false);
const error = ref('');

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

const editingId = ref(null);
const editForm = ref({ ...initialForm });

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

const buildPayload = (source) => ({
  type: source.type,
  title: source.title,
  year: source.year ? Number(source.year) : undefined,
  genre: source.genre || undefined,
  description: source.description || undefined,
  author: source.type === 'BOOK' ? source.author || undefined : undefined,
  pages: source.type === 'BOOK' && source.pages ? Number(source.pages) : undefined,
  director: source.type === 'MOVIE' ? source.director || undefined : undefined,
  duration_minutes:
    source.type === 'MOVIE' && source.duration_minutes
      ? Number(source.duration_minutes)
      : undefined,
});

const handleCreate = async () => {
  error.value = '';
  try {
    await itemsApi.create(buildPayload(form.value));
    form.value = { ...initialForm };
    await fetchItems();
  } catch (err) {
    const msg = err.response?.data?.message;
    error.value = Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка добавления';
  }
};

const startEdit = (item) => {
  editingId.value = item.id;
  editForm.value = {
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

const cancelEdit = () => {
  editingId.value = null;
};

const saveEdit = async (id) => {
  error.value = '';
  try {
    await itemsApi.update(id, buildPayload(editForm.value));
    editingId.value = null;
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
    <h1 class="h3 mb-4">Общий каталог (Книги и Фильмы)</h1>

    <div v-if="error" class="alert alert-danger" role="alert">
      {{ error }}
    </div>

    <!-- Форма добавления новой записи -->
    <form @submit.prevent="handleCreate" class="card shadow-sm mb-4">
      <div class="card-body">
        <h2 class="h5 card-title mb-3">Добавить новую запись</h2>

        <div class="row g-3">
          <div class="col-md-3">
            <select v-model="form.type" class="form-select">
              <option value="BOOK">Книга</option>
              <option value="MOVIE">Фильм</option>
            </select>
          </div>

          <div class="col-md-9">
            <input v-model="form.title" class="form-control" placeholder="Название *" required />
          </div>

          <div class="col-md-4">
            <input v-model="form.year" type="number" class="form-control" placeholder="Год выхода" />
          </div>

          <div class="col-md-8">
            <input v-model="form.genre" class="form-control" placeholder="Жанр" />
          </div>

          <div v-if="form.type === 'BOOK'" class="col-md-8">
            <input v-model="form.author" class="form-control" placeholder="Автор" />
          </div>
          <div v-if="form.type === 'BOOK'" class="col-md-4">
            <input
              v-model="form.pages"
              type="number"
              min="1"
              class="form-control"
              placeholder="Количество страниц"
            />
          </div>

          <div v-if="form.type === 'MOVIE'" class="col-md-8">
            <input v-model="form.director" class="form-control" placeholder="Режиссёр" />
          </div>
          <div v-if="form.type === 'MOVIE'" class="col-md-4">
            <input
              v-model="form.duration_minutes"
              type="number"
              min="1"
              class="form-control"
              placeholder="Длительность (мин)"
            />
          </div>

          <div class="col-12">
            <textarea
              v-model="form.description"
              class="form-control"
              rows="2"
              placeholder="Описание"
            ></textarea>
          </div>

          <div class="col-12">
            <button type="submit" class="btn btn-primary">Добавить</button>
          </div>
        </div>
      </div>
    </form>

    <!-- Блок поиска и фильтрации -->
    <div class="card shadow-sm mb-3">
      <div class="card-body py-3">
        <div class="row g-2 align-items-center">
          <div class="col-md-6">
            <input
              v-model="search"
              class="form-control"
              placeholder="Поиск по названию, автору или режиссёру..."
              @keyup.enter="applyFilters"
            />
          </div>
          <div class="col-md-3">
            <select v-model="filterType" class="form-select" @change="applyFilters">
              <option value="">Все типы</option>
              <option value="BOOK">Книги</option>
              <option value="MOVIE">Фильмы</option>
            </select>
          </div>
          <div class="col-md-3 d-flex gap-2">
            <button type="button" class="btn btn-primary flex-grow-1" @click="applyFilters">
              Найти
            </button>
            <button
              v-if="search || filterType"
              type="button"
              class="btn btn-outline-secondary"
              @click="resetFilters"
            >
              Сбросить
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Список элементов -->
    <div v-if="loading" class="text-center py-4 text-muted">Загрузка...</div>
    <div v-else-if="items.length === 0" class="alert alert-secondary">Ничего не найдено.</div>

    <div v-else class="d-flex flex-column gap-3">
      <div v-for="item in items" :key="item.id" class="card shadow-sm">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start gap-3">
            <div class="d-flex gap-3 align-items-start">
              <img
                v-if="item.cover_url"
                :src="`${API_URL}${item.cover_url}`"
                alt="Обложка"
                class="rounded border object-fit-cover flex-shrink-0"
                style="width: 72px; height: 104px"
              />
              <div
                v-else
                class="rounded border bg-light d-flex align-items-center justify-content-center text-muted text-center small p-1 flex-shrink-0"
                style="width: 72px; height: 104px; font-size: 11px"
              >
                Нет обложки
              </div>

              <div>
                <div class="d-flex align-items-center flex-wrap gap-2 mb-1">
                  <span
                    class="badge"
                    :class="item.type === 'BOOK' ? 'bg-info text-dark' : 'bg-warning text-dark'"
                  >
                    {{ item.type === 'BOOK' ? 'Книга' : 'Фильм' }}
                  </span>
                  <strong class="fs-5">{{ item.title }}</strong>
                  <span v-if="item.year" class="text-muted">({{ item.year }})</span>
                </div>

                <div v-if="item.genre" class="small text-muted mb-1">Жанр: {{ item.genre }}</div>

                <div v-if="item.type === 'BOOK' && (item.author || item.pages)" class="small">
                  <span v-if="item.author">Автор: {{ item.author }}. </span>
                  <span v-if="item.pages">Страниц: {{ item.pages }}</span>
                </div>

                <div
                  v-if="item.type === 'MOVIE' && (item.director || item.duration_minutes)"
                  class="small"
                >
                  <span v-if="item.director">Режиссёр: {{ item.director }}. </span>
                  <span v-if="item.duration_minutes">
                    Длительность: {{ item.duration_minutes }} мин.
                  </span>
                </div>

                <p v-if="item.description" class="mb-0 mt-2 small text-secondary">
                  {{ item.description }}
                </p>
              </div>
            </div>

            <div
              v-if="editingId !== item.id"
              class="d-flex flex-column gap-2 flex-shrink-0 align-items-end"
            >
              <div class="btn-group btn-group-sm">
                <button type="button" class="btn btn-outline-secondary" @click="startEdit(item)">
                  Изменить
                </button>
                <button type="button" class="btn btn-outline-danger" @click="handleDelete(item.id)">
                  Удалить
                </button>
              </div>

              <label class="btn btn-outline-primary btn-sm mb-0">
                {{ item.cover_url ? 'Сменить обложку' : 'Загрузить обложку' }}
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  class="d-none"
                  @change="handleCoverUpload(item.id, $event)"
                />
              </label>
            </div>
          </div>
          <!-- Встроенная форма редактирования карточки -->
          <div v-if="editingId === item.id" class="mt-3 pt-3 border-top">
            <div class="row g-2">
              <div class="col-md-3">
                <select v-model="editForm.type" class="form-select form-select-sm">
                  <option value="BOOK">Книга</option>
                  <option value="MOVIE">Фильм</option>
                </select>
              </div>

              <div class="col-md-9">
                <input
                  v-model="editForm.title"
                  class="form-control form-control-sm"
                  placeholder="Название *"
                  required
                />
              </div>

              <div class="col-md-4">
                <input
                  v-model="editForm.year"
                  type="number"
                  class="form-control form-control-sm"
                  placeholder="Год выхода"
                />
              </div>

              <div class="col-md-8">
                <input
                  v-model="editForm.genre"
                  class="form-control form-control-sm"
                  placeholder="Жанр"
                />
              </div>

              <div v-if="editForm.type === 'BOOK'" class="col-md-8">
                <input
                  v-model="editForm.author"
                  class="form-control form-control-sm"
                  placeholder="Автор"
                />
              </div>
              <div v-if="editForm.type === 'BOOK'" class="col-md-4">
                <input
                  v-model="editForm.pages"
                  type="number"
                  min="1"
                  class="form-control form-control-sm"
                  placeholder="Количество страниц"
                />
              </div>

              <div v-if="editForm.type === 'MOVIE'" class="col-md-8">
                <input
                  v-model="editForm.director"
                  class="form-control form-control-sm"
                  placeholder="Режиссёр"
                />
              </div>
              <div v-if="editForm.type === 'MOVIE'" class="col-md-4">
                <input
                  v-model="editForm.duration_minutes"
                  type="number"
                  min="1"
                  class="form-control form-control-sm"
                  placeholder="Длительность (мин)"
                />
              </div>

              <div class="col-12">
                <textarea
                  v-model="editForm.description"
                  class="form-control form-control-sm"
                  rows="2"
                  placeholder="Описание"
                ></textarea>
              </div>

              <div class="col-12 d-flex gap-2">
                <button type="button" class="btn btn-primary btn-sm" @click="saveEdit(item.id)">
                  Сохранить
                </button>
                <button type="button" class="btn btn-outline-secondary btn-sm" @click="cancelEdit">
                  Отмена
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Пагинация -->
      <nav v-if="totalPages > 1" class="mt-2">
        <ul class="pagination justify-content-center mb-0">
          <li class="page-item" :class="{ disabled: page === 1 }">
            <button type="button" class="page-link" @click="changePage(page - 1)">Назад</button>
          </li>
          <li class="page-item disabled">
            <span class="page-link text-dark">Страница {{ page }} из {{ totalPages }}</span>
          </li>
          <li class="page-item" :class="{ disabled: page === totalPages }">
            <button type="button" class="page-link" @click="changePage(page + 1)">Вперёд</button>
          </li>
        </ul>
      </nav>
    </div>
  </div>
</template>

