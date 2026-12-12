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
    <div style="margin-bottom: 16px;">
      <RouterLink to="/libraries" style="color: var(--primary); text-decoration: none; font-size: 14px;">
        ← Назад к списку библиотек
      </RouterLink>
    </div>

    <div v-if="error" style="color: var(--danger); margin-bottom: 15px; padding: 10px; border: 1px solid var(--danger); border-radius: var(--radius); background: #fef2f2;">
      {{ error }}
    </div>

    <div v-if="loading && !library">Загрузка...</div>

    <template v-else-if="library">
      <h1 style="margin-bottom: 4px;">{{ library.title }}</h1>
      <p v-if="library.description" style="margin-top: 0; color: var(--text-muted); margin-bottom: 24px;">
        {{ library.description }}
      </p>

      <!-- Форма добавления из каталога на полку -->
      <form @submit.prevent="handleAdd" style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 28px; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px;">
        <h3 style="margin: 0 0 4px;">Добавить на полку из общего каталога</h3>

        <select v-model="addForm.item_id" required>
          <option value="" disabled>Выберите книгу или фильм...</option>
          <option v-for="item in catalogItems" :key="item.id" :value="item.id">
            [{{ item.type === 'BOOK' ? 'Книга' : 'Фильм' }}] {{ item.title }} {{ item.year ? `(${item.year})` : '' }}
          </option>
        </select>

        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <select v-model="addForm.status" style="flex: 2; min-width: 180px;">
            <option v-for="(label, key) in statusLabels" :key="key" :value="key">{{ label }}</option>
          </select>
          <input v-model="addForm.rating" type="number" min="1" max="10" placeholder="Оценка (1–10)" style="flex: 1; min-width: 140px;" />
        </div>

        <textarea v-model="addForm.review" placeholder="Личная заметка или отзыв (необязательно)"></textarea>

        <div>
          <button type="submit">Добавить на полку</button>
        </div>
      </form>

      <!-- Список вещей на полке -->
      <h3>Содержимое полки ({{ library.items?.length || 0 }})</h3>

      <div v-if="!library.items || library.items.length === 0">На этой полке пока пусто.</div>

      <div v-else style="display: flex; flex-direction: column; gap: 10px;">
        <div v-for="shelfItem in library.items" :key="shelfItem.id" style="background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 15px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 16px;">
            <div style="display: flex; gap: 14px; align-items: flex-start;">
              <img
                v-if="shelfItem.item?.cover_url"
                :src="`${API_URL}${shelfItem.item.cover_url}`"
                alt="Обложка"
                style="width: 64px; height: 92px; object-fit: cover; border-radius: 4px; border: 1px solid var(--border); flex-shrink: 0;"
              />
              <div>
                <strong>
                  [{{ shelfItem.item?.type === 'BOOK' ? 'Книга' : 'Фильм' }}] {{ shelfItem.item?.title }}
                </strong>
                <span v-if="shelfItem.item?.year"> ({{ shelfItem.item.year }})</span>

                <div style="margin-top: 6px; font-size: 0.9em; display: flex; gap: 12px; flex-wrap: wrap;">
                  <span>Статус: <strong>{{ statusLabels[shelfItem.status] || shelfItem.status }}</strong></span>
                  <span v-if="shelfItem.rating">Оценка: <strong>{{ shelfItem.rating }}/10</strong></span>
                </div>

                <p v-if="shelfItem.review" style="margin: 6px 0 0; font-size: 0.9em; color: var(--text-muted);">
                  «{{ shelfItem.review }}»
                </p>
              </div>
            </div>

            <div v-if="editingShelfId !== shelfItem.id" style="display: flex; gap: 6px; flex-shrink: 0;">
              <button class="btn-secondary" @click="startEdit(shelfItem)">Оценить / Статус</button>
              <button class="btn-danger" @click="handleRemove(shelfItem.id)">Убрать</button>
            </div>
          </div>

          <!-- Встроенная форма редактирования статуса/оценки/отзыва -->
          <div v-if="editingShelfId === shelfItem.id" style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border); display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
              <select v-model="editForm.status" style="flex: 2; min-width: 180px;">
                <option v-for="(label, key) in statusLabels" :key="key" :value="key">{{ label }}</option>
              </select>
              <input v-model="editForm.rating" type="number" min="1" max="10" placeholder="Оценка (1–10)" style="flex: 1; min-width: 140px;" />
            </div>
            <textarea v-model="editForm.review" placeholder="Личная заметка или отзыв"></textarea>
            <div style="display: flex; gap: 8px;">
              <button type="button" @click="saveEdit(shelfItem.id)">Сохранить</button>
              <button type="button" class="btn-secondary" @click="cancelEdit">Отмена</button>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
