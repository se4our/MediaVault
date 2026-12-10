<script setup>
import { RouterLink, useRouter } from 'vue-router';

const router = useRouter();
const isAuth = () => Boolean(localStorage.getItem('token'));

const logout = () => {
  localStorage.removeItem('token');
  router.push('/login');
};
</script>

<template>
  <nav style="display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; border-bottom: 1px solid #ddd; margin-bottom: 20px;">
    <div style="display: flex; gap: 15px;">
      <RouterLink to="/">Главная</RouterLink>
      <RouterLink to="/items">Каталог</RouterLink>
    </div>

    <div style="display: flex; gap: 15px; align-items: center;">
      <template v-if="isAuth()">
        <button @click="logout">Выйти</button>
      </template>
      <template v-else>
        <RouterLink to="/login">Вход</RouterLink>
        <RouterLink to="/register">Регистрация</RouterLink>
      </template>
    </div>
  </nav>
</template>
