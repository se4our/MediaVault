<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import { librariesApi } from '../api/libraries';
import { itemsApi } from '../api/items';
import { useAuthStore } from '../stores/auth';

const API_URL = 'http://localhost:3000';

const route = useRoute();
const libraryId = Number(route.params.id);
const authStore = useAuthStore();

const library = ref(null);
const loading = ref(false);
const error = ref('');

const editingShelfId = ref(null);

const shelfSearch = ref('');
const shelfStatusFilter = ref('');
const shelfTypeFilter = ref('');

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

const editForm = ref({
  status: 'PLANNING',
  rating: '',
  review: '',
});

const memberForm = ref({
  email: '',
  role: 'MEMBER',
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

const handleAdd = async () => {
  if (!addForm.value.item_id) {
    error.value = 'Выберите книгу или фильм из выпадающего списка';
    return;
  }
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
    clearSelectedCatalogItem();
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

const handleAddMember = async () => {
  if (!memberForm.value.email) return;
  error.value = '';
  try {
    await librariesApi.addMember(libraryId, {
      email: memberForm.value.email,
      role: memberForm.value.role,
    });
    memberForm.value = { email: '', role: 'MEMBER' };
    await fetchData();
  } catch (err) {
    const msg = err.response?.data?.message;
    error.value = Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка приглашения участника';
  }
};

const handleRemoveMember = async (memberId) => {
  if (!confirm('Удалить участника из библиотеки?')) return;
  error.value = '';
  try {
    await librariesApi.removeMember(libraryId, memberId);
    await fetchData();
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка удаления участника';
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

      <!-- Блок участников библиотеки -->
      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <h2 class="h5 card-title mb-3">
            Участники библиотеки ({{ (library.members?.length || 0) + 1 }})
          </h2>

          <form v-if="isOwner" @submit.prevent="handleAddMember" class="row g-2 mb-3">
            <div class="col-md-6">
              <input
                v-model="memberForm.email"
                type="email"
                class="form-control form-control-sm"
                placeholder="Email пользователя для приглашения..."
                required
              />
            </div>
            <div class="col-md-3">
              <select v-model="memberForm.role" class="form-select form-select-sm">
                <option value="MEMBER">Участник (может править)</option>
                <option value="VIEWER">Наблюдатель (только чтение)</option>
              </select>
            </div>
            <div class="col-md-3">
              <button type="submit" class="btn btn-primary btn-sm w-100">Пригласить</button>
            </div>
          </form>

          <ul class="list-group list-group-flush">
            <!-- Владелец -->
            <li class="list-group-item px-0 d-flex justify-content-between align-items-center">
              <div>
                <strong>{{ library.owner?.name || 'Владелец' }}</strong>
                <span v-if="library.owner?.email" class="text-muted small ms-2">
                  {{ library.owner.email }}
                </span>
                <span class="badge bg-warning text-dark ms-2">Владелец</span>
              </div>
            </li>

            <!-- Приглашённые участники -->
            <li
              v-for="m in library.members"
              :key="m.id"
              class="list-group-item px-0 d-flex justify-content-between align-items-center"
            >
              <div>
                <strong>{{ m.user?.name || 'Пользователь' }}</strong>
                <span class="text-muted small ms-2">{{ m.user?.email }}</span>
                <span
                  class="badge ms-2"
                  :class="m.role === 'VIEWER' ? 'bg-secondary' : 'bg-primary-subtle text-primary'"
                >
                  {{ m.role === 'VIEWER' ? 'Только просмотр' : 'Участник' }}
                </span>
              </div>

              <button
                v-if="isOwner || m.user_id === authStore.user?.id"
                type="button"
                class="btn btn-outline-danger btn-sm"
                @click="handleRemoveMember(m.id)"
              >
                {{ m.user_id === authStore.user?.id ? 'Выйти' : 'Удалить' }}
              </button>
            </li>
          </ul>
        </div>
      </div>

      <!-- Форма добавления из каталога на полку (только для владельца и MEMBER) -->
      <form v-if="canEditShelf" @submit.prevent="handleAdd" class="card shadow-sm mb-4">
        <div class="card-body">
          <h2 class="h5 card-title mb-3">Добавить на полку из общего каталога</h2>

          <div class="row g-3">
            <div class="col-12">
                <!-- Форма добавления из каталога на полку (только для владельца и MEMBER) -->
                <form v-if="canEditShelf" @submit.prevent="handleAdd" class="card shadow-sm mb-4">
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

                        <!-- Подсказка о выбранном элементе -->
                        <div v-if="selectedCatalogItem" class="form-text text-success">
                            Выбрано:
                            <strong>[{{ selectedCatalogItem.type === 'BOOK' ? 'Книга' : 'Фильм' }}] {{ selectedCatalogItem.title }}</strong>
                        </div>

                        <!-- Индикатор загрузки или пустого результата -->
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

                        <!-- Выпадающий список найденных книг и фильмов -->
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

      <!-- Заголовок, вкладки статусов и поиск по полке -->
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
        <div v-for="shelfItem in filteredShelfItems" :key="shelfItem.id" class="card shadow-sm">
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
                v-if="canEditShelf && editingShelfId !== shelfItem.id"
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
    </div>
  </div>
</template>
