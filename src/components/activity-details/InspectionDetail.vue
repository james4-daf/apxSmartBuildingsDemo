<script setup>
import { ref, computed, onMounted } from 'vue'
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

const inspection = ref(null)
const occupancy = ref(null)
const loading = ref(true)

onMounted(() => {
  loadInspectionData()
})

const loadInspectionData = () => {
  const inspectionId = route.params.id
  inspection.value = props.activities.inspections.find(i => i.id === inspectionId)
  
  if (inspection.value) {
    occupancy.value = getOccupancyById(inspection.value.occupancyId)
  }
  
  loading.value = false
}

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

const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Completed': return 'label-success'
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

const goBack = () => {
  router.go(-1)
}

const editInspection = () => {
  // In a real app, this would navigate to an edit form
  alert('Edit functionality would be implemented here')
}

const exportInspection = () => {
  // In a real app, this would generate a PDF/CSV
  alert('Export functionality would be implemented here')
}

const scheduleFollowUp = () => {
  // In a real app, this would open a scheduling form
  alert('Schedule follow-up functionality would be implemented here')
}
</script>

<template>
  <div class="inspection-detail">
    <div v-if="loading" class="loading">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else-if="!inspection" class="not-found">
      <div class="alert alert-danger">
        <h4>Inspection Not Found</h4>
        <p>The requested inspection could not be found.</p>
        <button class="btn btn-primary" @click="goBack">Go Back</button>
      </div>
    </div>

    <div v-else class="inspection-content">
      <!-- Header Actions -->
      <div class="header-actions">
        <button class="btn btn-default" @click="goBack">
          <i class="glyphicon glyphicon-arrow-left"></i> Back
        </button>
        <div class="action-buttons">
          <button class="btn btn-primary" @click="editInspection">
            <i class="glyphicon glyphicon-edit"></i> Edit
          </button>
          <button class="btn btn-success" @click="exportInspection">
            <i class="glyphicon glyphicon-download"></i> Export
          </button>
        </div>
      </div>

      <!-- Inspection Header -->
      <div class="panel panel-success">
        <div class="panel-heading">
          <h3 class="panel-title">
            <i class="glyphicon glyphicon-search"></i> 
            {{ inspection.title }}
          </h3>
        </div>
        <div class="panel-body">
          <div class="row">
            <div class="col-md-8">
              <h4>Inspection Information</h4>
              <div class="info-grid">
                <div class="info-item">
                  <label>Status:</label>
                  <span :class="`label ${getStatusBadgeClass(inspection.status)}`">
                    {{ inspection.status }}
                  </span>
                </div>
                <div class="info-item">
                  <label>Date:</label>
                  <span>{{ new Date(inspection.date).toLocaleDateString() }}</span>
                </div>
                <div class="info-item">
                  <label>Inspector:</label>
                  <span>{{ inspection.inspector }}</span>
                </div>
                <div v-if="inspection.score" class="info-item">
                  <label>Score:</label>
                  <span :class="`label ${getScoreBadgeClass(inspection.score)}`">
                    {{ inspection.score }}/100
                  </span>
                </div>
                <div v-if="inspection.findings" class="info-item">
                  <label>Findings:</label>
                  <span>{{ inspection.findings }}</span>
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="status-summary">
                <h5>Quick Actions</h5>
                <div class="action-list">
                  <button class="btn btn-block btn-info" @click="scheduleFollowUp">
                    <i class="glyphicon glyphicon-calendar"></i> Schedule Follow-up
                  </button>
                  <button class="btn btn-block btn-warning">
                    <i class="glyphicon glyphicon-flag"></i> Flag Issues
                  </button>
                  <button class="btn btn-block btn-success">
                    <i class="glyphicon glyphicon-ok"></i> Mark Complete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Occupancy Information -->
      <div class="panel panel-default">
        <div class="panel-heading">
          <h3 class="panel-title">
            <i class="glyphicon glyphicon-home"></i> 
            Occupancy Details
          </h3>
        </div>
        <div class="panel-body">
          <div v-if="occupancy" class="occupancy-info">
            <div class="row">
              <div class="col-md-6">
                <h5>Basic Information</h5>
                <div class="info-grid">
                  <div class="info-item">
                    <label>Name:</label>
                    <span>{{ occupancy.name }}</span>
                  </div>
                  <div class="info-item">
                    <label>Type:</label>
                    <span class="label label-info">{{ occupancy.type }}</span>
                  </div>
                  <div class="info-item">
                    <label>Business:</label>
                    <span>{{ occupancy.businessName }}</span>
                  </div>
                  <div class="info-item">
                    <label>Global ID:</label>
                    <span class="global-id">{{ occupancy.globalId }}</span>
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <h5>Address</h5>
                <div class="address-info">
                  <p><strong>{{ occupancy.address }}</strong></p>
                  <p>{{ occupancy.city }}, {{ occupancy.state }} {{ occupancy.zip }}</p>
                  
                  <div v-if="getParentOccupancy(occupancy.id)" class="parent-info">
                    <hr>
                    <p><strong>Parent Occupancy:</strong></p>
                    <p>{{ getParentOccupancy(occupancy.id).name }}</p>
                    <p class="text-muted">{{ getParentOccupancy(occupancy.id).address }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Inspection Checklist (Mock Data) -->
      <div class="panel panel-info">
        <div class="panel-heading">
          <h3 class="panel-title">
            <i class="glyphicon glyphicon-list"></i> 
            Inspection Checklist
          </h3>
        </div>
        <div class="panel-body">
          <div class="checklist">
            <div class="checklist-item">
              <div class="checklist-header">
                <h5>Fire Safety Systems</h5>
                <span class="label label-success">Passed</span>
              </div>
              <div class="checklist-details">
                <p>All fire extinguishers are properly maintained and accessible</p>
                <small class="text-muted">Inspected by: {{ inspection.inspector }} on {{ new Date(inspection.date).toLocaleDateString() }}</small>
              </div>
            </div>
            
            <div class="checklist-item">
              <div class="checklist-header">
                <h5>Emergency Lighting</h5>
                <span class="label label-warning">Minor Issues</span>
              </div>
              <div class="checklist-details">
                <p>{{ inspection.findings || 'Some emergency lights need bulb replacement' }}</p>
                <small class="text-muted">Inspected by: {{ inspection.inspector }} on {{ new Date(inspection.date).toLocaleDateString() }}</small>
              </div>
            </div>
            
            <div class="checklist-item">
              <div class="checklist-header">
                <h5>Exit Routes</h5>
                <span class="label label-success">Passed</span>
              </div>
              <div class="checklist-details">
                <p>All exit routes are clearly marked and unobstructed</p>
                <small class="text-muted">Inspected by: {{ inspection.inspector }} on {{ new Date(inspection.date).toLocaleDateString() }}</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Related Activities -->
      <div class="panel panel-warning">
        <div class="panel-heading">
          <h3 class="panel-title">
            <i class="glyphicon glyphicon-link"></i> 
            Related Activities
          </h3>
        </div>
        <div class="panel-body">
          <div class="related-activities">
            <div class="row">
              <div class="col-md-6">
                <h5>Preplans</h5>
                <div v-if="props.activities.preplans.filter(p => p.occupancyId === occupancy?.id).length === 0" class="text-muted">
                  No preplans found for this occupancy
                </div>
                <div v-else>
                  <div 
                    v-for="preplan in props.activities.preplans.filter(p => p.occupancyId === occupancy?.id)" 
                    :key="preplan.id"
                    class="related-item"
                  >
                    <strong>{{ preplan.title }}</strong>
                    <span :class="`label ${getStatusBadgeClass(preplan.status)}`">
                      {{ preplan.status }}
                    </span>
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <h5>Incidents</h5>
                <div v-if="props.activities.incidents.filter(inc => inc.occupancyId === occupancy?.id).length === 0" class="text-muted">
                  No incidents found for this occupancy
                </div>
                <div v-else>
                  <div 
                    v-for="incident in props.activities.incidents.filter(inc => inc.occupancyId === occupancy?.id)" 
                    :key="incident.id"
                    class="related-item"
                  >
                    <strong>{{ incident.title }}</strong>
                    <span :class="`label ${getStatusBadgeClass(incident.status)}`">
                      {{ incident.status }}
                    </span>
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
.inspection-detail {
  padding: 20px 0;
}

.loading, .not-found {
  text-align: center;
  padding: 60px 20px;
}

.header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding: 20px;
  background: linear-gradient(135deg, rgba(235, 67, 23, 0.05) 0%, rgba(211, 55, 24, 0.05) 100%);
  border-radius: 8px;
  border-left: 4px solid var(--apx-orange);
}

.action-buttons {
  display: flex;
  gap: 10px;
}

.info-grid {
  display: grid;
  gap: 15px;
  margin-top: 15px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid rgba(145, 144, 144, 0.2);
}

.info-item:last-child {
  border-bottom: none;
}

.info-item label {
  font-weight: 600;
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  min-width: 120px;
}

.info-item span {
  color: var(--apx-medium-gray);
  font-family: 'Raleway', sans-serif;
}

.global-id {
  font-family: 'Raleway', sans-serif;
  font-weight: 500;
  color: var(--apx-light-gray);
  font-size: 12px;
}

.status-summary {
  background: rgba(145, 144, 144, 0.05);
  padding: 20px;
  border-radius: 6px;
  border: 1px solid var(--apx-light-gray);
}

.status-summary h5 {
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  margin-bottom: 15px;
}

.action-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.occupancy-info h5 {
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  margin-bottom: 15px;
}

.address-info p {
  margin: 8px 0;
  font-family: 'Raleway', sans-serif;
  color: var(--apx-medium-gray);
}

.parent-info {
  margin-top: 15px;
}

.parent-info hr {
  border-color: var(--apx-light-gray);
  margin: 15px 0;
}

/* Checklist Styling */
.checklist {
  display: grid;
  gap: 20px;
}

.checklist-item {
  border: 1px solid var(--apx-light-gray);
  border-radius: 6px;
  padding: 20px;
  background: rgba(145, 144, 144, 0.02);
}

.checklist-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.checklist-header h5 {
  margin: 0;
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
}

.checklist-details p {
  margin: 0 0 10px 0;
  font-family: 'Raleway', sans-serif;
  color: var(--apx-medium-gray);
}

.checklist-details small {
  font-family: 'Raleway', sans-serif;
  color: var(--apx-light-gray);
}

.related-activities h5 {
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  margin-bottom: 15px;
}

.related-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid rgba(145, 144, 144, 0.2);
}

.related-item:last-child {
  border-bottom: none;
}

.related-item strong {
  font-family: 'Raleway', sans-serif;
  color: var(--apx-dark-gray);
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
  font-family: 'Open Sans', sans-serif;
  font-weight: 700;
}

.panel-title i {
  margin-right: 10px;
  color: var(--apx-white);
}

/* Button Styling */
.btn {
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  border-radius: 6px;
  padding: 10px 20px;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border: 2px solid transparent;
}

.btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn-default {
  background-color: var(--apx-light-gray);
  border-color: var(--apx-light-gray);
  color: var(--apx-white);
}

.btn-default:hover {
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

/* Responsive */
@media (max-width: 768px) {
  .header-actions {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }
  
  .action-buttons {
    justify-content: center;
  }
  
  .info-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  
  .info-item label {
    min-width: auto;
  }
  
  .checklist-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>
