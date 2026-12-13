<script setup>
import { RouterLink } from 'vue-router';
</script>

<template>
  <div class="row justify-content-center mt-5">
    <div class="col-md-6 col-lg-5">
      <div class="card shadow-sm text-center">
        <div class="card-body p-5">
          <div class="display-1 fw-bold text-primary mb-2">404</div>
          <h1 class="h4 mb-3">Страница не найдена</h1>
          <p class="text-muted small mb-4">
            Похоже, такой страницы не существует или она была перемещена.
          </p>
          <RouterLink to="/" class="btn btn-primary">
            Вернуться на главную
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>
