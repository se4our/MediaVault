<script setup>
import { ref } from 'vue';
import { itemsApi } from '../../api/items';

const emit = defineEmits(['created', 'error']);

const initialForm = {
  type: 'BOOK',
  title: '',
  year: '',
  genre: '',
  description: '',
  author: '',
  pages: '',
  director: '',
  duration_minutes: '',
};

const form = ref({ ...initialForm });

const handleCreate = async () => {
  emit('error', '');
  const payload = {
    type: form.value.type,
    title: form.value.title,
    year: form.value.year ? Number(form.value.year) : undefined,
    genre: form.value.genre || undefined,
    description: form.value.description || undefined,
    author: form.value.type === 'BOOK' ? form.value.author || undefined : undefined,
    pages: form.value.type === 'BOOK' && form.value.pages ? Number(form.value.pages) : undefined,
    director: form.value.type === 'MOVIE' ? form.value.director || undefined : undefined,
    duration_minutes:
      form.value.type === 'MOVIE' && form.value.duration_minutes
        ? Number(form.value.duration_minutes)
        : undefined,
  };

  try {
    await itemsApi.create(payload);
    form.value = { ...initialForm };
    emit('created');
  } catch (err) {
    const msg = err.response?.data?.message;
    emit('error', Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка добавления');
  }
};
</script>

<template>
  <form @submit.prevent="handleCreate" class="card shadow-sm mb-4">
    <div class="card-body">
      <h2 class="h5 card-title mb-3">Добавить новую запись</h2>

      <div class="row g-3">
        <div class="col-md-3">
          <select v-model="form.type" class="form-select">
            <option value="BOOK">Книга</option>
            <option value="MOVIE">Фильм</option>
          </select>
        </div>

        <div class="col-md-9">
          <input v-model="form.title" class="form-control" placeholder="Название *" required />
        </div>

        <div class="col-md-4">
          <input v-model="form.year" type="number" class="form-control" placeholder="Год выхода" />
        </div>

        <div class="col-md-8">
          <input v-model="form.genre" class="form-control" placeholder="Жанр" />
        </div>

        <div v-if="form.type === 'BOOK'" class="col-md-8">
          <input v-model="form.author" class="form-control" placeholder="Автор" />
        </div>
        <div v-if="form.type === 'BOOK'" class="col-md-4">
          <input
            v-model="form.pages"
            type="number"
            min="1"
            class="form-control"
            placeholder="Количество страниц"
          />
        </div>

        <div v-if="form.type === 'MOVIE'" class="col-md-8">
          <input v-model="form.director" class="form-control" placeholder="Режиссёр" />
        </div>
        <div v-if="form.type === 'MOVIE'" class="col-md-4">
          <input
            v-model="form.duration_minutes"
            type="number"
            min="1"
            class="form-control"
            placeholder="Длительность (мин)"
          />
        </div>

        <div class="col-12">
          <textarea
            v-model="form.description"
            class="form-control"
            rows="2"
            placeholder="Описание"
          ></textarea>
        </div>

        <div class="col-12">
          <button type="submit" class="btn btn-primary">Добавить</button>
        </div>
      </div>
    </div>
  </form>
</template>
