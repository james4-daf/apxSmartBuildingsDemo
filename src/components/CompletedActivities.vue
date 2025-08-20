<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const props = defineProps({
  occupancies: {
    type: Array,
    required: true
  },
  activities: {
    type: Object,
    required: true
  }
})

const route = useRoute()
const router = useRouter()

const selectedOccupancy = ref('')
const selectedActivityType = ref('all')
const dateRange = ref({
  startDate: '',
  endDate: ''
})
const exportFormat = ref('PDF')

const getOccupancyById = (id) => {
  // Search in main occupancies
  let occupancy = props.occupancies.find(o => o.id === id)
  if (occupancy) return occupancy
  
  // Search in children
  for (const parent of props.occupancies) {
    if (parent.children) {
      occupancy = parent.children.find(child => child.id === id)
      if (occupancy) return occupancy
    }
  }
  return null
}

const getParentOccupancy = (childId) => {
  for (const parent of props.occupancies) {
    if (parent.children) {
      const child = parent.children.find(c => c.id === childId)
      if (child) return parent
    }
  }
  return null
}

const getCompletedActivities = computed(() => {
  let activities = []
  
  // Combine all completed activities
  activities = [
    ...props.activities.preplans.filter(p => p.status === 'Completed'),
    ...props.activities.inspections.filter(i => i.status === 'Completed'),
    ...props.activities.investigations.filter(inv => inv.status === 'Resolved'),
    ...props.activities.incidents.filter(inc => inc.status === 'Resolved')
  ]
  
  // Filter by selected occupancy
  if (selectedOccupancy.value) {
    const selectedOcc = props.occupancies.find(o => o.id === selectedOccupancy.value)
    if (selectedOcc) {
      // If it's a parent occupancy, include all children
      if (selectedOcc.children && selectedOcc.children.length > 0) {
        const childIds = selectedOcc.children.map(child => child.id)
        const parentAndChildIds = [selectedOcc.id, ...childIds]
        activities = activities.filter(activity => parentAndChildIds.includes(activity.occupancyId))
      } else {
        // If it's a child occupancy, only show its activities
        activities = activities.filter(activity => activity.occupancyId === selectedOccupancy.value)
      }
    }
  }
  
  // Filter by activity type
  if (selectedActivityType.value && selectedActivityType.value !== 'all') {
    activities = activities.filter(activity => {
      const activityType = getActivityType(activity)
      return activityType === selectedActivityType.value
    })
  }
  
  // Additional filter by activity type if specified in query (for navigation from summary)
  if (route.query.type) {
    activities = activities.filter(activity => {
      const activityType = getActivityType(activity)
      return activityType === route.query.type
    })
  }
  
  // Filter by date range
  if (dateRange.value.startDate && dateRange.value.endDate) {
    activities = activities.filter(activity => {
      const activityDate = new Date(activity.date)
      const startDate = new Date(dateRange.value.startDate)
      const endDate = new Date(dateRange.value.endDate)
      return activityDate >= startDate && activityDate <= endDate
    })
  }
  
  return activities
})

const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Completed': return 'label-success'
    case 'Resolved': return 'label-success'
    case 'In Progress': return 'label-warning'
    case 'Scheduled': return 'label-info'
    case 'Open': return 'label-danger'
    default: return 'label-default'
  }
}

const getScoreBadgeClass = (score) => {
  if (score >= 90) return 'label-success'
  if (score >= 80) return 'label-warning'
  if (score >= 70) return 'label-info'
  return 'label-danger'
}

const getPriorityBadgeClass = (priority) => {
  switch (priority) {
    case 'High': return 'label-danger'
    case 'Medium': return 'label-warning'
    case 'Low': return 'label-success'
    default: return 'label-default'
  }
}

const exportCompletedReport = () => {
  const activities = getCompletedActivities.value
  const reportContent = `
    Completed Activities Report
    Generated: ${new Date().toLocaleDateString()}
    Format: ${exportFormat.value}
    
    Total Activities: ${activities.length}
    
    ${activities.map(activity => `
      ${activity.type}: ${activity.title}
      Status: ${activity.status}
      Date: ${activity.date}
      Occupancy: ${getOccupancyById(activity.occupancyId)?.name || 'Unknown'}
      ${activity.assignedTo ? `Assigned To: ${activity.assignedTo}` : ''}
      ${activity.inspector ? `Inspector: ${activity.inspector}` : ''}
      ${activity.investigator ? `Investigator: ${activity.investigator}` : ''}
      ${activity.priority ? `Priority: ${activity.priority}` : ''}
      ${activity.score ? `Score: ${activity.score}` : ''}
      ${activity.findings ? `Findings: ${activity.findings}` : ''}
      ${activity.description ? `Description: ${activity.description}` : ''}
      ---
    `).join('')}
  `
  
  alert(`Completed Activities Report Generated!\n\n${reportContent}`)
}

const getActivityTypeCount = (type) => {
  const activities = getCompletedActivities.value
  return activities.filter(activity => getActivityType(activity) === type).length
}

const getActivityType = (activity) => {
  // Determine activity type based on the properties present
  if (activity.assignedTo) return 'preplan'
  if (activity.inspector) return 'inspection'
  if (activity.investigator) return 'investigation'
  if (activity.reportedBy) return 'incident'
  return 'activity' // Fallback
}

// Handle query parameters for pre-selection
onMounted(() => {
  if (route.query.occupancy) {
    selectedOccupancy.value = route.query.occupancy
  }
  if (route.query.type) {
    selectedActivityType.value = route.query.type
  }
})

// Watch for route changes to update selections
watch(() => route.query, (newQuery) => {
  if (newQuery.occupancy) {
    selectedOccupancy.value = newQuery.occupancy
  }
  if (newQuery.type) {
    selectedActivityType.value = newQuery.type
  }
}, { immediate: true })
</script>

<template>
  <div class="completed-activities">
    <!-- Header with Filters -->
    <div class="row">
      <div class="col-md-8">
        <div class="panel panel-default">
          <div class="panel-heading">
            <h3 class="panel-title">Completed Activities</h3>
          </div>
          <div class="panel-body">
            <div class="row">
              <div class="col-md-4">
                <label for="occupancy-select">Select Occupancy:</label>
                <select 
                  id="occupancy-select" 
                  class="form-control" 
                  v-model="selectedOccupancy"
                >
                  <option value="">All Occupancies</option>
                  <optgroup label="Parent Occupancies">
                    <option 
                      v-for="occupancy in occupancies" 
                      :key="occupancy.id" 
                      :value="occupancy.id"
                    >
                      🏢 {{ occupancy.name }} - {{ occupancy.address }}
                    </option>
                  </optgroup>
                  <optgroup label="Child Occupancies">
                    <template v-for="occupancy in occupancies" :key="`parent-${occupancy.id}`">
                      <option 
                        v-for="child in occupancy.children || []" 
                        :key="child.id" 
                        :value="child.id"
                        style="padding-left: 20px;"
                      >
                        └─ {{ child.name }} - {{ child.address }}
                      </option>
                    </template>
                  </optgroup>
                </select>
                
                <!-- Selection Summary -->
                <div v-if="selectedOccupancy" class="selection-summary" style="margin-top: 10px; padding: 8px; background-color: #f0f8ff; border: 1px solid #b3d9ff; border-radius: 4px; font-size: 12px;">
                  <strong>Viewing:</strong> 
                  <span v-if="getOccupancyById(selectedOccupancy)">
                    {{ getOccupancyById(selectedOccupancy).name }}
                    <span v-if="getParentOccupancy(selectedOccupancy)" class="text-muted">
                      (Child of {{ getParentOccupancy(selectedOccupancy).name }})
                    </span>
                  </span>
                  <br>
                  <small class="text-muted">
                    {{ getCompletedActivities.length }} completed activities
                    <span v-if="getOccupancyById(selectedOccupancy)?.children?.length">
                      (including {{ getOccupancyById(selectedOccupancy).children.length }} child occupancies)
                    </span>
                  </small>
                </div>
              </div>
              
              <div class="col-md-4">
                <label for="activity-type">Activity Type:</label>
                <select 
                  id="activity-type" 
                  class="form-control" 
                  v-model="selectedActivityType"
                >
                  <option value="all">All Types</option>
                  <option value="preplan">Preplans</option>
                  <option value="inspection">Inspections</option>
                  <option value="investigation">Investigations</option>
                  <option value="incident">Incidents</option>
                </select>
              </div>
              
              <div class="col-md-4">
                <label for="date-range">Date Range:</label>
                <select 
                  id="date-range" 
                  class="form-control" 
                  v-model="dateRange"
                >
                  <option value="all">All Dates</option>
                  <option value="7">Last 7 Days</option>
                  <option value="30">Last 30 Days</option>
                  <option value="90">Last 90 Days</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Actions Panel -->
      <div class="col-md-4">
        <div class="panel panel-primary">
          <div class="panel-heading">
            <h3 class="panel-title">Actions</h3>
          </div>
          <div class="panel-body">
            <button class="btn btn-success btn-block" @click="exportCompletedReport">
              <i class="glyphicon glyphicon-download"></i> Export Report
            </button>
            
            <div style="margin-top: 15px;">
              <label for="export-format">Export Format:</label>
              <select 
                id="export-format" 
                class="form-control" 
                v-model="exportFormat"
              >
                <option value="PDF">PDF</option>
                <option value="CSV">CSV</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Summary Stats -->
    <div class="row">
      <div class="col-md-12">
        <div class="panel panel-info">
          <div class="panel-heading">
            <h3 class="panel-title">Summary Statistics</h3>
          </div>
          <div class="panel-body">
            <div class="row">
              <div class="col-md-3">
                <div class="stat-box">
                  <span class="stat-number">{{ getCompletedActivities.length }}</span>
                  <span class="stat-label">Total Completed</span>
                </div>
              </div>
              <div class="col-md-3">
                <div class="stat-box">
                  <span class="stat-number">{{ getActivityTypeCount('preplan') }}</span>
                  <span class="stat-label">Preplans</span>
                </div>
              </div>
              <div class="col-md-3">
                <div class="stat-box">
                  <span class="stat-number">{{ getActivityTypeCount('inspection') }}</span>
                  <span class="stat-label">Inspections</span>
                </div>
              </div>
              <div class="col-md-3">
                <div class="stat-box">
                  <span class="stat-number">{{ getActivityTypeCount('investigation') + getActivityTypeCount('incident') }}</span>
                  <span class="stat-label">Cases Resolved</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Activities List -->
    <div class="row">
      <div class="col-md-12">
        <div class="panel panel-default">
          <div class="panel-heading">
            <h3 class="panel-title">
              Completed Activities List
              <span class="badge">{{ getCompletedActivities.length }}</span>
            </h3>
          </div>
          <div class="panel-body">
            <div v-if="getCompletedActivities.length === 0" class="text-muted text-center" style="padding: 40px;">
              <h4>No completed activities found</h4>
              <p>Try adjusting your filters or check back later.</p>
            </div>
            
            <div 
              v-for="activity in getCompletedActivities" 
              :key="activity.id"
              class="completed-activity-item"
            >
              <div class="activity-header">
                <div class="activity-title">
                  <h4>
                    <router-link :to="`/${getActivityType(activity)}/${activity.id}`" class="activity-link">
                      {{ activity.title }}
                    </router-link>
                  </h4>
                  <span :class="`label ${getStatusBadgeClass(activity.status)}`">
                    {{ activity.status }}
                  </span>
                  <span v-if="activity.score" :class="`label ${getScoreBadgeClass(activity.score)}`" style="margin-left: 5px;">
                    Score: {{ activity.score }}
                  </span>
                  <span v-if="activity.priority" :class="`label ${getPriorityBadgeClass(activity.priority)}`" style="margin-left: 5px;">
                    {{ activity.priority }}
                  </span>
                  <span v-if="activity.severity" :class="`label ${getPriorityBadgeClass(activity.severity)}`" style="margin-left: 5px;">
                    {{ activity.severity }}
                  </span>
                </div>
                <div class="activity-date">
                  {{ new Date(activity.date).toLocaleDateString() }}
                </div>
              </div>
              
              <div class="activity-details">
                <div class="row">
                  <div class="col-md-6">
                    <p><strong>Type:</strong> {{ activity.type }}</p>
                    <p><strong>Occupancy:</strong> {{ getOccupancyById(activity.occupancyId)?.name || 'Unknown' }}</p>
                    <p><strong>Address:</strong> {{ getOccupancyById(activity.occupancyId)?.address || 'Unknown' }}</p>
                  </div>
                  <div class="col-md-6">
                    <p v-if="activity.assignedTo"><strong>Assigned To:</strong> {{ activity.assignedTo }}</p>
                    <p v-if="activity.inspector"><strong>Inspector:</strong> {{ activity.inspector }}</p>
                    <p v-if="activity.investigator"><strong>Investigator:</strong> {{ activity.investigator }}</p>
                    <p v-if="activity.reportedBy"><strong>Reported By:</strong> {{ activity.reportedBy }}</p>
                  </div>
                </div>
                
                <div v-if="activity.description || activity.findings" class="activity-notes">
                  <div v-if="activity.description">
                    <strong>Description:</strong> {{ activity.description }}
                  </div>
                  <div v-if="activity.findings">
                    <strong>Findings:</strong> {{ activity.findings }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.completed-activities {
  padding: 20px 0;
}

.stat-box {
  text-align: center;
  padding: 25px;
  border: 2px solid var(--apx-light-gray);
  border-radius: 8px;
  background: linear-gradient(135deg, rgba(235, 67, 23, 0.05) 0%, rgba(211, 55, 24, 0.05) 100%);
  transition: all 0.3s ease;
  margin-bottom: 15px;
}

.stat-box:hover {
  border-color: var(--apx-orange);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(235, 67, 23, 0.15);
}

.stat-number {
  display: block;
  font-size: 36px;
  font-weight: 800;
  color: var(--apx-orange);
  font-family: 'Open Sans', sans-serif;
}

.stat-label {
  font-size: 14px;
  color: var(--apx-medium-gray);
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
  font-family: 'Open Sans', sans-serif;
}

.completed-activity-item {
  border: 2px solid var(--apx-light-gray);
  border-radius: 8px;
  padding: 25px;
  margin-bottom: 25px;
  background: linear-gradient(135deg, rgba(235, 67, 23, 0.02) 0%, rgba(211, 55, 24, 0.02) 100%);
  transition: all 0.3s ease;
}

.completed-activity-item:hover {
  border-color: var(--apx-orange);
  box-shadow: 0 6px 16px rgba(235, 67, 23, 0.15);
  transform: translateY(-2px);
}

.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  border-bottom: 2px solid rgba(145, 144, 144, 0.3);
  padding-bottom: 20px;
}

.activity-title {
  flex: 1;
}

.activity-title h4 {
  margin: 0 0 15px 0;
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 700;
  font-size: 18px;
}

.activity-link {
  color: var(--apx-dark-gray);
  text-decoration: none;
  font-weight: 700;
}

.activity-link:hover {
  color: var(--apx-orange);
  text-decoration: underline;
}

.activity-date {
  color: var(--apx-medium-gray);
  font-size: 14px;
  font-weight: 600;
  font-family: 'Open Sans', sans-serif;
}

.activity-details {
  font-size: 14px;
  font-family: 'Raleway', sans-serif;
}

.activity-details p {
  margin: 8px 0;
  color: var(--apx-medium-gray);
}

.activity-notes {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 2px solid rgba(145, 144, 144, 0.3);
}

.activity-notes > div {
  margin-bottom: 12px;
  color: var(--apx-dark-gray);
}

.badge {
  background-color: var(--apx-orange);
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 4px;
}

.panel-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: 'Open Sans', sans-serif;
  font-weight: 700;
}

.panel-title .badge {
  margin-left: 15px;
  background-color: var(--apx-orange);
}

.selection-summary {
  background: linear-gradient(135deg, rgba(235, 67, 23, 0.1) 0%, rgba(211, 55, 24, 0.1) 100%);
  border-left: 4px solid var(--apx-orange);
  border-radius: 6px;
  padding: 12px;
  margin-top: 15px;
}

.selection-summary strong {
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 700;
}

.selection-summary small {
  color: var(--apx-medium-gray);
  font-family: 'Raleway', sans-serif;
}

/* Form Controls */
.form-control {
  border: 2px solid var(--apx-light-gray);
  border-radius: 6px;
  padding: 10px 15px;
  font-family: 'Raleway', sans-serif;
  transition: all 0.3s ease;
  margin-bottom: 15px;
}

.form-control:focus {
  border-color: var(--apx-orange);
  box-shadow: 0 0 8px rgba(235, 67, 23, 0.3);
  outline: none;
}

/* Labels */
label {
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  color: var(--apx-dark-gray);
  margin-bottom: 8px;
  display: block;
}

/* Panel Styling */
.panel {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(51, 52, 61, 0.1);
  border: none;
  margin-bottom: 25px;
}

.panel-heading {
  border-radius: 8px 8px 0 0;
  border: none;
  padding: 20px;
}

.panel-body {
  padding: 25px;
}

.panel-title {
  font-size: 18px;
  margin: 0;
}

/* Button Styling */
.btn {
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  border-radius: 6px;
  padding: 12px 24px;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border: 2px solid transparent;
}

.btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-success {
  background-color: var(--apx-dark-gray);
  border-color: var(--apx-dark-gray);
}

.btn-success:hover {
  background-color: var(--apx-medium-gray);
  border-color: var(--apx-medium-gray);
}

/* Labels */
.label {
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.label-success {
  background-color: var(--apx-dark-gray);
}

.label-warning {
  background-color: var(--apx-red-orange);
}

.label-info {
  background-color: var(--apx-medium-gray);
}

.label-danger {
  background-color: var(--apx-red-orange);
}

/* Optgroup Styling */
optgroup {
  font-weight: 700;
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
}

optgroup option {
  font-weight: 400;
  color: var(--apx-medium-gray);
  font-family: 'Raleway', sans-serif;
  padding: 8px 12px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .stat-box {
    padding: 20px;
  }
  
  .stat-number {
    font-size: 28px;
  }
  
  .completed-activity-item {
    padding: 20px;
  }
  
  .activity-header {
    flex-direction: column;
    gap: 15px;
  }
}
</style>
