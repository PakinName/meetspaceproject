<template>
  <div class="app-layout" v-if="isAuthenticated">
    <Navbar />
    <div class="main-content">
      <TopHeader />
      <main class="page-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>

  <div v-else>
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'
import TopHeader from './components/TopHeader.vue'

const route = useRoute()
const guestRoutes = ['Login', 'Register']

const isAuthenticated = computed(() =>
  !guestRoutes.includes(route.name) && !!localStorage.getItem('token')
)
</script>
