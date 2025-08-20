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

const getScheduledActivities = computed(() => {
  let activities = []
  
  // Combine all scheduled/open activities
  activities = [
    ...props.activities.preplans.filter(p => p.status === 'Scheduled' || p.status === 'Open'),
    ...props.activities.inspections.filter(i => i.status === 'Scheduled' || i.status === 'Open'),
    ...props.activities.investigations.filter(inv => inv.status === 'Open'),
    ...props.activities.incidents.filter(inc => inc.status === 'Open')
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
  
  // Filter by activity type if specified in query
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
    case 'In Progress': return 'label-warning'
    case 'Scheduled': return 'label-info'
    case 'Open': return 'label-danger'
    default: return 'label-default'
  }
}

const getPriorityBadgeClass = (priority) => {
  switch (priority) {
    case 'High': return 'label-danger'
    case 'Medium': return 'label-warning'
    case 'Low': return 'label-success'
    default: return 'label-default'
  }
}

const getActivityType = (activity) => {
  // Determine activity type based on the properties present
  if (activity.assignedTo) return 'preplan'
  if (activity.inspector) return 'inspection'
  if (activity.investigator) return 'investigation'
  if (activity.reportedBy) return 'incident'
  return 'activity' // Fallback
}

const exportBulkReport = () => {
  const activities = getScheduledActivities.value
  const reportContent = `
    Scheduled Activities Report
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
      ${activity.description ? `Description: ${activity.description}` : ''}
      ---
    `).join('')}
  `
  
  alert(`Bulk Report Generated!\n\n${reportContent}`)
}

// Handle query parameters for pre-selection
onMounted(() => {
  if (route.query.occupancy) {
    selectedOccupancy.value = route.query.occupancy
  }
})

// Watch for route changes to update selections
watch(() => route.query, (newQuery) => {
  if (newQuery.occupancy) {
    selectedOccupancy.value = newQuery.occupancy
  }
}, { immediate: true })

const clearFilters = () => {
  selectedOccupancy.value = ''
  dateRange.value = { startDate: '', endDate: '' }
  // Remove the type query parameter
  router.push({ query: { ...route.query, type: undefined } })
}
</script>

<template>
  <div class="scheduled-activities">
    <!-- Header with Occupancy Info -->
    <div class="row">
      <div class="col-md-8">
        <div class="panel panel-default">
          <div class="panel-heading">
            <h3 class="panel-title">Scheduled Activities</h3>
          </div>
          <div class="panel-body">
            <div class="occupancy-selector">
              <label for="occupancy-select">Select Occupancy:</label>
              <select 
                id="occupancy-select" 
                class="form-control" 
                v-model="selectedOccupancy"
                style="max-width: 300px;"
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
            </div>
            
            <!-- Selection Summary -->
            <div v-if="selectedOccupancy || route.query.type" class="selection-summary">
              <div class="row">
                <div class="col-md-8">
                  <h4>
                    <i class="glyphicon glyphicon-filter"></i> 
                    Filtered Results
                  </h4>
                  <div class="filter-details">
                    <p v-if="selectedOccupancy">
                      <strong>Occupancy:</strong> {{ getOccupancyById(selectedOccupancy)?.name || 'Unknown' }}
                    </p>
                    <p v-if="route.query.type">
                      <strong>Activity Type:</strong> {{ route.query.type.charAt(0).toUpperCase() + route.query.type.slice(1) }}
                    </p>
                    <p>
                      <strong>Total Activities:</strong> {{ getScheduledActivities.length }}
                    </p>
                  </div>
                </div>
                <div class="col-md-4 text-right">
                  <button class="btn btn-default" @click="clearFilters">
                    <i class="glyphicon glyphicon-remove"></i> Clear Filters
                  </button>
                </div>
              </div>
            </div>
            
            <div class="date-range-filter" style="margin-top: 15px;">
              <label for="date-range">Date Range:</label>
              <select 
                id="date-range" 
                class="form-control" 
                v-model="dateRange"
                style="max-width: 200px; display: inline-block; margin-left: 10px;"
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
      
      <!-- Actions Panel -->
      <div class="col-md-4">
        <div class="panel panel-primary">
          <div class="panel-heading">
            <h3 class="panel-title">Actions</h3>
          </div>
          <div class="panel-body">
            <button class="btn btn-success btn-block" @click="exportBulkReport">
              <i class="glyphicon glyphicon-download"></i> Export Bulk Report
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
    
    <!-- Activities List -->
    <div class="row">
      <div class="col-md-12">
        <div class="activities-list">
          <div v-if="getScheduledActivities.length === 0" class="no-activities">
            <p class="text-muted">No scheduled activities found for the selected criteria.</p>
          </div>
          
          <div 
            v-for="activity in getScheduledActivities" 
            :key="activity.id"
            class="activity-item"
          >
            <div class="activity-header">
              <h5>
                <router-link :to="`/${getActivityType(activity)}/${activity.id}`" class="activity-link">
                  {{ activity.title }}
                </router-link>
              </h5>
              <span :class="`label ${getStatusBadgeClass(activity.status)}`">
                {{ activity.status }}
              </span>
              <span v-if="activity.priority" :class="`label ${getPriorityBadgeClass(activity.priority)}`" style="margin-left: 5px;">
                {{ activity.priority }}
              </span>
              <span v-if="activity.severity" :class="`label ${getPriorityBadgeClass(activity.severity)}`" style="margin-left: 5px;">
                {{ activity.severity }}
              </span>
            </div>
            <div class="activity-details">
              <p><strong>Date:</strong> {{ activity.date }}</p>
              <p v-if="activity.assignedTo"><strong>Assigned To:</strong> {{ activity.assignedTo }}</p>
              <p v-if="activity.inspector"><strong>Inspector:</strong> {{ activity.inspector }}</p>
              <p v-if="activity.investigator"><strong>Investigator:</strong> {{ activity.investigator }}</p>
              <p v-if="activity.reportedBy"><strong>Reported By:</strong> {{ activity.reportedBy }}</p>
              <p><strong>Occupancy:</strong> {{ getOccupancyById(activity.occupancyId)?.name || 'Unknown' }}</p>
              <p v-if="activity.description"><strong>Description:</strong> {{ activity.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scheduled-activities {
  padding: 20px 0;
}

.occupancy-selector {
  margin-bottom: 20px;
}

.occupancy-selector label {
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  color: var(--apx-dark-gray);
  margin-bottom: 8px;
  display: block;
}

.activity-item {
  border: 2px solid var(--apx-light-gray);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  background: linear-gradient(135deg, rgba(235, 67, 23, 0.02) 0%, rgba(211, 55, 24, 0.02) 100%);
  transition: all 0.3s ease;
}

.activity-item:hover {
  border-color: var(--apx-orange);
  box-shadow: 0 4px 12px rgba(235, 67, 23, 0.15);
  transform: translateY(-2px);
}

.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.activity-header h5 {
  margin: 0;
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 700;
  font-size: 16px;
}

.activity-link {
  color: var(--apx-dark-gray);
  text-decoration: none;
  font-weight: 600;
}

.activity-link:hover {
  color: var(--apx-orange);
  text-decoration: underline;
}

.activity-details p {
  margin: 8px 0;
  font-size: 14px;
  font-family: 'Raleway', sans-serif;
  color: var(--apx-medium-gray);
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
  background: linear-gradient(135deg, rgba(235, 67, 23, 0.05) 0%, rgba(211, 55, 24, 0.05) 100%);
  border: 1px solid var(--apx-light-gray);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 25px;
  border-left: 4px solid var(--apx-orange);
}

.selection-summary h4 {
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  margin-bottom: 15px;
}

.selection-summary h4 i {
  color: var(--apx-orange);
  margin-right: 10px;
}

.filter-details p {
  margin: 8px 0;
  font-family: 'Raleway', sans-serif;
  color: var(--apx-medium-gray);
}

.filter-details strong {
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
}

.occupancy-selector select {
  border: 2px solid var(--apx-light-gray);
  border-radius: 6px;
  transition: all 0.3s ease;
  font-family: 'Raleway', sans-serif;
  padding: 10px 15px;
}

.occupancy-selector select:focus {
  border-color: var(--apx-orange);
  box-shadow: 0 0 8px rgba(235, 67, 23, 0.3);
  outline: none;
}

.date-range-filter label {
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  color: var(--apx-dark-gray);
  margin-bottom: 8px;
  display: block;
}

.date-range-filter select {
  border: 2px solid var(--apx-light-gray);
  border-radius: 6px;
  transition: all 0.3s ease;
  font-family: 'Raleway', sans-serif;
  padding: 8px 12px;
}

.date-range-filter select:focus {
  border-color: var(--apx-orange);
  box-shadow: 0 0 8px rgba(235, 67, 23, 0.3);
  outline: none;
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

/* Form Controls */
.form-control {
  border: 2px solid var(--apx-light-gray);
  border-radius: 6px;
  padding: 10px 15px;
  font-family: 'Raleway', sans-serif;
  transition: all 0.3s ease;
}

.form-control:focus {
  border-color: var(--apx-orange);
  box-shadow: 0 0 8px rgba(235, 67, 23, 0.3);
  outline: none;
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
</style>
