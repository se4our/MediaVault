<script setup>
import { RouterLink, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { storeToRefs } from 'pinia';

const router = useRouter();
const authStore = useAuthStore();
const { token, user } = storeToRefs(authStore);

const logout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom shadow-sm">
    <div class="container">
      <RouterLink to="/" class="navbar-brand fw-bold text-primary">
        MediaVault
      </RouterLink>

      <div class="navbar-nav me-auto flex-row gap-3">
        <RouterLink to="/" class="nav-link" active-class="active fw-semibold text-primary">
          Главная
        </RouterLink>
        <RouterLink to="/items" class="nav-link" active-class="active fw-semibold text-primary">
          Каталог
        </RouterLink>
        
        <!-- Показываем ссылки только авторизованным -->
        <template v-if="token">
          <RouterLink to="/libraries" class="nav-link" active-class="active fw-semibold text-primary">
            Мои библиотеки
          </RouterLink>
          <RouterLink to="/loans" class="nav-link" active-class="active fw-semibold text-primary">
            Выдачи
          </RouterLink>
          <!-- Ссылка на админку только для ADMIN -->
          <RouterLink v-if="user?.role === 'ADMIN'" to="/admin" class="nav-link text-danger fw-bold" active-class="active">
            Админ-панель
          </RouterLink>
        </template>
      </div>

      <div class="d-flex align-items-center gap-2">
        <template v-if="token">
          <button class="btn btn-outline-secondary btn-sm" @click="logout">
            Выйти
          </button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="btn btn-outline-primary btn-sm">
            Вход
          </RouterLink>
          <RouterLink to="/register" class="btn btn-primary btn-sm">
            Регистрация
          </RouterLink>
        </template>
      </div>
    </div>
  </nav>
</template>