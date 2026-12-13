<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { librariesApi } from '../api/libraries';
import { itemsApi } from '../api/items';

const API_URL = 'http://localhost:3000';
const authStore = useAuthStore();

const libraries = ref([]);
const recentItems = ref([]);
const topRatedItems = ref([]);
const totalCatalogItems = ref(0);
const loading = ref(true);

const fetchDashboard = async () => {
  loading.value = true;
  try {
    const [libsRes, itemsRes] = await Promise.all([
      librariesApi.getAll(),
      itemsApi.getAll({ limit: 4 }),
    ]);

    libraries.value = libsRes.data;
    recentItems.value = itemsRes.data.data || [];
    totalCatalogItems.value = itemsRes.data.meta?.total || 0;

    if (libraries.value.length > 0) {
      const details = await Promise.all(
        libraries.value.slice(0, 5).map((lib) => librariesApi.getOne(lib.id)),
      );

      const rated = [];
      for (const res of details) {
        const lib = res.data;
        for (const shelfItem of lib.items || []) {
          if (shelfItem.rating && shelfItem.rating >= 8 && shelfItem.item) {
            rated.push({
              ...shelfItem,
              libraryTitle: lib.title,
              libraryId: lib.id,
            });
          }
        }
      }

      rated.sort((a, b) => b.rating - a.rating);
      topRatedItems.value = rated.slice(0, 4);
    }
  } catch (err) {
    console.error('Ошибка загрузки сводки:', err);
  } finally {
    loading.value = false;
  }
};

onMounted(fetchDashboard);
</script>

<template>
  <div>
    <!-- Приветствие -->
    <div class="card shadow-sm mb-4">
      <div class="card-body p-4">
        <h1 class="h3 mb-2">
          Привет, {{ authStore.user?.name || 'читатель' }}!
        </h1>
        <p class="text-muted mb-0 d-flex align-items-center flex-wrap gap-2">
          <span>Добро пожаловать в <strong>MediaVault</strong> — вашу домашнюю библиотеку и фильмотеку.</span>
          <span
            v-if="authStore.user?.role === 'ADMIN'"
            class="badge bg-primary-subtle text-primary border border-primary-subtle"
          >
            Роль: ADMIN
          </span>
        </p>
      </div>
    </div>

    <!-- Карточки статистики -->
    <div class="row g-3 mb-4">
      <div class="col-md-6">
        <div class="card shadow-sm h-100">
          <div class="card-body d-flex flex-column justify-content-between">
            <div>
              <div class="text-uppercase text-muted small fw-semibold">Мои библиотеки</div>
              <div class="display-6 fw-bold my-2">
                {{ loading ? '...' : libraries.length }}
              </div>
              <p class="text-muted small mb-3">
                Личные полки со статусами чтения, просмотра и оценками.
              </p>
            </div>
            <div>
              <RouterLink to="/libraries" class="btn btn-primary">
                Перейти к библиотекам
              </RouterLink>
            </div>
          </div>
        </div>
      </div>

      <div class="col-md-6">
        <div class="card shadow-sm h-100">
          <div class="card-body d-flex flex-column justify-content-between">
            <div>
              <div class="text-uppercase text-muted small fw-semibold">Общий каталог</div>
              <div class="display-6 fw-bold my-2">
                {{ loading ? '...' : totalCatalogItems }}
              </div>
              <p class="text-muted small mb-3">
                Доступные книги и фильмы, которые можно добавить на полку.
              </p>
            </div>
            <div>
              <RouterLink to="/items" class="btn btn-outline-secondary">
                Открыть каталог
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Быстрый доступ к библиотекам пользователя -->
    <div v-if="!loading && libraries.length > 0" class="mb-4">
      <h2 class="h5 mb-3">Быстрый переход на полки</h2>
      <div class="list-group shadow-sm">
        <RouterLink
          v-for="lib in libraries"
          :key="lib.id"
          :to="`/libraries/${lib.id}`"
          class="list-group-item list-group-item-action d-flex justify-content-between align-items-center py-3"
        >
          <span class="fw-medium">{{ lib.title }}</span>
          <span class="text-primary small fw-semibold">Открыть →</span>
        </RouterLink>
      </div>
    </div>
    
    <!-- Недавно добавленные в каталог -->
    <div v-if="!loading && recentItems.length > 0" class="mb-4">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="h5 mb-0">Недавно добавленные в каталог</h2>
        <RouterLink to="/items" class="small text-decoration-none">Весь каталог →</RouterLink>
      </div>

      <div class="row g-3">
        <div v-for="item in recentItems" :key="item.id" class="col-sm-6 col-lg-3">
          <div class="card shadow-sm h-100">
            <img
              v-if="item.cover_url"
              :src="`${API_URL}${item.cover_url}`"
              alt="Обложка"
              class="card-img-top object-fit-cover"
              style="height: 180px"
            />
            <div
              v-else
              class="bg-light border-bottom d-flex align-items-center justify-content-center text-muted small"
              style="height: 180px"
            >
              Нет обложки
            </div>

            <div class="card-body p-3">
              <div class="mb-1">
                <span
                  class="badge"
                  :class="item.type === 'BOOK' ? 'bg-info text-dark' : 'bg-warning text-dark'"
                >
                  {{ item.type === 'BOOK' ? 'Книга' : 'Фильм' }}
                </span>
              </div>
              <h3 class="h6 card-title mb-1 text-truncate" :title="item.title">
                {{ item.title }}
              </h3>
              <div class="small text-muted text-truncate">
                {{ item.author || item.director || (item.year ? `${item.year} г.` : 'Без автора') }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Высоко оценённые пользователем -->
    <div v-if="!loading && topRatedItems.length > 0" class="mb-4">
      <h2 class="h5 mb-3">Ваши фавориты (оценка 8–10)</h2>
      <div class="row g-3">
        <div v-for="fav in topRatedItems" :key="fav.id" class="col-md-6">
          <div class="card shadow-sm h-100">
            <div class="card-body d-flex justify-content-between align-items-center gap-3 py-3">
              <div class="text-truncate">
                <div class="fw-semibold text-truncate">{{ fav.item.title }}</div>
                <div class="small text-muted">
                  Полка:
                  <RouterLink :to="`/libraries/${fav.libraryId}`" class="text-decoration-none">
                    {{ fav.libraryTitle }}
                  </RouterLink>
                </div>
              </div>
              <span class="badge bg-success fs-6 flex-shrink-0">
                ★ {{ fav.rating }}/10
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
