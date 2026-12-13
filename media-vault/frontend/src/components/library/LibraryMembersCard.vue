<script setup>
import { ref } from 'vue';
import { librariesApi } from '../../api/libraries';

const props = defineProps({
  library: {
    type: Object,
    required: true,
  },
  isOwner: {
    type: Boolean,
    default: false,
  },
  currentUserId: {
    type: Number,
    default: null,
  },
});

const emit = defineEmits(['updated', 'error']);

const memberForm = ref({
  email: '',
  role: 'MEMBER',
});

const handleAddMember = async () => {
  if (!memberForm.value.email) return;
  emit('error', '');
  try {
    await librariesApi.addMember(props.library.id, {
      email: memberForm.value.email,
      role: memberForm.value.role,
    });
    memberForm.value = { email: '', role: 'MEMBER' };
    emit('updated');
  } catch (err) {
    const msg = err.response?.data?.message;
    emit('error', Array.isArray(msg) ? msg.join(', ') : msg || 'Ошибка приглашения участника');
  }
};

const handleRemoveMember = async (memberId) => {
  if (!confirm('Удалить участника из библиотеки?')) return;
  emit('error', '');
  try {
    await librariesApi.removeMember(props.library.id, memberId);
    emit('updated');
  } catch (err) {
    emit('error', err.response?.data?.message || 'Ошибка удаления участника');
  }
};
</script>

<template>
  <div class="card shadow-sm mb-4">
    <div class="card-body">
      <h2 class="h5 card-title mb-3">
        Участники библиотеки ({{ (library.members?.length || 0) + 1 }})
      </h2>

      <form v-if="isOwner" @submit.prevent="handleAddMember" class="row g-2 mb-3">
        <div class="col-md-6">
          <input
            v-model="memberForm.email"
            type="email"
            class="form-control form-control-sm"
            placeholder="Email пользователя для приглашения..."
            required
          />
        </div>
        <div class="col-md-3">
          <select v-model="memberForm.role" class="form-select form-select-sm">
            <option value="MEMBER">Участник (может править)</option>
            <option value="VIEWER">Наблюдатель (только чтение)</option>
          </select>
        </div>
        <div class="col-md-3">
          <button type="submit" class="btn btn-primary btn-sm w-100">Пригласить</button>
        </div>
      </form>

      <ul class="list-group list-group-flush">
        <!-- Владелец -->
        <li class="list-group-item px-0 d-flex justify-content-between align-items-center">
          <div>
            <strong>{{ library.owner?.name || 'Владелец' }}</strong>
            <span v-if="library.owner?.email" class="text-muted small ms-2">
              {{ library.owner.email }}
            </span>
            <span class="badge bg-warning text-dark ms-2">Владелец</span>
          </div>
        </li>

        <!-- Приглашённые участники -->
        <li
          v-for="m in library.members"
          :key="m.id"
          class="list-group-item px-0 d-flex justify-content-between align-items-center"
        >
          <div>
            <strong>{{ m.user?.name || 'Пользователь' }}</strong>
            <span class="text-muted small ms-2">{{ m.user?.email }}</span>
            <span
              class="badge ms-2"
              :class="m.role === 'VIEWER' ? 'bg-secondary' : 'bg-primary-subtle text-primary'"
            >
              {{ m.role === 'VIEWER' ? 'Только просмотр' : 'Участник' }}
            </span>
          </div>

          <button
            v-if="isOwner || m.user_id === currentUserId"
            type="button"
            class="btn btn-outline-danger btn-sm"
            @click="handleRemoveMember(m.id)"
          >
            {{ m.user_id === currentUserId ? 'Выйти' : 'Удалить' }}
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>
