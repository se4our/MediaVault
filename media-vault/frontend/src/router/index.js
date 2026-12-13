import { createRouter, createWebHistory } from 'vue-router';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import HomeView from '../views/HomeView.vue';
import ItemsView from '../views/ItemsView.vue';
import LibrariesView from '../views/LibrariesView.vue';
import LibraryDetailView from '../views/LibraryDetailView.vue';
import LoansView from '../views/LoansView.vue';
import NotFoundView from '../views/NotFoundView.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomeView, meta: { requiresAuth: true } },
    { path: '/items', component: ItemsView },
    { path: '/libraries', component: LibrariesView, meta: { requiresAuth: true } },
    { path: '/libraries/:id', component: LibraryDetailView, meta: { requiresAuth: true } },
    { path: '/loans', component: LoansView, meta: { requiresAuth: true } },
    { path: '/login', component: LoginView },
    { path: '/register', component: RegisterView },
    { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFoundView },
  ],
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  if (to.meta.requiresAuth && !token) {
    next('/login');
  } else {
    next();
  }
});

export default router;
