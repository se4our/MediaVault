<template>
    <div class="container mt-4">
      <h1 class="h3 mb-4">Панель администратора</h1>
      
      <div v-if="error" class="alert alert-danger" role="alert">
        {{ error }}
      </div>
  
      <ul class="nav nav-tabs mb-3">
        <li class="nav-item">
          <button class="nav-link" :class="{ active: activeTab === 'users' }" @click="activeTab = 'users'">
            Пользователи
          </button>
        </li>
        <li class="nav-item">
          <button class="nav-link" :class="{ active: activeTab === 'loans' }" @click="activeTab = 'loans'">
            Все выдачи
          </button>
        </li>
      </ul>
  
     
      <div v-if="activeTab === 'users'" class="card shadow-sm">
        <div class="card-body">
          <div v-if="loading" class="text-muted text-center py-3">Загрузка...</div>
          <table v-else class="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Имя</th>
                <th>Email</th>
                <th>Роль</th>
                <th>Дата регистрации</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in users" :key="user.id">
                <td>{{ user.id }}</td>
                <td>{{ user.name }}</td>
                <td>{{ user.email }}</td>
                <td>
                  
                  <select 
                    class="form-select form-select-sm" 
                    :class="user.role === 'ADMIN' ? 'border-danger text-danger fw-bold' : 'border-primary text-primary'"
                    :value="user.role" 
                    @change="changeRole(user.id, $event.target.value)"
                    style="width: 120px;"
                  >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
                <td>{{ new Date(user.created_at).toLocaleDateString() }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
  
     
      <div v-if="activeTab === 'loans'" class="card shadow-sm">
        <div class="card-body">
          <div v-if="loading" class="text-muted text-center py-3">Загрузка...</div>
          <table v-else class="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Вещь</th>
                <th>Кому выдали</th>
                <th>Статус</th>
                <th>Дата выдачи</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="loan in allLoans" :key="loan.id">
                <td>{{ loan.libraryItem?.item?.title || 'Неизвестно' }}</td>
                <td>{{ loan.borrower?.name }} ({{ loan.borrower?.email }})</td>
                <td>
                  <span class="badge" :class="loan.returned_at ? 'bg-success' : 'bg-warning text-dark'">
                    {{ loan.returned_at ? 'Возвращено' : 'На руках' }}
                  </span>
                </td>
                <td>{{ new Date(loan.borrowed_at).toLocaleDateString() }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import api from '../api/axios';
  
  const activeTab = ref('users');
  const users = ref([]);
  const allLoans = ref([]);
  const loading = ref(true);
  const error = ref('');
  
  const fetchAdminData = async () => {
    loading.value = true;
    error.value = '';
    try {
      const [usersRes, loansRes] = await Promise.all([
        api.get('/users'),
        api.get('/loans/all')
      ]);
      users.value = usersRes.data;
      allLoans.value = loansRes.data;
    } catch (err) {
      error.value = err.response?.data?.message || 'Ошибка загрузки данных';
    } finally {
      loading.value = false;
    }
  };
  
  const changeRole = async (userId, newRole) => {
    const currentUser = JSON.parse(localStorage.getItem('user'));
    if (currentUser?.id === userId) {
      alert('Вы не можете изменить свою собственную роль!');
      fetchAdminData();
      return;
    }
  
    try {
      await api.patch(`/users/${userId}/role`, { role: newRole });
      const userToUpdate = users.value.find(u => u.id === userId);
      if (userToUpdate) userToUpdate.role = newRole;
    } catch (err) {
      alert(err.response?.data?.message || 'Ошибка смены роли');
      fetchAdminData();
    }
  };
  
  onMounted(fetchAdminData);
  </script>