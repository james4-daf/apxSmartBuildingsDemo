import { createRouter, createWebHistory } from 'vue-router'
import OccupancySummary from '../components/OccupancySummary.vue'
import ScheduledActivities from '../components/ScheduledActivities.vue'
import CompletedActivities from '../components/CompletedActivities.vue'
import PreplanDetail from '../components/activity-details/PreplanDetail.vue'
import InspectionDetail from '../components/activity-details/InspectionDetail.vue'
import InvestigationDetail from '../components/activity-details/InvestigationDetail.vue'
import IncidentDetail from '../components/activity-details/IncidentDetail.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: OccupancySummary,
    meta: { title: 'Summary' }
  },
  {
    path: '/summary',
    name: 'Summary',
    component: OccupancySummary,
    meta: { title: 'Summary' }
  },
  {
    path: '/scheduled',
    name: 'ScheduledActivities',
    component: ScheduledActivities,
    meta: { title: 'Scheduled Activities' }
  },
  {
    path: '/completed',
    name: 'CompletedActivities',
    component: CompletedActivities,
    meta: { title: 'Completed Activities' }
  },
  // Activity Detail Routes
  {
    path: '/preplan/:id',
    name: 'PreplanDetail',
    component: PreplanDetail,
    meta: { title: 'Preplan Details' }
  },
  {
    path: '/inspection/:id',
    name: 'InspectionDetail',
    component: InspectionDetail,
    meta: { title: 'Inspection Details' }
  },
  {
    path: '/investigation/:id',
    name: 'InvestigationDetail',
    component: InvestigationDetail,
    meta: { title: 'Investigation Details' }
  },
  {
    path: '/incident/:id',
    name: 'IncidentDetail',
    component: IncidentDetail,
    meta: { title: 'Incident Details' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Update page title based on route
router.beforeEach((to, from, next) => {
  document.title = `Smart Buildings - ${to.meta.title}`
  next()
})

export default router
