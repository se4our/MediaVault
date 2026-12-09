<template>
  <div style="text-align: center; margin-top: 50px;">
    <h1>Добро пожаловать в MediaVault!</h1>
    <p>Вы вошли как: <strong>{{ authStore.user?.name }}</strong> (Роль: {{ authStore.user?.role }})</p>
    <button @click="logout" style="padding: 10px; background: red; color: white; border: none; margin-top: 20px; cursor: pointer;">Выйти</button>
    <p style="margin-top: 30px; color: gray;">Здесь завтра появится список книг и фильмов.</p>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const authStore = useAuthStore();
const router = useRouter();

const logout = () => {
  authStore.logout();
  router.push('/login');
};
</script>
