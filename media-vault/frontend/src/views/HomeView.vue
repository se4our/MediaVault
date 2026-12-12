<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { librariesApi } from '../api/libraries';
import { itemsApi } from '../api/items';

const authStore = useAuthStore();

const libraries = ref([]);
const totalCatalogItems = ref(0);
const loading = ref(true);

const fetchDashboard = async () => {
  loading.value = true;
  try {
    const [libsRes, itemsRes] = await Promise.all([
      librariesApi.getAll(),
      itemsApi.getAll({ limit: 1 }),
    ]);
    libraries.value = libsRes.data;
    totalCatalogItems.value = itemsRes.data.meta?.total || 0;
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
          <span v-if="authStore.user?.role" class="badge bg-primary-subtle text-primary border border-primary-subtle">
            Роль: {{ authStore.user.role }}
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
    <div v-if="!loading && libraries.length > 0">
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
  </div>
</template>
