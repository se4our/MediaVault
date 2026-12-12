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
  <header class="navbar">
    <div class="navbar-inner">
      <div class="nav-links">
        <RouterLink to="/" class="brand">MediaVault</RouterLink>
        <RouterLink to="/" class="nav-item">Главная</RouterLink>
        <RouterLink to="/items" class="nav-item">Каталог</RouterLink>
        <RouterLink to="/libraries" class="nav-item">Мои библиотеки</RouterLink>
      </div>

      <div class="nav-actions">
        <template v-if="isAuth()">
          <button class="btn-secondary" @click="logout">Выйти</button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="nav-item">Вход</RouterLink>
          <RouterLink to="/register" class="btn-register">Регистрация</RouterLink>
        </template>
      </div>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  background-color: var(--surface);
  border-bottom: 1px solid var(--border);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}

.navbar-inner {
  max-width: 900px;
  margin: 0 auto;
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-links,
.nav-actions {
  display: flex;
  align-items: center;
  gap: 20px;
}

.brand {
  font-weight: 700;
  font-size: 18px;
  color: var(--primary);
  text-decoration: none;
  margin-right: 8px;
}

.nav-item {
  color: var(--text-muted);
  text-decoration: none;
  font-size: 15px;
  font-weight: 500;
  transition: color 0.2s;
}

.nav-item:hover,
.nav-item.router-link-exact-active {
  color: var(--primary);
}

.btn-register {
  background-color: var(--primary);
  color: #ffffff;
  text-decoration: none;
  padding: 7px 14px;
  border-radius: var(--radius);
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.btn-register:hover {
  background-color: var(--primary-hover);
}
</style>
