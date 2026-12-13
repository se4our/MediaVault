<script setup>
import { ref, onMounted } from 'vue';
import { itemsApi } from '../api/items';
import CreateItemForm from '../components/items/CreateItemForm.vue';
import CatalogItemCard from '../components/items/CatalogItemCard.vue';

const items = ref([]);
const loading = ref(false);
const error = ref('');

const search = ref('');
const filterType = ref('');
const page = ref(1);
const limit = 10;
const totalPages = ref(1);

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

const handleItemDeleted = () => {
  if (items.value.length === 1 && page.value > 1) {
    page.value -= 1;
  }
  fetchItems();
};

onMounted(fetchItems);
</script>

<template>
  <div>
    <h1 class="h3 mb-4">Общий каталог (Книги и Фильмы)</h1>

    <div v-if="error" class="alert alert-danger" role="alert">
      {{ error }}
    </div>

    <CreateItemForm @created="fetchItems" @error="(msg) => (error = msg)" />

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

    <div v-if="loading" class="text-center py-4 text-muted">Загрузка...</div>
    <div v-else-if="items.length === 0" class="alert alert-secondary">Ничего не найдено.</div>

    <div v-else class="d-flex flex-column gap-3">
      <CatalogItemCard
        v-for="item in items"
        :key="item.id"
        :item="item"
        @updated="fetchItems"
        @deleted="handleItemDeleted"
        @error="(msg) => (error = msg)"
      />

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
