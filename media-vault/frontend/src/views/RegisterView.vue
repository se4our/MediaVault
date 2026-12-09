<template>
  <div class="auth-container">
    <h2>Регистрация</h2>
    <form @submit.prevent="handleRegister">
      <input v-model="name" type="text" placeholder="Ваше имя" required />
      <input v-model="email" type="email" placeholder="Email" required />
      <input v-model="password" type="password" placeholder="Пароль (мин. 6 символов)" required />
      <select v-model="role">
        <option value="FRIEND">Друг (только просмотр)</option>
        <option value="OWNER">Владелец (полный доступ)</option>
      </select>
      <button type="submit">Создать аккаунт</button>
    </form>
    <p v-if="error" class="error">{{ error }}</p>
    <p>Уже есть аккаунт? <router-link to="/login">Войти</router-link></p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../api/axios';
import { useAuthStore } from '../stores/auth';

const name = ref('');
const email = ref('');
const password = ref('');
const role = ref('FRIEND');
const error = ref('');
const router = useRouter();
const authStore = useAuthStore();

const handleRegister = async () => {
  try {
    const response = await api.post('/auth/register', {
      name: name.value,
      email: email.value,
      password: password.value,
      role: role.value
    });
    
    authStore.setAuth(response.data.access_token, response.data.user);
    router.push('/');
  } catch (err) {
    error.value = err.response?.data?.message || 'Ошибка регистрации.';
  }
};
</script>

<style scoped>
.auth-container { 
  max-width: 350px; 
  margin: 80px auto; 
  padding: 30px; 
  border: 1px solid #ddd; 
  border-radius: 8px; 
  background-color: #fff; 
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  color: #333; /* <-- ВОТ ЭТО СДЕЛАЕТ ТЕКСТ ЧЕРНЫМ */
  text-align: center;
}
h2 {
  margin-top: 0;
  color: #2c3e50;
}
input { 
  width: 100%; 
  padding: 10px; 
  margin-bottom: 15px; 
  box-sizing: border-box; 
  border: 1px solid #ccc;
  border-radius: 4px;
}
button { 
  width: 100%; 
  padding: 10px; 
  background: #42b983; 
  color: white; 
  border: none; 
  border-radius: 4px;
  cursor: pointer; 
  font-size: 16px;
}
button:hover { background: #3aa876; }
.error { 
  color: #e74c3c; 
  margin-bottom: 10px;
}
p { margin-top: 15px; color: #555; }
a { color: #3498db; text-decoration: none; }
</style>