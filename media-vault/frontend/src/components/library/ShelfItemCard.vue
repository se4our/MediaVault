<script setup>
import { ref } from 'vue';
import { librariesApi } from '../../api/libraries';

const API_URL = 'http://localhost:3000';

const props = defineProps({
  libraryId: {
    type: Number,
    required: true,
  },
  shelfItem: {
    type: Object,
    required: true,
  },
  canEdit: {
    type: Boolean,
    default: false,
  },
  statusLabels: {
    type: Object,
    required: true,
  },
  statusBadgeClasses: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['updated', 'error']);

const isEditing = ref(false);
const editForm = ref({
  status: 'PLANNING',
  rating: '',
  review: '',
});

const startEdit = () => {
  isEditing.value = true;
  editForm.value = {
    status: props.shelfItem.status,
    rating: props.shelfItem.rating || '',
    review: props.shelfItem.review || '',
  };
};

const cancelEdit = () => {
  isEditing.value = false;
};

const saveEdit = async () => {
  emit('error', '');
  const payload = {
    status: editForm.value.status,
    rating: editForm.value.rating ? Number(editForm.value.rating) : undefined,
    review: editForm.value.review || undefined,
  };

  try {
    await librariesApi.updateItem(props.libraryId, props.shelfItem.id, payload);
    isEditing.value = false;
    emit('updated');
  } catch (err) {
    const msg = err.response?.data?.message;
    emit('error', Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка сохранения');
  }
};

const handleRemove = async () => {
  if (!confirm('Убрать эту запись с полки?')) return;
  emit('error', '');
  try {
    await librariesApi.removeItem(props.libraryId, props.shelfItem.id);
    emit('updated');
  } catch (err) {
    emit('error', err.response?.data?.message || 'Ошибка удаления с полки');
  }
};
</script>

<template>
  <div class="card shadow-sm">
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
                  shelfItem.item?.type === 'BOOK' ? 'bg-info text-dark' : 'bg-warning text-dark'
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

              <span
                class="badge"
                :class="
                  shelfItem.availability === 'BORROWED'
                    ? 'bg-danger-subtle text-danger-emphasis border border-danger-subtle'
                    : 'bg-light text-secondary border'
                "
              >
                {{ shelfItem.availability === 'BORROWED' ? 'Одолжено' : 'На полке' }}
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

        <div v-if="canEdit && !isEditing" class="btn-group btn-group-sm flex-shrink-0">
          <button type="button" class="btn btn-outline-secondary" @click="startEdit">
            Оценить / Статус
          </button>
          <button type="button" class="btn btn-outline-danger" @click="handleRemove">
            Убрать
          </button>
        </div>
      </div>

      <!-- Встроенная форма редактирования статуса/оценки/отзыва -->
      <div v-if="isEditing" class="mt-3 pt-3 border-top">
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
