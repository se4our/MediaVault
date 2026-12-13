<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { librariesApi } from '../api/libraries';
import { useAuthStore } from '../stores/auth';
import LibraryMembersCard from '../components/library/LibraryMembersCard.vue';
import AddShelfItemForm from '../components/library/AddShelfItemForm.vue';
import ShelfItemCard from '../components/library/ShelfItemCard.vue';

const route = useRoute();
const libraryId = Number(route.params.id);
const authStore = useAuthStore();

const library = ref(null);
const loading = ref(false);
const error = ref('');

const shelfSearch = ref('');
const shelfStatusFilter = ref('');
const shelfTypeFilter = ref('');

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

const isOwner = computed(() => {
  return library.value?.owner_id === authStore.user?.id;
});

const canEditShelf = computed(() => {
  if (!library.value || !authStore.user) return false;
  if (isOwner.value) return true;
  const currentMember = library.value.members?.find(
    (m) => m.user_id === authStore.user.id,
  );
  return currentMember && currentMember.role !== 'VIEWER';
});

const filteredShelfItems = computed(() => {
  const items = library.value?.items || [];
  const q = shelfSearch.value.trim().toLowerCase();

  return items.filter((shelfItem) => {
    const matchesStatus =
      !shelfStatusFilter.value || shelfItem.status === shelfStatusFilter.value;

    const matchesType =
      !shelfTypeFilter.value || shelfItem.item?.type === shelfTypeFilter.value;

    const title = shelfItem.item?.title?.toLowerCase() || '';
    const author = shelfItem.item?.author?.toLowerCase() || '';
    const director = shelfItem.item?.director?.toLowerCase() || '';
    const matchesSearch =
      !q || title.includes(q) || author.includes(q) || director.includes(q);

    return matchesStatus && matchesType && matchesSearch;
  });
});

const resetShelfFilters = () => {
  shelfSearch.value = '';
  shelfTypeFilter.value = '';
  shelfStatusFilter.value = '';
};

const fetchData = async () => {
  loading.value = true;
  error.value = '';
  try {
    const libRes = await librariesApi.getOne(libraryId);
    library.value = libRes.data;
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка загрузки библиотеки';
  } finally {
    loading.value = false;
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

    <div v-else-if="library">
      <div class="mb-4">
        <div class="d-flex align-items-center gap-2 mb-1">
          <h1 class="h3 mb-0">{{ library.title }}</h1>
          <span v-if="!isOwner" class="badge bg-info text-dark">Общий доступ</span>
        </div>
        <p v-if="library.description" class="text-muted mb-0">
          {{ library.description }}
        </p>
      </div>

      <LibraryMembersCard
        :library="library"
        :is-owner="isOwner"
        :current-user-id="authStore.user?.id"
        @updated="fetchData"
        @error="(msg) => (error = msg)"
      />

      <AddShelfItemForm
        v-if="canEditShelf"
        :library-id="libraryId"
        :status-labels="statusLabels"
        @added="fetchData"
        @error="(msg) => (error = msg)"
      />

      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h2 class="h5 mb-0">
          Содержимое полки ({{ filteredShelfItems.length }} из {{ library.items?.length || 0 }})
        </h2>

        <div class="btn-group btn-group-sm" role="group">
          <button
            type="button"
            class="btn"
            :class="shelfStatusFilter === '' ? 'btn-primary' : 'btn-outline-primary'"
            @click="shelfStatusFilter = ''"
          >
            Все
          </button>
          <button
            v-for="(label, key) in statusLabels"
            :key="key"
            type="button"
            class="btn"
            :class="shelfStatusFilter === key ? 'btn-primary' : 'btn-outline-primary'"
            @click="shelfStatusFilter = key"
          >
            {{ label }}
          </button>
        </div>
      </div>

      <div v-if="library.items && library.items.length > 0" class="card shadow-sm mb-3">
        <div class="card-body py-2">
          <div class="row g-2 align-items-center">
            <div class="col-md-7">
              <input
                v-model="shelfSearch"
                type="text"
                class="form-control form-control-sm"
                placeholder="Поиск по названию, автору или режиссёру на полке..."
              />
            </div>
            <div class="col-md-3">
              <select v-model="shelfTypeFilter" class="form-select form-select-sm">
                <option value="">Все типы</option>
                <option value="BOOK">Книги</option>
                <option value="MOVIE">Фильмы</option>
              </select>
            </div>
            <div class="col-md-2">
              <button
                type="button"
                class="btn btn-outline-secondary btn-sm w-100"
                :disabled="!shelfSearch && !shelfTypeFilter && !shelfStatusFilter"
                @click="resetShelfFilters"
              >
                Сбросить
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!library.items || library.items.length === 0" class="alert alert-secondary">
        На этой полке пока пусто.
      </div>
      <div v-else-if="filteredShelfItems.length === 0" class="alert alert-secondary">
        По выбранному фильтру на полке ничего не найдено.
      </div>

      <div v-else class="d-flex flex-column gap-3">
        <ShelfItemCard
          v-for="shelfItem in filteredShelfItems"
          :key="shelfItem.id"
          :library-id="libraryId"
          :shelf-item="shelfItem"
          :can-edit="canEditShelf"
          :status-labels="statusLabels"
          :status-badge-classes="statusBadgeClasses"
          @updated="fetchData"
          @error="(msg) => (error = msg)"
        />
      </div>
    </div>
  </div>
</template>
