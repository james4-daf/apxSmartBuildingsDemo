<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import occupancyData from './data/occupancies.json'

const route = useRoute()
const router = useRouter()
const occupancies = ref([])
const activities = ref({})

// Load data on component mount
occupancies.value = occupancyData.occupancies
activities.value = occupancyData.activities

// Navigation tabs
const tabs = [
  { id: 'summary', label: 'Summary', path: '/summary' },
  { id: 'scheduled', label: 'Scheduled Activities', path: '/scheduled' },
  { id: 'completed', label: 'Completed Activities', path: '/completed' }
]

// Get current active tab
const activeTab = computed(() => {
  const path = route.path
  if (path === '/' || path === '/summary') return 'summary'
  if (path === '/scheduled') return 'scheduled'
  if (path === '/completed') return 'completed'
  return null
})

// Navigate to tab
const navigateToTab = (path) => {
  router.push(path)
}

// Breadcrumb navigation
const breadcrumbs = computed(() => {
  const crumbs = [
    { name: 'Smart Buildings', path: '/', active: false }
  ]
  
  // Add tab breadcrumb
  if (activeTab.value) {
    const tab = tabs.find(t => t.id === activeTab.value)
    if (tab) {
      crumbs.push({ name: tab.label, path: tab.path, active: false })
    }
  }
  
  // Add activity detail breadcrumb if on detail page
  if (route.params.id) {
    const activityType = route.name?.replace('Detail', '').toLowerCase()
    if (activityType) {
      crumbs.push({ 
        name: `${activityType.charAt(0).toUpperCase() + activityType.slice(1)} Details`, 
        path: route.path, 
        active: true 
      })
    }
  }
  
  return crumbs
})

// Navigate to breadcrumb
const navigateToBreadcrumb = (crumb) => {
  if (!crumb.active) {
    router.push(crumb.path)
  }
}
</script>

<template>
  <div class="container-fluid">
    <!-- Header -->
    <div class="page-header">
      <h1 class="app-title">Smart Buildings <small class="app-subtitle">Occupancy Management System</small></h1>
    </div>

    <!-- Breadcrumb Navigation -->
    <nav aria-label="breadcrumb" class="breadcrumb-nav">
      <ol class="breadcrumb">
        <li 
          v-for="(crumb, index) in breadcrumbs" 
          :key="index"
          class="breadcrumb-item"
          :class="{ active: crumb.active }"
        >
          <a 
            v-if="!crumb.active" 
            href="#" 
            @click.prevent="navigateToBreadcrumb(crumb)"
            class="breadcrumb-link"
          >
            {{ crumb.name }}
          </a>
          <span v-else>{{ crumb.name }}</span>
        </li>
      </ol>
    </nav>

    <!-- Navigation Tabs -->
    <ul class="nav nav-tabs">
      <li 
        v-for="tab in tabs" 
        :key="tab.id"
        :class="{ active: activeTab === tab.id }"
      >
        <a href="#" @click.prevent="navigateToTab(tab.path)">
          {{ tab.label }}
        </a>
      </li>
    </ul>

    <!-- Router View -->
    <div class="tab-content">
      <router-view 
        :occupancies="occupancies" 
        :activities="activities"
      />
    </div>
  </div>
</template>

<style scoped>
.page-header {
  margin: 20px 0;
  border-bottom: 3px solid var(--apx-orange);
  padding-bottom: 15px;
}

.page-header h1 {
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 700;
}

.page-header small {
  color: var(--apx-medium-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 400;
}

/* Breadcrumb Styling */
.breadcrumb-nav {
  margin: 20px 0;
  padding: 15px 0;
  background: linear-gradient(135deg, rgba(235, 67, 23, 0.05) 0%, rgba(211, 55, 24, 0.05) 100%);
  border-radius: 8px;
  border-left: 4px solid var(--apx-orange);
}

.breadcrumb {
  background: transparent;
  margin: 0;
  padding: 0 20px;
}

.breadcrumb-item {
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  color: var(--apx-medium-gray);
}

.breadcrumb-item.active {
  color: var(--apx-dark-gray);
  font-weight: 700;
}

.breadcrumb-link {
  color: var(--apx-orange);
  text-decoration: none;
  transition: all 0.3s ease;
}

.breadcrumb-link:hover {
  color: var(--apx-red-orange);
  text-decoration: underline;
}

.breadcrumb-item + .breadcrumb-item::before {
  content: ">";
  color: var(--apx-light-gray);
  font-weight: 700;
  margin: 0 10px;
}

.nav-tabs {
  margin-bottom: 20px;
  border-bottom: 2px solid var(--apx-light-gray);
}

.nav-tabs > li > a {
  cursor: pointer;
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  color: var(--apx-medium-gray);
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.nav-tabs > li > a:hover {
  color: var(--apx-orange);
  border-color: var(--apx-orange);
  background-color: rgba(235, 67, 23, 0.05);
}

.nav-tabs > li.active > a {
  background-color: var(--apx-orange);
  border-color: var(--apx-orange);
  color: var(--apx-white);
  font-weight: 700;
}

.tab-content {
  min-height: 500px;
  padding: 20px 0;
}

/* APX Brand Logo Styling */
.app-title {
  font-family: 'Open Sans', sans-serif;
  font-weight: 800;
  color: var(--apx-dark-gray);
}

.app-subtitle {
  font-family: 'Raleway', sans-serif;
  font-weight: 400;
  color: var(--apx-medium-gray);
}
</style>
