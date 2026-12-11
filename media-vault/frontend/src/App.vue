<template>
  <Navbar />
  <router-view></router-view>
</template>

<script setup>
import Navbar from './components/Navbar.vue';
</script>

<style>
/* Сюда можно добавить общие стили, если нужно */
body {
  font-family: Arial, sans-serif;
  margin: 0;
  padding: 0;
  background-color: #f9f9f9;
}
</style>
