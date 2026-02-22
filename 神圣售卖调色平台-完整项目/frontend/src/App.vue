<template>
  <div id="app">
    <NavBar v-if="!isAdminRoute" />
    <AdminNav v-else-if="isAdminRoute" />
    <main :class="{ 'has-nav': !isAdminRoute, 'has-admin-nav': isAdminRoute }">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </main>
    <Footer v-if="!isAdminRoute" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import NavBar from '@/components/NavBar.vue'
import AdminNav from '@/components/AdminNav.vue'
import Footer from '@/components/Footer.vue'

const route = useRoute()
const isAdminRoute = computed(() => route.path.startsWith('/admin'))
</script>

<style lang="scss">
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

main {
  flex: 1;

  &.has-nav {
    padding-top: 70px;
  }

  &.has-admin-nav {
    padding-top: 60px;
    padding-left: 250px;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  main.has-admin-nav {
    padding-left: 0;
    padding-top: 120px;
  }
}
</style>
