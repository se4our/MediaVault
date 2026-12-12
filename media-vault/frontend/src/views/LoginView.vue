<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../api/axios';
import { useAuthStore } from '../stores/auth';

const email = ref('');
const password = ref('');
const error = ref('');
const router = useRouter();
const authStore = useAuthStore();

const handleLogin = async () => {
  error.value = '';
  try {
    const response = await api.post('/auth/login', {
      email: email.value,
      password: password.value,
    });

    authStore.setAuth(response.data.access_token, response.data.user);
    router.push('/');
  } catch (err) {
    const msg = err.response?.data?.message;
    error.value = Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка входа. Проверьте данные.';
  }
};
</script>

<template>
  <div class="row justify-content-center mt-5">
    <div class="col-md-5 col-lg-4">
      <div class="card shadow-sm">
        <div class="card-body p-4">
          <h2 class="h4 text-center mb-4">Вход в MediaVault</h2>

          <div v-if="error" class="alert alert-danger py-2 small" role="alert">
            {{ error }}
          </div>

          <form @submit.prevent="handleLogin">
            <div class="mb-3">
              <label class="form-label small text-muted mb-1">Email</label>
              <input
                v-model="email"
                type="email"
                class="form-control"
                placeholder="name@example.com"
                required
              />
            </div>

            <div class="mb-3">
              <label class="form-label small text-muted mb-1">Пароль</label>
              <input
                v-model="password"
                type="password"
                class="form-control"
                placeholder="Введите пароль"
                required
              />
            </div>

            <button type="submit" class="btn btn-primary w-100">
              Войти
            </button>
          </form>

          <p class="text-center text-muted small mt-3 mb-0">
            Нет аккаунта?
            <router-link to="/register" class="text-decoration-none">
              Зарегистрироваться
            </router-link>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
