<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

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

const router = useRouter()
const selectedOccupancy = ref(null)
const showReport = ref(false)

const selectOccupancy = (occupancy) => {
  selectedOccupancy.value = occupancy
  showReport.value = true
}

const getActivityCounts = (occupancyId) => {
  const counts = {
    preplans: 0,
    inspections: 0,
    investigations: 0,
    incidents: 0
  }
  
  // Count direct activities
  counts.preplans = props.activities.preplans.filter(a => a.occupancyId === occupancyId).length
  counts.inspections = props.activities.inspections.filter(a => a.occupancyId === occupancyId).length
  counts.investigations = props.activities.investigations.filter(a => a.occupancyId === occupancyId).length
  counts.incidents = props.activities.incidents.filter(a => a.occupancyId === occupancyId).length
  
  // Find children and count their activities
  const occupancy = props.occupancies.find(o => o.id === occupancyId)
  if (occupancy && occupancy.children) {
    occupancy.children.forEach(child => {
      counts.preplans += props.activities.preplans.filter(a => a.occupancyId === child.id).length
      counts.inspections += props.activities.inspections.filter(a => a.occupancyId === child.id).length
      counts.investigations += props.activities.investigations.filter(a => a.occupancyId === child.id).length
      counts.incidents += props.activities.incidents.filter(a => a.occupancyId === child.id).length
    })
  }
  
  return counts
}

const renderOccupancyTree = (occupancy, level = 0) => {
  const counts = getActivityCounts(occupancy.id)
  const hasChildren = occupancy.children && occupancy.children.length > 0
  
  return `
    <div class="occupancy-item" data-id="${occupancy.id}" style="margin-left: ${level * 20}px;">
      <div class="occupancy-header">
        <span class="occupancy-name">${occupancy.name}</span>
        <span class="occupancy-type label label-info">${occupancy.type}</span>
        <span class="occupancy-address">${occupancy.address}</span>
        <span class="occupancy-global-id">${occupancy.globalId}</span>
      </div>
      <div class="occupancy-stats">
        <span class="stat-item">
          <strong>Preplans:</strong> ${counts.preplans}
        </span>
        <span class="stat-item">
          <strong>Inspections:</strong> ${counts.inspections}
        </span>
        <span class="stat-item">
          <strong>Investigations:</strong> ${counts.investigations}
        </span>
        <span class="stat-item">
          <strong>Incidents:</strong> ${counts.incidents}
        </span>
      </div>
      ${hasChildren ? '<div class="children-indicator">Children:</div>' : ''}
    </div>
  `
}

const generateReport = () => {
  if (!selectedOccupancy.value) return
  
  const occupancy = selectedOccupancy.value
  const counts = getActivityCounts(occupancy.id)
  
  // Generate report content
  const reportContent = `
    <h2>Occupancy Report – ${occupancy.businessName}</h2>
    <p><strong>Address:</strong> ${occupancy.address}, ${occupancy.city}, ${occupancy.state} ${occupancy.zip}</p>
    <p><strong>Global ID:</strong> ${occupancy.globalId}</p>
    <p><strong>Type:</strong> ${occupancy.type}</p>
    
    <h3>Activity Summary</h3>
    <ul>
      <li>Preplans: ${counts.preplans}</li>
      <li>Inspections: ${counts.inspections}</li>
      <li>Investigations: ${counts.investigations}</li>
      <li>Incidents: ${counts.incidents}</li>
    </ul>
    
    ${occupancy.children && occupancy.children.length > 0 ? `
      <h3>Child Occupancies</h3>
      <ul>
        ${occupancy.children.map(child => `
          <li>${child.name} - ${child.address} (${child.globalId})</li>
        `).join('')}
      </ul>
    ` : ''}
  `
  
  // For demo purposes, we'll just show the report in an alert
  // In a real app, this would generate a proper PDF/CSV
  alert('Report Generated!\n\n' + reportContent)
}

const navigateToActivities = (activityType) => {
  if (selectedOccupancy.value) {
    // Navigate to the appropriate tab with the occupancy pre-selected
    if (activityType === 'preplan' || activityType === 'inspection') {
      // For preplans and inspections, go to Scheduled Activities
      router.push({ 
        path: '/scheduled',
        query: { 
          occupancy: selectedOccupancy.value.id,
          type: activityType 
        }
      })
    } else {
      // For investigations and incidents, go to Completed Activities
      router.push({ 
        path: '/completed',
        query: { 
          occupancy: selectedOccupancy.value.id,
          type: activityType 
        }
      })
    }
  }
}
</script>

<template>
  <div class="occupancy-summary">
    <div class="row">
      <!-- Left Side - Occupancy Tree -->
      <div class="col-md-6">
        <div class="panel panel-default">
          <div class="panel-heading">
            <h3 class="panel-title">Occupancy Structure</h3>
          </div>
          <div class="panel-body">
            <div class="occupancy-tree">
              <div 
                v-for="occupancy in occupancies" 
                :key="occupancy.id"
                class="occupancy-item"
                @click="selectOccupancy(occupancy)"
                :class="{ 'selected': selectedOccupancy?.id === occupancy.id }"
              >
                <div class="occupancy-header">
                  <span class="occupancy-name">{{ occupancy.name }}</span>
                  <span class="occupancy-type label label-info">{{ occupancy.type }}</span>
                </div>
                <div class="occupancy-address">{{ occupancy.address }}</div>
                <div class="occupancy-global-id">{{ occupancy.globalId }}</div>
                
                <!-- Children -->
                <div v-if="occupancy.children && occupancy.children.length > 0" class="children-section">
                  <div class="children-indicator">Children:</div>
                  <div 
                    v-for="child in occupancy.children" 
                    :key="child.id"
                    class="child-occupancy"
                    @click.stop="selectOccupancy(child)"
                    :class="{ 'selected': selectedOccupancy?.id === child.id }"
                  >
                    <div class="child-header">
                      <span class="child-name">{{ child.name }}</span>
                      <span class="child-type label label-default">{{ child.type }}</span>
                    </div>
                    <div class="child-address">{{ child.address }}</div>
                    <div class="child-global-id">{{ child.globalId }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Right Side - Details & Report -->
      <div class="col-md-6">
        <div v-if="selectedOccupancy" class="panel panel-primary">
          <div class="panel-heading">
            <h3 class="panel-title">Selected Occupancy Details</h3>
          </div>
          <div class="panel-body">
            <h4>{{ selectedOccupancy.name }}</h4>
            <p><strong>Business:</strong> {{ selectedOccupancy.businessName }}</p>
            <p><strong>Address:</strong> {{ selectedOccupancy.address }}, {{ selectedOccupancy.city }}, {{ selectedOccupancy.state }} {{ selectedOccupancy.zip }}</p>
            <p><strong>Type:</strong> {{ selectedOccupancy.type }}</p>
            <p><strong>Global ID:</strong> {{ selectedOccupancy.globalId }}</p>
            
            <hr>
            
            <h5>Activity Summary</h5>
            <div class="activity-counts">
              <div class="row">
                <div class="col-xs-6">
                  <div class="count-box clickable" @click="navigateToActivities('preplan')">
                    <span class="count-number">{{ getActivityCounts(selectedOccupancy.id).preplans }}</span>
                    <span class="count-label">Preplans</span>
                    <div class="count-hover-text">Click to view all preplans</div>
                  </div>
                </div>
                <div class="col-xs-6">
                  <div class="count-box clickable" @click="navigateToActivities('inspection')">
                    <span class="count-number">{{ getActivityCounts(selectedOccupancy.id).inspections }}</span>
                    <span class="count-label">Inspections</span>
                    <div class="count-hover-text">Click to view all inspections</div>
                  </div>
                </div>
              </div>
              <div class="row">
                <div class="col-xs-6">
                  <div class="count-box clickable" @click="navigateToActivities('investigation')">
                    <span class="count-number">{{ getActivityCounts(selectedOccupancy.id).investigations }}</span>
                    <span class="count-label">Investigations</span>
                    <div class="count-hover-text">Click to view all investigations</div>
                  </div>
                </div>
                <div class="col-xs-6">
                  <div class="count-box clickable" @click="navigateToActivities('incident')">
                    <span class="count-number">{{ getActivityCounts(selectedOccupancy.id).incidents }}</span>
                    <span class="count-label">Incidents</span>
                    <div class="count-hover-text">Click to view all incidents</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="actions-panel">
              <button class="btn btn-success" @click="generateReport">
                <i class="glyphicon glyphicon-download"></i> Generate Report
              </button>
              <div class="btn-group" style="margin-left: 10px;">
                <button class="btn btn-primary dropdown-toggle" data-toggle="dropdown">
                  Export <span class="caret"></span>
                </button>
                <ul class="dropdown-menu">
                  <li><a href="#" @click.prevent="generateReport">PDF</a></li>
                  <li><a href="#" @click.prevent="generateReport">CSV</a></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
        
        <div v-else class="panel panel-default">
          <div class="panel-heading">
            <h3 class="panel-title">Occupancy Details</h3>
          </div>
          <div class="panel-body">
            <p class="text-muted">Select an occupancy from the left to view details and generate reports.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.occupancy-summary {
  padding: 20px 0;
}

.occupancy-item {
  border: 2px solid var(--apx-light-gray);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: var(--apx-white);
  box-shadow: 0 2px 4px rgba(51, 52, 61, 0.1);
}

.occupancy-item:hover {
  border-color: var(--apx-orange);
  box-shadow: 0 4px 12px rgba(235, 67, 23, 0.2);
  transform: translateY(-2px);
}

.occupancy-item.selected {
  border-color: var(--apx-orange);
  background-color: rgba(235, 67, 23, 0.05);
  box-shadow: 0 4px 12px rgba(235, 67, 23, 0.15);
}

.occupancy-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 12px;
}

.occupancy-name {
  font-weight: 700;
  font-size: 18px;
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
}

.occupancy-address {
  color: var(--apx-medium-gray);
  font-size: 14px;
  margin-bottom: 8px;
  font-family: 'Raleway', sans-serif;
}

.occupancy-global-id {
  color: var(--apx-light-gray);
  font-size: 12px;
  font-family: 'Raleway', sans-serif;
  font-weight: 500;
}

.children-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 2px solid rgba(145, 144, 144, 0.3);
}

.children-indicator {
  font-weight: 700;
  color: var(--apx-dark-gray);
  margin-bottom: 15px;
  font-family: 'Open Sans', sans-serif;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.child-occupancy {
  border: 2px solid rgba(145, 144, 144, 0.3);
  border-radius: 6px;
  padding: 15px;
  margin-bottom: 12px;
  margin-left: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: rgba(145, 144, 144, 0.02);
}

.child-occupancy:hover {
  border-color: var(--apx-red-orange);
  background-color: rgba(211, 55, 24, 0.05);
  box-shadow: 0 3px 8px rgba(211, 55, 24, 0.15);
}

.child-occupancy.selected {
  border-color: var(--apx-red-orange);
  background-color: rgba(211, 55, 24, 0.08);
  box-shadow: 0 3px 8px rgba(211, 55, 24, 0.2);
}

.child-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.child-name {
  font-weight: 700;
  font-size: 16px;
  color: var(--apx-dark-gray);
  font-family: 'Open Sans', sans-serif;
}

.child-address {
  color: var(--apx-medium-gray);
  font-size: 13px;
  margin-bottom: 5px;
  font-family: 'Raleway', sans-serif;
}

.child-global-id {
  color: var(--apx-light-gray);
  font-size: 11px;
  font-family: 'Raleway', sans-serif;
  font-weight: 500;
}

.activity-counts {
  margin: 25px 0;
}

.count-box {
  text-align: center;
  padding: 20px;
  border: 2px solid var(--apx-light-gray);
  border-radius: 8px;
  margin-bottom: 15px;
  background: linear-gradient(135deg, rgba(235, 67, 23, 0.05) 0%, rgba(211, 55, 24, 0.05) 100%);
  transition: all 0.3s ease;
  position: relative; /* Added for hover text positioning */
}

.count-box:hover {
  border-color: var(--apx-orange);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(235, 67, 23, 0.15);
}

.count-box.clickable {
  cursor: pointer;
  transition: all 0.3s ease;
}

.count-box.clickable:hover {
  border-color: var(--apx-orange);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(235, 67, 23, 0.15);
  background: linear-gradient(135deg, rgba(235, 67, 23, 0.1) 0%, rgba(211, 55, 24, 0.1) 100%);
}

.count-box.clickable:active {
  transform: translateY(0);
  box-shadow: 0 2px 6px rgba(235, 67, 23, 0.2);
}

.count-number {
  display: block;
  font-size: 28px;
  font-weight: 800;
  color: var(--apx-orange);
  font-family: 'Open Sans', sans-serif;
}

.count-label {
  font-size: 12px;
  color: var(--apx-medium-gray);
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.5px;
  font-family: 'Open Sans', sans-serif;
}

.count-hover-text {
  position: absolute;
  top: 100%; /* Position below the count number */
  left: 50%;
  transform: translateX(-50%);
  background-color: var(--apx-dark-gray);
  color: var(--apx-white);
  padding: 5px 10px;
  border-radius: 5px;
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.3s ease-in-out, visibility 0.3s ease-in-out;
  z-index: 10;
  margin-top: 5px;
}

.count-box:hover .count-hover-text {
  opacity: 1;
  visibility: visible;
}

.actions-panel {
  margin-top: 25px;
  padding-top: 25px;
  border-top: 2px solid rgba(145, 144, 144, 0.3);
}

/* APX Brand Button Styling */
.btn {
  font-family: 'Open Sans', sans-serif;
  font-weight: 600;
  border-radius: 6px;
  padding: 10px 20px;
  transition: all 0.3s ease;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Panel Styling */
.panel {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(51, 52, 61, 0.1);
  border: none;
}

.panel-heading {
  border-radius: 8px 8px 0 0;
  border: none;
}

.panel-title {
  font-family: 'Open Sans', sans-serif;
  font-weight: 700;
  font-size: 16px;
}

.panel-body {
  padding: 25px;
}
</style>
