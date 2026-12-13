<script setup>
import { ref, computed, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { loansApi } from '../api/loans';
import { librariesApi } from '../api/libraries';
import { useAuthStore } from '../stores/auth';

const authStore = useAuthStore();

const loans = ref([]);
const myAvailableItems = ref([]);
const loading = ref(false);
const error = ref('');

const filterTab = ref('ALL');

const form = ref({
  itemId: '',
  borrowerEmail: '',
});

const fetchData = async () => {
  loading.value = true;
  error.value = '';
  try {
    const [loansRes, libsRes] = await Promise.all([
      loansApi.getAll(),
      librariesApi.getAll(),
    ]);
    loans.value = loansRes.data || [];

    const ownedLibs = (libsRes.data || []).filter(
      (lib) => lib.owner_id === authStore.user?.id,
    );

    if (ownedLibs.length > 0) {
      const details = await Promise.all(
        ownedLibs.map((lib) => librariesApi.getOne(lib.id)),
      );

      const available = [];
      for (const res of details) {
        const lib = res.data;
        for (const shelfItem of lib.items || []) {
          if (shelfItem.availability !== 'BORROWED' && shelfItem.item) {
            available.push({
              id: shelfItem.id,
              title: shelfItem.item.title,
              type: shelfItem.item.type,
              libraryTitle: lib.title,
            });
          }
        }

      }
      myAvailableItems.value = available;
    } else {
      myAvailableItems.value = [];
    }
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка загрузки выдач';
  } finally {
    loading.value = false;
  }
};

const filteredLoans = computed(() => {
  if (filterTab.value === 'ACTIVE') {
    return loans.value.filter((l) => !l.returned_at);
  }
  if (filterTab.value === 'RETURNED') {
    return loans.value.filter((l) => Boolean(l.returned_at));
  }
  return loans.value;
});

const handleCreate = async () => {
  if (!form.value.itemId || !form.value.borrowerEmail) return;
  error.value = '';
  try {
    await loansApi.create({
      itemId: Number(form.value.itemId),
      borrowerEmail: form.value.borrowerEmail.trim(),
    });
    form.value = { itemId: '', borrowerEmail: '' };
    await fetchData();
  } catch (err) {
    const msg = err.response?.data?.message;
    error.value = Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка оформления выдачи';
  }
};

const handleReturn = async (id) => {
  error.value = '';
  try {
    await loansApi.returnLoan(id);
    await fetchData();
  } catch (err) {
    const msg = err.response?.data?.message;
    error.value = Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка при возврате';
  }
};

const handleDelete = async (id) => {
  if (!confirm('Удалить запись о выдаче?')) return;
  error.value = '';
  try {
    await loansApi.remove(id);
    await fetchData();
  } catch (err) {
    const msg = err.response?.data?.message;
    error.value = Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка удаления';
  }
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

onMounted(fetchData);
</script>

<template>
  <div>
    <h1 class="h3 mb-4">Выдачи книг и фильмов</h1>

    <div v-if="error" class="alert alert-danger" role="alert">
      {{ error }}
    </div>

    <!-- Форма оформления новой выдачи -->
    <form @submit.prevent="handleCreate" class="card shadow-sm mb-4">
      <div class="card-body">
        <h2 class="h5 card-title mb-3">Одолжить вещь другу</h2>

        <div v-if="!loading && myAvailableItems.length === 0" class="small text-muted">
          У вас пока нет доступных книг или фильмов на собственных полках (или все уже одолжены).
        </div>

        <div v-else class="row g-3">
          <div class="col-md-6">
            <select v-model="form.itemId" class="form-select" required>
              <option value="" disabled>Выберите книгу или фильм с вашей полки...</option>
              <option v-for="item in myAvailableItems" :key="item.id" :value="item.id">
                [{{ item.type === 'BOOK' ? 'Книга' : 'Фильм' }}] {{ item.title }} ({{ item.libraryTitle }})
              </option>
            </select>
          </div>

          <div class="col-md-4">
            <input
              v-model="form.borrowerEmail"
              type="email"
              class="form-control"
              placeholder="Email друга..."
              required
            />
          </div>

          <div class="col-md-2">
            <button type="submit" class="btn btn-primary w-100">Одолжить</button>
          </div>
        </div>
      </div>
    </form>

    <!-- Заголовок и вкладки фильтрации -->
    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
      <h2 class="h5 mb-0">История выдач ({{ filteredLoans.length }})</h2>

      <div class="btn-group btn-group-sm" role="group">
        <button
          type="button"
          class="btn"
          :class="filterTab === 'ALL' ? 'btn-primary' : 'btn-outline-primary'"
          @click="filterTab = 'ALL'"
        >
          Все
        </button>
        <button
          type="button"
          class="btn"
          :class="filterTab === 'ACTIVE' ? 'btn-primary' : 'btn-outline-primary'"
          @click="filterTab = 'ACTIVE'"
        >
          На руках
        </button>
        <button
          type="button"
          class="btn"
          :class="filterTab === 'RETURNED' ? 'btn-primary' : 'btn-outline-primary'"
          @click="filterTab = 'RETURNED'"
        >
          Возвращено
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-center py-4 text-muted">Загрузка...</div>
    <div v-else-if="filteredLoans.length === 0" class="alert alert-secondary">
      Записей о выдачах пока нет.
    </div>

    <div v-else class="d-flex flex-column gap-3">
      <div v-for="loan in filteredLoans" :key="loan.id" class="card shadow-sm">
        <div class="card-body d-flex justify-content-between align-items-start gap-3">
          <div>
            <div class="d-flex align-items-center flex-wrap gap-2 mb-1">
              <span
                class="badge"
                :class="loan.returned_at ? 'bg-success' : 'bg-warning text-dark'"
              >
                {{ loan.returned_at ? 'Возвращено' : 'На руках' }}
              </span>

              <span
                class="badge"
                :class="
                  loan.borrower_id === authStore.user?.id
                    ? 'bg-info text-dark'
                    : 'bg-primary-subtle text-primary'
                "
              >
                {{ loan.borrower_id === authStore.user?.id ? 'Мне одолжили' : 'Я одолжил' }}
              </span>

              <strong class="fs-5">
                {{ loan.libraryItem?.item?.title || 'Без названия' }}
              </strong>
            </div>

            <div class="small text-muted">
              <span v-if="loan.libraryItem?.library">
                Библиотека:
                <RouterLink
                  :to="`/libraries/${loan.libraryItem.library.id}`"
                  class="text-decoration-none"
                >
                  {{ loan.libraryItem.library.title }}
                </RouterLink>
                ·
              </span>
              <span>
                Кому: <strong>{{ loan.borrower?.name || 'Пользователь' }}</strong> ({{ loan.borrower?.email }})
              </span>
            </div>

            <div class="small text-muted mt-1">
              Выдано: {{ formatDate(loan.borrowed_at) }}
              <span v-if="loan.returned_at"> · Возвращено: {{ formatDate(loan.returned_at) }}</span>
            </div>
          </div>

          <div class="btn-group btn-group-sm flex-shrink-0">
            <button
              v-if="!loan.returned_at"
              type="button"
              class="btn btn-outline-success"
              @click="handleReturn(loan.id)"
            >
              Вернуть
            </button>
            <button
              v-if="loan.libraryItem?.library?.owner_id === authStore.user?.id"
              type="button"
              class="btn btn-outline-danger"
              @click="handleDelete(loan.id)"
            >
              Удалить
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
