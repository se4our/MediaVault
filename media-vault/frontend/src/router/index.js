import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import HomeView from '../views/HomeView.vue';
import ItemsView from '../views/ItemsView.vue';
import LibrariesView from '../views/LibrariesView.vue';
import LibraryDetailView from '../views/LibraryDetailView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomeView, meta: { requiresAuth: false } },
    { path: '/items', component: ItemsView },
    { path: '/libraries', component: LibrariesView, meta: { requiresAuth: false} },
    { path: '/libraries/:id', component: LibraryDetailView, meta: { requiresAuth: false} },
    { path: '/login', component: LoginView },
    { path: '/register', component: RegisterView },
  ],
});

// Защита маршрутов (чтобы без логина не пускало на главную)
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  if (to.meta.requiresAuth && !token) {
    next('/login');
  } else {
    next();
  }
});

export default router;
