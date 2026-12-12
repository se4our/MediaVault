<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { librariesApi } from '../api/libraries';
import { itemsApi } from '../api/items';

const API_URL = 'http://localhost:3000';

const route = useRoute();
const libraryId = Number(route.params.id);

const library = ref(null);
const catalogItems = ref([]);
const loading = ref(false);
const error = ref('');

const editingShelfId = ref(null);

const addForm = ref({
  item_id: '',
  status: 'PLANNING',
  rating: '',
  review: '',
});

const editForm = ref({
  status: 'PLANNING',
  rating: '',
  review: '',
});

const statusLabels = {
  PLANNING: 'В планах',
  IN_PROGRESS: 'Читаю / Смотрю',
  COMPLETED: 'Прочитано / Просмотрено',
  DROPPED: 'Брошено',
};

const statusBadgeClasses = {
  PLANNING: 'bg-secondary',
  IN_PROGRESS: 'bg-primary',
  COMPLETED: 'bg-success',
  DROPPED: 'bg-danger',
};

const fetchData = async () => {
  loading.value = true;
  error.value = '';
  try {
    const [libRes, itemsRes] = await Promise.all([
      librariesApi.getOne(libraryId),
      itemsApi.getAll({ limit: 50 }),
    ]);
    library.value = libRes.data;
    catalogItems.value = itemsRes.data.data;
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка загрузки библиотеки';
  } finally {
    loading.value = false;
  }
};

const handleAdd = async () => {
  if (!addForm.value.item_id) return;
  error.value = '';
  const payload = {
    item_id: Number(addForm.value.item_id),
    status: addForm.value.status,
    rating: addForm.value.rating ? Number(addForm.value.rating) : undefined,
    review: addForm.value.review || undefined,
  };

  try {
    await librariesApi.addItem(libraryId, payload);
    addForm.value = { item_id: '', status: 'PLANNING', rating: '', review: '' };
    await fetchData();
  } catch (err) {
    const msg = err.response?.data?.message;
    error.value = Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка добавления на полку';
  }
};

const startEdit = (shelfItem) => {
  editingShelfId.value = shelfItem.id;
  editForm.value = {
    status: shelfItem.status,
    rating: shelfItem.rating || '',
    review: shelfItem.review || '',
  };
};

const cancelEdit = () => {
  editingShelfId.value = null;
};

const saveEdit = async (shelfItemId) => {
  error.value = '';
  const payload = {
    status: editForm.value.status,
    rating: editForm.value.rating ? Number(editForm.value.rating) : undefined,
    review: editForm.value.review || undefined,
  };

  try {
    await librariesApi.updateItem(libraryId, shelfItemId, payload);
    editingShelfId.value = null;
    await fetchData();
  } catch (err) {
    const msg = err.response?.data?.message;
    error.value = Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка сохранения';
  }
};

const handleRemove = async (shelfItemId) => {
  if (!confirm('Убрать эту запись с полки?')) return;
  error.value = '';
  try {
    await librariesApi.removeItem(libraryId, shelfItemId);
    await fetchData();
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка удаления с полки';
  }
};

onMounted(fetchData);
</script>


<template>
  <div>
    <div class="mb-3">
      <RouterLink to="/libraries" class="text-decoration-none small">
        ← Назад к списку библиотек
      </RouterLink>
    </div>

    <div v-if="error" class="alert alert-danger" role="alert">
      {{ error }}
    </div>

    <div v-if="loading && !library" class="text-center py-4 text-muted">Загрузка...</div>

    <template v-else-if="library">
      <div class="mb-4">
        <h1 class="h3 mb-1">{{ library.title }}</h1>
        <p v-if="library.description" class="text-muted mb-0">
          {{ library.description }}
        </p>
      </div>

      <!-- Форма добавления из каталога на полку -->
      <form @submit.prevent="handleAdd" class="card shadow-sm mb-4">
        <div class="card-body">
          <h2 class="h5 card-title mb-3">Добавить на полку из общего каталога</h2>

          <div class="row g-3">
            <div class="col-12">
              <select v-model="addForm.item_id" class="form-select" required>
                <option value="" disabled>Выберите книгу или фильм...</option>
                <option v-for="item in catalogItems" :key="item.id" :value="item.id">
                  [{{ item.type === 'BOOK' ? 'Книга' : 'Фильм' }}] {{ item.title }}
                  {{ item.year ? `(${item.year})` : '' }}
                </option>
              </select>
            </div>

            <div class="col-md-8">
              <select v-model="addForm.status" class="form-select">
                <option v-for="(label, key) in statusLabels" :key="key" :value="key">
                  {{ label }}
                </option>
              </select>
            </div>

            <div class="col-md-4">
              <input
                v-model="addForm.rating"
                type="number"
                min="1"
                max="10"
                class="form-control"
                placeholder="Оценка (1–10)"
              />
            </div>

            <div class="col-12">
              <textarea
                v-model="addForm.review"
                class="form-control"
                rows="2"
                placeholder="Личная заметка или отзыв (необязательно)"
              ></textarea>
            </div>

            <div class="col-12">
              <button type="submit" class="btn btn-primary">Добавить на полку</button>
            </div>
          </div>
        </div>
      </form>

      <!-- Список вещей на полке -->
      <h2 class="h5 mb-3">Содержимое полки ({{ library.items?.length || 0 }})</h2>

      <div v-if="!library.items || library.items.length === 0" class="alert alert-secondary">
        На этой полке пока пусто.
      </div>

      <div v-else class="d-flex flex-column gap-3">
        <div v-for="shelfItem in library.items" :key="shelfItem.id" class="card shadow-sm">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start gap-3">
              <div class="d-flex gap-3 align-items-start">
                <img
                  v-if="shelfItem.item?.cover_url"
                  :src="`${API_URL}${shelfItem.item.cover_url}`"
                  alt="Обложка"
                  class="rounded border object-fit-cover flex-shrink-0"
                  style="width: 64px; height: 92px"
                />

                <div>
                  <div class="d-flex align-items-center flex-wrap gap-2 mb-1">
                    <span
                      class="badge"
                      :class="
                        shelfItem.item?.type === 'BOOK'
                          ? 'bg-info text-dark'
                          : 'bg-warning text-dark'
                      "
                    >
                      {{ shelfItem.item?.type === 'BOOK' ? 'Книга' : 'Фильм' }}
                    </span>
                    <strong class="fs-5">{{ shelfItem.item?.title }}</strong>
                    <span v-if="shelfItem.item?.year" class="text-muted">
                      ({{ shelfItem.item.year }})
                    </span>
                  </div>

                  <div class="d-flex align-items-center flex-wrap gap-2 mt-2">
                    <span
                      class="badge"
                      :class="statusBadgeClasses[shelfItem.status] || 'bg-secondary'"
                    >
                      {{ statusLabels[shelfItem.status] || shelfItem.status }}
                    </span>
                    <span v-if="shelfItem.rating" class="badge bg-light text-dark border">
                      Оценка: {{ shelfItem.rating }}/10
                    </span>
                  </div>

                  <p v-if="shelfItem.review" class="small text-secondary fst-italic mt-2 mb-0">
                    «{{ shelfItem.review }}»
                  </p>
                </div>
              </div>

              <div
                v-if="editingShelfId !== shelfItem.id"
                class="btn-group btn-group-sm flex-shrink-0"
              >
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  @click="startEdit(shelfItem)"
                >
                  Оценить / Статус
                </button>
                <button
                  type="button"
                  class="btn btn-outline-danger"
                  @click="handleRemove(shelfItem.id)"
                >
                  Убрать
                </button>
              </div>
            </div>

            <!-- Встроенная форма редактирования статуса/оценки/отзыва -->
            <div v-if="editingShelfId === shelfItem.id" class="mt-3 pt-3 border-top">
              <div class="row g-2">
                <div class="col-md-8">
                  <select v-model="editForm.status" class="form-select form-select-sm">
                    <option v-for="(label, key) in statusLabels" :key="key" :value="key">
                      {{ label }}
                    </option>
                  </select>
                </div>

                <div class="col-md-4">
                  <input
                    v-model="editForm.rating"
                    type="number"
                    min="1"
                    max="10"
                    class="form-control form-control-sm"
                    placeholder="Оценка (1–10)"
                  />
                </div>

                <div class="col-12">
                  <textarea
                    v-model="editForm.review"
                    class="form-control form-control-sm"
                    rows="2"
                    placeholder="Личная заметка или отзыв"
                  ></textarea>
                </div>

                <div class="col-12 d-flex gap-2">
                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    @click="saveEdit(shelfItem.id)"
                  >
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
      </div>
    </template>
  </div>
</template>
