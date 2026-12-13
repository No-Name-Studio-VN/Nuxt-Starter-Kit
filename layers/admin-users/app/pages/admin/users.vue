<template>
  <div class="space-y-6">
    <AdminUsersManager />
  </div>
</template>

<script setup lang="ts">
import AdminUsersManager from '#layers/admin-users/app/components/admin/users/AdminUsersManager.vue';

definePageMeta({
  layout: 'dashboard',
  title: 'admin.users.title',
  breadcrumb: 'admin.users.heading',
  middleware: ['auth', 'admin'],
});

const { t } = useI18n();

useSeo({
  title: computed(() => t('admin.users.title')),
  description: computed(() => t('admin.users.desc')),
  type: 'website',
});
</script>
