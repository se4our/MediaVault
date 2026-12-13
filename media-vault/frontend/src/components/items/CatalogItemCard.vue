<script setup>
import { ref, computed } from 'vue';
import { itemsApi } from '../../api/items';
import { useAuthStore } from '../../stores/auth';

const API_URL = 'http://localhost:3000';

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['updated', 'deleted', 'error']);

const authStore = useAuthStore();
const isAuth = computed(() => Boolean(authStore.user));
const isAdmin = computed(() => authStore.user?.role === 'ADMIN');

const isEditing = ref(false);
const editForm = ref({
  type: 'BOOK',
  title: '',
  year: '',
  genre: '',
  description: '',
  author: '',
  pages: '',
  director: '',
  duration_minutes: '',
});

const startEdit = () => {
  isEditing.value = true;
  editForm.value = {
    type: props.item.type,
    title: props.item.title,
    year: props.item.year || '',
    genre: props.item.genre || '',
    description: props.item.description || '',
    author: props.item.author || '',
    pages: props.item.pages || '',
    director: props.item.director || '',
    duration_minutes: props.item.duration_minutes || '',
  };
};

const cancelEdit = () => {
  isEditing.value = false;
};

const saveEdit = async () => {
  emit('error', '');
  const payload = {
    type: editForm.value.type,
    title: editForm.value.title,
    year: editForm.value.year ? Number(editForm.value.year) : undefined,
    genre: editForm.value.genre || undefined,
    description: editForm.value.description || undefined,
    author: editForm.value.type === 'BOOK' ? editForm.value.author || undefined : undefined,
    pages:
      editForm.value.type === 'BOOK' && editForm.value.pages
        ? Number(editForm.value.pages)
        : undefined,
    director: editForm.value.type === 'MOVIE' ? editForm.value.director || undefined : undefined,
    duration_minutes:
      editForm.value.type === 'MOVIE' && editForm.value.duration_minutes
        ? Number(editForm.value.duration_minutes)
        : undefined,
  };

  try {
    await itemsApi.update(props.item.id, payload);
    isEditing.value = false;
    emit('updated');
  } catch (err) {
    const msg = err.response?.data?.message;
    emit('error', Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка сохранения');
  }
};

const handleCoverUpload = async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  emit('error', '');
  try {
    await itemsApi.uploadCover(props.item.id, file);
    emit('updated');
  } catch (err) {
    const msg = err.response?.data?.message;
    emit('error', Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка загрузки обложки');
  } finally {
    event.target.value = '';
  }
};

const handleDelete = async () => {
  if (!confirm('Удалить запись из каталога?')) return;
  emit('error', '');
  try {
    await itemsApi.remove(props.item.id);
    emit('deleted');
  } catch (err) {
    emit('error', err.response?.data?.message || 'Ошибка удаления');
  }
};
</script>

<template>
  <div class="card shadow-sm">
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
          v-if="isAuth && !isEditing"
          class="d-flex flex-column gap-2 flex-shrink-0 align-items-end"
        >
          <div class="btn-group btn-group-sm">
            <button type="button" class="btn btn-outline-secondary" @click="startEdit">
              Изменить
            </button>
            <button
              v-if="isAdmin"
              type="button"
              class="btn btn-outline-danger"
              @click="handleDelete"
            >
              Удалить
            </button>
          </div>

          <label class="btn btn-outline-primary btn-sm mb-0">
            {{ item.cover_url ? 'Сменить обложку' : 'Загрузить обложку' }}
            <input
              type="file"
              accept="image/jpeg,image/png"
              class="d-none"
              @change="handleCoverUpload"
            />
          </label>
        </div>
      </div>

      <!-- Встроенная форма редактирования карточки -->
      <div v-if="isEditing" class="mt-3 pt-3 border-top">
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
            <button type="button" class="btn btn-primary btn-sm" @click="saveEdit">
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
</template>
