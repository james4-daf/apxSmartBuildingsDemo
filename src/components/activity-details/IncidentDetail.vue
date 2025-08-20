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

const incident = ref(null)
const occupancy = ref(null)
const loading = ref(true)

onMounted(() => {
  loadIncidentData()
})

const loadIncidentData = () => {
  const incidentId = route.params.id
  incident.value = props.activities.incidents.find(inc => inc.id === incidentId)
  
  if (incident.value) {
    occupancy.value = getOccupancyById(incident.value.occupancyId)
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

const getSeverityBadgeClass = (severity) => {
  switch (severity) {
    case 'High': return 'label-danger'
    case 'Medium': return 'label-warning'
    case 'Low': return 'label-success'
    default: return 'label-default'
  }
}

const goBack = () => {
  router.go(-1)
}

const editIncident = () => {
  // In a real app, this would navigate to an edit form
  alert('Edit functionality would be implemented here')
}

const exportIncident = () => {
  // In a real app, this would generate a PDF/CSV
  alert('Export functionality would be implemented here')
}

const updateStatus = (newStatus) => {
  // In a real app, this would update the incident status
  alert(`Status update to ${newStatus} would be implemented here`)
}
</script>

<template>
  <div class="incident-detail">
    <div v-if="loading" class="loading">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <div v-else-if="!incident" class="not-found">
      <div class="alert alert-danger">
        <h4>Incident Not Found</h4>
        <p>The requested incident could not be found.</p>
        <button class="btn btn-primary" @click="goBack">Go Back</button>
      </div>
    </div>

    <div v-else class="incident-content">
      <!-- Header Actions -->
      <div class="header-actions">
        <button class="btn btn-default" @click="goBack">
          <i class="glyphicon glyphicon-arrow-left"></i> Back
        </button>
        <div class="action-buttons">
          <button class="btn btn-primary" @click="editIncident">
            <i class="glyphicon glyphicon-edit"></i> Edit
          </button>
          <button class="btn btn-success" @click="exportIncident">
            <i class="glyphicon glyphicon-download"></i> Export
          </button>
        </div>
      </div>

      <!-- Incident Header -->
      <div class="panel panel-danger">
        <div class="panel-heading">
          <h3 class="panel-title">
            <i class="glyphicon glyphicon-exclamation-sign"></i> 
            {{ incident.title }}
          </h3>
        </div>
        <div class="panel-body">
          <div class="row">
            <div class="col-md-8">
              <h4>Incident Information</h4>
              <div class="info-grid">
                <div class="info-item">
                  <label>Status:</label>
                  <span :class="`label ${getStatusBadgeClass(incident.status)}`">
                    {{ incident.status }}
                  </span>
                </div>
                <div class="info-item">
                  <label>Date:</label>
                  <span>{{ new Date(incident.date).toLocaleDateString() }}</span>
                </div>
                <div class="info-item">
                  <label>Reported By:</label>
                  <span>{{ incident.reportedBy }}</span>
                </div>
                <div class="info-item">
                  <label>Severity:</label>
                  <span :class="`label ${getSeverityBadgeClass(incident.severity)}`">
                    {{ incident.severity }}
                  </span>
                </div>
                <div class="info-item">
                  <label>Description:</label>
                  <span>{{ incident.description }}</span>
                </div>
              </div>
            </div>
            <div class="col-md-4">
              <div class="status-summary">
                <h5>Quick Actions</h5>
                <div class="action-list">
                  <button class="btn btn-block btn-info" @click="updateStatus('In Progress')">
                    <i class="glyphicon glyphicon-play"></i> Start Response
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

      <!-- Incident Response Timeline -->
      <div class="panel panel-info">
        <div class="panel-heading">
          <h3 class="panel-title">
            <i class="glyphicon glyphicon-time"></i> 
            Response Timeline
          </h3>
        </div>
        <div class="panel-body">
          <div class="timeline">
            <div class="timeline-item">
              <div class="timeline-marker timeline-marker-danger"></div>
              <div class="timeline-content">
                <div class="timeline-header">
                  <h5>Incident Reported</h5>
                  <span class="timeline-date">{{ new Date(incident.date).toLocaleDateString() }}</span>
                </div>
                <p>Incident reported by {{ incident.reportedBy }}</p>
                <small class="text-muted">Severity: {{ incident.severity }}</small>
              </div>
            </div>
            
            <div class="timeline-item">
              <div class="timeline-marker timeline-marker-warning"></div>
              <div class="timeline-content">
                <div class="timeline-header">
                  <h5>Initial Response</h5>
                  <span class="timeline-date">{{ new Date(new Date(incident.date).getTime() + 30*60*1000).toLocaleTimeString() }}</span>
                </div>
                <p>Emergency response team dispatched to location</p>
                <small class="text-muted">Response Time: 30 minutes</small>
              </div>
            </div>
            
            <div class="timeline-item">
              <div class="timeline-marker timeline-marker-info"></div>
              <div class="timeline-content">
                <div class="timeline-header">
                  <h5>Assessment & Containment</h5>
                  <span class="timeline-date">{{ new Date(new Date(incident.date).getTime() + 2*60*60*1000).toLocaleTimeString() }}</span>
                </div>
                <p>Incident assessed and containment measures implemented</p>
                <small class="text-muted">Status: Under Control</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Response Actions -->
      <div class="panel panel-warning">
        <div class="panel-heading">
          <h3 class="panel-title">
            <i class="glyphicon glyphicon-tasks"></i> 
            Response Actions
          </h3>
        </div>
        <div class="panel-body">
          <div class="response-actions">
            <div class="row">
              <div class="col-md-6">
                <h5>Immediate Actions</h5>
                <div class="action-list">
                  <div class="action-item">
                    <i class="glyphicon glyphicon-phone"></i>
                    <span>Emergency services contacted</span>
                    <span class="label label-success">Completed</span>
                  </div>
                  <div class="action-item">
                    <i class="glyphicon glyphicon-user"></i>
                    <span>Area evacuated</span>
                    <span class="label label-success">Completed</span>
                  </div>
                  <div class="action-item">
                    <i class="glyphicon glyphicon-fire"></i>
                    <span>Fire suppression activated</span>
                    <span class="label label-success">Completed</span>
                  </div>
                </div>
              </div>
              <div class="col-md-6">
                <h5>Follow-up Actions</h5>
                <div class="action-list">
                  <div class="action-item">
                    <i class="glyphicon glyphicon-search"></i>
                    <span>Investigation initiated</span>
                    <span class="label label-warning">In Progress</span>
                  </div>
                  <div class="action-item">
                    <i class="glyphicon glyphicon-wrench"></i>
                    <span>Repairs scheduled</span>
                    <span class="label label-info">Scheduled</span>
                  </div>
                  <div class="action-item">
                    <i class="glyphicon glyphicon-file"></i>
                    <span>Report documentation</span>
                    <span class="label label-info">Pending</span>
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
                <h5>Investigations</h5>
                <div v-if="props.activities.investigations.filter(inv => inv.occupancyId === occupancy?.id).length === 0" class="text-muted">
                  No investigations found for this occupancy
                </div>
                <div v-else>
                  <div 
                    v-for="investigation in props.activities.investigations.filter(inv => inv.occupancyId === occupancy?.id)" 
                    :key="investigation.id"
                    class="related-item"
                  >
                    <strong>{{ investigation.title }}</strong>
                    <span :class="`label ${getStatusBadgeClass(investigation.status)}`">
                      {{ investigation.status }}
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
.incident-detail {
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

.timeline-marker-danger {
  background-color: var(--apx-red-orange);
}

.timeline-marker-warning {
  background-color: var(--apx-red-orange);
}

.timeline-marker-info {
  background-color: var(--apx-medium-gray);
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

/* Response Actions Styling */
.response-actions h5 {
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  margin-bottom: 15px;
}

.action-list {
  display: grid;
  gap: 15px;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 15px;
  background: rgba(145, 144, 144, 0.05);
  border-radius: 6px;
  border: 1px solid var(--apx-light-gray);
}

.action-item i {
  color: var(--apx-orange);
  font-size: 18px;
  min-width: 20px;
}

.action-item span:nth-child(2) {
  flex: 1;
  font-family: 'Raleway', sans-serif;
  color: var(--apx-medium-gray);
}

.action-item .label {
  margin-left: auto;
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
  
  .action-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .action-item .label {
    margin-left: 0;
    align-self: flex-end;
  }
}
</style>
