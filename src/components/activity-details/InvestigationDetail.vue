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

const investigation = ref(null)
const occupancy = ref(null)
const loading = ref(true)

onMounted(() => {
  loadInvestigationData()
})

const loadInvestigationData = () => {
  const investigationId = route.params.id
  investigation.value = props.activities.investigations.find(inv => inv.id === investigationId)
  
  if (investigation.value) {
    occupancy.value = getOccupancyById(investigation.value.occupancyId)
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
    case 'Resolved': return 'label-success'
    case 'In Progress': return 'label-warning'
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

const goBack = () => {
  router.go(-1)
}

const editInvestigation = () => {
  // In a real app, this would navigate to an edit form
  alert('Edit functionality would be implemented here')
}

const exportInvestigation = () => {
  // In a real app, this would generate a PDF/CSV
  alert('Export functionality would be implemented here')
}

const updateStatus = (newStatus) => {
  // In a real app, this would update the investigation status
  alert(`Status update to ${newStatus} would be implemented here`)
}
</script>

<template>
  <div class="investigation-detail">
    <div v-if="loading" class="loading">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else-if="!investigation" class="not-found">
      <div class="alert alert-danger">
        <h4>Investigation Not Found</h4>
        <p>The requested investigation could not be found.</p>
        <button class="btn btn-primary" @click="goBack">Go Back</button>
      </div>
    </div>

    <div v-else class="investigation-content">
      <!-- Header Actions -->
      <div class="header-actions">
        <button class="btn btn-default" @click="goBack">
          <i class="glyphicon glyphicon-arrow-left"></i> Back
        </button>
        <div class="action-buttons">
          <button class="btn btn-primary" @click="editInvestigation">
            <i class="glyphicon glyphicon-edit"></i> Edit
          </button>
          <button class="btn btn-success" @click="exportInvestigation">
            <i class="glyphicon glyphicon-download"></i> Export
          </button>
        </div>
      </div>

      <!-- Investigation Header -->
      <div class="panel panel-warning">
        <div class="panel-heading">
          <h3 class="panel-title">
            <i class="glyphicon glyphicon-search"></i> 
            {{ investigation.title }}
          </h3>
        </div>
        <div class="panel-body">
          <div class="row">
            <div class="col-md-8">
              <h4>Investigation Information</h4>
              <div class="info-grid">
                <div class="info-item">
                  <label>Status:</label>
                  <span :class="`label ${getStatusBadgeClass(investigation.status)}`">
                    {{ investigation.status }}
                  </span>
                </div>
                <div class="info-item">
                  <label>Date:</label>
                  <span>{{ new Date(investigation.date).toLocaleDateString() }}</span>
                </div>
                <div class="info-item">
                  <label>Investigator:</label>
                  <span>{{ investigation.investigator }}</span>
                </div>
                <div class="info-item">
                  <label>Priority:</label>
                  <span :class="`label ${getPriorityBadgeClass(investigation.priority)}`">
                    {{ investigation.priority }}
                  </span>
                </div>
                <div class="info-item">
                  <label>Description:</label>
                  <span>{{ investigation.description }}</span>
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="status-summary">
                <h5>Quick Actions</h5>
                <div class="action-list">
                  <button class="btn btn-block btn-info" @click="updateStatus('In Progress')">
                    <i class="glyphicon glyphicon-play"></i> Start Investigation
                  </button>
                  <button class="btn btn-block btn-warning" @click="updateStatus('Under Review')">
                    <i class="glyphicon glyphicon-eye-open"></i> Under Review
                  </button>
                  <button class="btn btn-block btn-success" @click="updateStatus('Resolved')">
                    <i class="glyphicon glyphicon-ok"></i> Mark Resolved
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

      <!-- Investigation Timeline (Mock Data) -->
      <div class="panel panel-info">
        <div class="panel-heading">
          <h3 class="panel-title">
            <i class="glyphicon glyphicon-time"></i> 
            Investigation Timeline
          </h3>
        </div>
        <div class="panel-body">
          <div class="timeline">
            <div class="timeline-item">
              <div class="timeline-marker timeline-marker-primary"></div>
              <div class="timeline-content">
                <div class="timeline-header">
                  <h5>Investigation Opened</h5>
                  <span class="timeline-date">{{ new Date(investigation.date).toLocaleDateString() }}</span>
                </div>
                <p>Investigation initiated by {{ investigation.investigator }}</p>
                <small class="text-muted">Priority: {{ investigation.priority }}</small>
              </div>
            </div>
            
            <div class="timeline-item">
              <div class="timeline-marker timeline-marker-info"></div>
              <div class="timeline-content">
                <div class="timeline-header">
                  <h5>Initial Assessment</h5>
                  <span class="timeline-date">{{ new Date(new Date(investigation.date).getTime() + 24*60*60*1000).toLocaleDateString() }}</span>
                </div>
                <p>Initial site assessment completed. Evidence collected and documented.</p>
                <small class="text-muted">Status: Under Review</small>
              </div>
            </div>
            
            <div class="timeline-item">
              <div class="timeline-marker timeline-marker-warning"></div>
              <div class="timeline-content">
                <div class="timeline-header">
                  <h5>Follow-up Required</h5>
                  <span class="timeline-date">{{ new Date(new Date(investigation.date).getTime() + 2*24*60*60*1000).toLocaleDateString() }}</span>
                </div>
                <p>Additional information needed from maintenance team. Follow-up scheduled.</p>
                <small class="text-muted">Status: In Progress</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Evidence & Findings -->
      <div class="panel panel-danger">
        <div class="panel-heading">
          <h3 class="panel-title">
            <i class="glyphicon glyphicon-folder-open"></i> 
            Evidence & Findings
          </h3>
        </div>
        <div class="panel-body">
          <div class="evidence-section">
            <div class="row">
              <div class="col-md-6">
                <h5>Evidence Collected</h5>
                <div class="evidence-list">
                  <div class="evidence-item">
                    <i class="glyphicon glyphicon-camera"></i>
                    <span>Photographic evidence of the incident</span>
                  </div>
                  <div class="evidence-item">
                    <i class="glyphicon glyphicon-file"></i>
                    <span>Maintenance logs and records</span>
                  </div>
                  <div class="evidence-item">
                    <i class="glyphicon glyphicon-user"></i>
                    <span>Witness statements</span>
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <h5>Preliminary Findings</h5>
                <div class="findings-list">
                  <div class="finding-item">
                    <span class="label label-warning">Equipment Failure</span>
                    <p>Initial assessment indicates possible equipment malfunction</p>
                  </div>
                  <div class="finding-item">
                    <span class="label label-info">Maintenance History</span>
                    <p>Review of maintenance records shows recent service</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Related Activities -->
      <div class="panel panel-default">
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
                <h5>Inspections</h5>
                <div v-if="props.activities.inspections.filter(i => i.occupancyId === occupancy?.id).length === 0" class="text-muted">
                  No inspections found for this occupancy
                </div>
                <div v-else>
                  <div 
                    v-for="inspection in props.activities.inspections.filter(i => i.occupancyId === occupancy?.id)" 
                    :key="inspection.id"
                    class="related-item"
                  >
                    <strong>{{ inspection.title }}</strong>
                    <span :class="`label ${getStatusBadgeClass(inspection.status)}`">
                      {{ inspection.status }}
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
.investigation-detail {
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

/* Timeline Styling */
.timeline {
  position: relative;
  padding-left: 30px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 15px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--apx-light-gray);
}

.timeline-item {
  position: relative;
  margin-bottom: 30px;
}

.timeline-marker {
  position: absolute;
  left: -22px;
  top: 5px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 3px solid var(--apx-white);
}

.timeline-marker-primary {
  background-color: var(--apx-orange);
}

.timeline-marker-info {
  background-color: var(--apx-medium-gray);
}

.timeline-marker-warning {
  background-color: var(--apx-red-orange);
}

.timeline-content {
  background: rgba(145, 144, 144, 0.02);
  border: 1px solid var(--apx-light-gray);
  border-radius: 6px;
  padding: 20px;
  margin-left: 20px;
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.timeline-header h5 {
  margin: 0;
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
}

.timeline-date {
  color: var(--apx-medium-gray);
  font-family: 'Raleway', sans-serif;
  font-size: 12px;
  font-weight: 500;
}

.timeline-content p {
  margin: 0 0 10px 0;
  font-family: 'Raleway', sans-serif;
  color: var(--apx-medium-gray);
}

.timeline-content small {
  font-family: 'Raleway', sans-serif;
  color: var(--apx-light-gray);
}

/* Evidence & Findings Styling */
.evidence-section h5 {
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  margin-bottom: 15px;
}

.evidence-list {
  display: grid;
  gap: 15px;
}

.evidence-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px;
  background: rgba(145, 144, 144, 0.05);
  border-radius: 6px;
  border: 1px solid var(--apx-light-gray);
}

.evidence-item i {
  color: var(--apx-orange);
  font-size: 18px;
}

.evidence-item span {
  font-family: 'Raleway', sans-serif;
  color: var(--apx-medium-gray);
}

.findings-list {
  display: grid;
  gap: 15px;
}

.finding-item {
  padding: 15px;
  background: rgba(145, 144, 144, 0.05);
  border-radius: 6px;
  border: 1px solid var(--apx-light-gray);
}

.finding-item .label {
  margin-bottom: 10px;
  display: inline-block;
}

.finding-item p {
  margin: 0;
  font-family: 'Raleway', sans-serif;
  color: var(--apx-medium-gray);
  font-size: 14px;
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
  
  .timeline-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .timeline {
    padding-left: 20px;
  }
  
  .timeline-marker {
    left: -12px;
  }
}
</style>
