<script setup>
import { ref } from 'vue';
import { librariesApi } from '../../api/libraries';
import { itemsApi } from '../../api/items';

const props = defineProps({
  libraryId: {
    type: Number,
    required: true,
  },
  statusLabels: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['added', 'error']);

const catalogSearch = ref('');
const catalogResults = ref([]);
const selectedCatalogItem = ref(null);
const searchingCatalog = ref(false);
let searchTimeout = null;

const addForm = ref({
  item_id: '',
  status: 'PLANNING',
  rating: '',
  review: '',
});

const onCatalogSearchInput = () => {
  selectedCatalogItem.value = null;
  addForm.value.item_id = '';

  clearTimeout(searchTimeout);
  const query = catalogSearch.value.trim();
  if (!query) {
    catalogResults.value = [];
    return;
  }

  searchTimeout = setTimeout(async () => {
    searchingCatalog.value = true;
    try {
      const { data: res } = await itemsApi.getAll({ search: query, limit: 10 });
      catalogResults.value = res.data || [];
    } catch (err) {
      console.error('Ошибка поиска по каталогу:', err);
    } finally {
      searchingCatalog.value = false;
    }
  }, 300);
};

const selectCatalogItem = (item) => {
  selectedCatalogItem.value = item;
  addForm.value.item_id = item.id;
  catalogSearch.value = `${item.title}${item.year ? ` (${item.year})` : ''}`;
  catalogResults.value = [];
};

const clearSelectedCatalogItem = () => {
  selectedCatalogItem.value = null;
  addForm.value.item_id = '';
  catalogSearch.value = '';
  catalogResults.value = [];
};

const handleAdd = async () => {
  if (!addForm.value.item_id) {
    emit('error', 'Выберите книгу или фильм из выпадающего списка');
    return;
  }
  emit('error', '');
  const payload = {
    item_id: Number(addForm.value.item_id),
    status: addForm.value.status,
    rating: addForm.value.rating ? Number(addForm.value.rating) : undefined,
    review: addForm.value.review || undefined,
  };

  try {
    await librariesApi.addItem(props.libraryId, payload);
    addForm.value = { item_id: '', status: 'PLANNING', rating: '', review: '' };
    clearSelectedCatalogItem();
    emit('added');
  } catch (err) {
    const msg = err.response?.data?.message;
    emit('error', Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка добавления на полку');
  }
};
</script>

<template>
  <form @submit.prevent="handleAdd" class="card shadow-sm mb-4">
    <div class="card-body">
      <h2 class="h5 card-title mb-3">Добавить на полку из общего каталога</h2>

      <div class="row g-3">
        <div class="col-12 position-relative">
          <div class="input-group">
            <input
              v-model="catalogSearch"
              type="text"
              class="form-control"
              placeholder="Начните вводить название, автора или режиссёра..."
              autocomplete="off"
              @input="onCatalogSearchInput"
            />
            <button
              v-if="catalogSearch"
              type="button"
              class="btn btn-outline-secondary"
              @click="clearSelectedCatalogItem"
            >
              ✕
            </button>
          </div>

          <div v-if="selectedCatalogItem" class="form-text text-success">
            Выбрано:
            <strong
              >[{{ selectedCatalogItem.type === 'BOOK' ? 'Книга' : 'Фильм' }}]
              {{ selectedCatalogItem.title }}</strong
            >
          </div>

          <div
            v-else-if="catalogSearch.trim() && searchingCatalog"
            class="list-group position-absolute w-100 shadow-sm mt-1"
            style="z-index: 1000"
          >
            <div class="list-group-item text-muted small">Поиск в каталоге...</div>
          </div>

          <div
            v-else-if="catalogSearch.trim() && !searchingCatalog && catalogResults.length === 0"
            class="list-group position-absolute w-100 shadow-sm mt-1"
            style="z-index: 1000"
          >
            <div class="list-group-item text-muted small">Ничего не найдено</div>
          </div>

          <div
            v-if="catalogResults.length > 0"
            class="list-group position-absolute w-100 shadow mt-1"
            style="z-index: 1000; max-height: 260px; overflow-y: auto"
          >
            <button
              v-for="item in catalogResults"
              :key="item.id"
              type="button"
              class="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
              @click="selectCatalogItem(item)"
            >
              <div>
                <span
                  class="badge me-2"
                  :class="item.type === 'BOOK' ? 'bg-info text-dark' : 'bg-warning text-dark'"
                >
                  {{ item.type === 'BOOK' ? 'Книга' : 'Фильм' }}
                </span>
                <strong>{{ item.title }}</strong>
                <span v-if="item.year" class="text-muted ms-1">({{ item.year }})</span>
              </div>
              <small class="text-muted">
                {{ item.author || item.director || '' }}
              </small>
            </button>
          </div>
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
          <button type="submit" class="btn btn-primary" :disabled="!addForm.item_id">
            Добавить на полку
          </button>
        </div>
      </div>
    </div>
  </form>
</template>
