<script setup>
import { ref, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { librariesApi } from '../api/libraries';

const libraries = ref([]);
const loading = ref(false);
const error = ref('');
const editingId = ref(null);

const form = ref({
  title: '',
  description: '',
});

const fetchLibraries = async () => {
  loading.value = true;
  error.value = '';
  try {
    const { data } = await librariesApi.getAll();
    libraries.value = data;
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка загрузки библиотек';
  } finally {
    loading.value = false;
  }
};

const handleSubmit = async () => {
  error.value = '';
  const payload = {
    title: form.value.title,
    description: form.value.description || undefined,
  };

  try {
    if (editingId.value) {
      await librariesApi.update(editingId.value, payload);
    } else {
      await librariesApi.create(payload);
    }
    resetForm();
    await fetchLibraries();
  } catch (err) {
    const msg = err.response?.data?.message;
    error.value = Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка сохранения';
  }
};

const startEdit = (lib) => {
  editingId.value = lib.id;
  form.value = {
    title: lib.title,
    description: lib.description || '',
  };
};

const resetForm = () => {
  editingId.value = null;
  form.value = { title: '', description: '' };
};

const handleDelete = async (id) => {
  if (!confirm('Удалить библиотеку вместе со всеми вещами на полке?')) return;
  error.value = '';
  try {
    await librariesApi.remove(id);
    await fetchLibraries();
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка удаления';
  }
};

onMounted(fetchLibraries);
</script>

<template>
  <div>
    <h1 class="h3 mb-4">Мои библиотеки</h1>

    <div v-if="error" class="alert alert-danger" role="alert">
      {{ error }}
    </div>

    <form @submit.prevent="handleSubmit" class="card shadow-sm mb-4">
      <div class="card-body">
        <h2 class="h5 card-title mb-3">
          {{ editingId ? 'Редактировать библиотеку' : 'Создать новую библиотеку' }}
        </h2>

        <div class="mb-3">
          <input
            v-model="form.title"
            class="form-control"
            placeholder="Название библиотеки (например, Домашняя полка) *"
            required
          />
        </div>

        <div class="mb-3">
          <textarea
            v-model="form.description"
            class="form-control"
            rows="2"
            placeholder="Описание (необязательно)"
          ></textarea>
        </div>

        <div class="d-flex gap-2">
          <button type="submit" class="btn btn-primary">
            {{ editingId ? 'Сохранить' : 'Создать' }}
          </button>
          <button
            v-if="editingId"
            type="button"
            class="btn btn-outline-secondary"
            @click="resetForm"
          >
            Отмена
          </button>
        </div>
      </div>
    </form>

    <div v-if="loading" class="text-center py-4 text-muted">Загрузка...</div>
    <div v-else-if="libraries.length === 0" class="alert alert-secondary">
      У вас пока нет ни одной библиотеки.
    </div>

    <div v-else class="d-flex flex-column gap-3">
      <div v-for="lib in libraries" :key="lib.id" class="card shadow-sm">
        <div class="card-body d-flex justify-content-between align-items-start gap-3">
          <div>
            <RouterLink
              :to="`/libraries/${lib.id}`"
              class="h5 text-decoration-none text-primary d-block mb-1"
            >
              {{ lib.title }}
            </RouterLink>
            <p v-if="lib.description" class="text-muted small mb-0">
              {{ lib.description }}
            </p>
          </div>

          <div class="d-flex gap-2 flex-shrink-0">
            <RouterLink :to="`/libraries/${lib.id}`" class="btn btn-primary btn-sm">
              Открыть
            </RouterLink>
            <div class="btn-group btn-group-sm">
              <button type="button" class="btn btn-outline-secondary" @click="startEdit(lib)">
                Изменить
              </button>
              <button type="button" class="btn btn-outline-danger" @click="handleDelete(lib.id)">
                Удалить
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
