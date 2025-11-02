<template>
  <div class="chart-container">
    <div class="chart-header">
      <h3 class="chart-title">{{ title }}</h3>
      <div v-if="loading" class="chart-loading">Loading chart data...</div>
      <div v-else-if="error" class="chart-error">Error: {{ error }}</div>
    </div>
    
    <div class="chart-wrapper">
      <Bar v-if="type === 'bar' && hasData" :data="chartData" :options="chartOptions" />
      <Line v-else-if="type === 'line' && hasData" :data="chartData" :options="chartOptions" />
      <Pie v-else-if="type === 'pie' && hasData" :data="chartData" :options="chartOptions" />
      
      <div v-else class="empty-chart">
        <div class="empty-chart-icon">📊</div>
        <div class="empty-chart-text">No data available for chart</div>
        <div class="empty-chart-subtext">Data will appear here when available</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Bar, Line, Pie } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement
} from 'chart.js'

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement
)

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  labelField: {
    type: String,
    required: true
  },
  valueField: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'bar',
    validator: (value) => ['bar', 'line', 'pie'].includes(value)
  },
  title: {
    type: String,
    default: ''
  },
  loading: Boolean,
  error: String
})

const hasData = computed(() => {
  return props.data && props.data.length > 0 && props.data.some(item => item[props.valueField] != null)
})

const chartData = computed(() => {
  if (!hasData.value) {
    return {
      labels: ['No Data'],
      datasets: [
        {
          label: props.title,
          data: [0],
          backgroundColor: ['#ecf0f1'],
          borderColor: '#bdc3c7',
          borderWidth: 1
        }
      ]
    }
  }

  return {
    labels: props.data.map(item => item[props.labelField] || 'Unknown'),
    datasets: [
      {
        label: props.title,
        data: props.data.map(item => item[props.valueField] || 0),
        backgroundColor: [
          '#667eea', '#764ba2', '#f093fb', '#f5576c',
          '#4facfe', '#00f2fe', '#43e97b', '#38f9d7'
        ],
        borderColor: '#667eea',
        borderWidth: 1
      }
    ]
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top'
    },
    title: {
      display: !!props.title,
      text: props.title
    }
  }
}))
</script>

<style scoped>
.chart-container {
  height: 400px;
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  margin-bottom: 2rem;
  display: flex;
  flex-direction: column;
}

.chart-header {
  margin-bottom: 1rem;
}

.chart-title {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1.2rem;
}

.chart-loading {
  color: #667eea;
  font-style: italic;
}

.chart-error {
  color: #e74c3c;
  font-weight: 500;
}

.chart-wrapper {
  flex: 1;
  position: relative;
}

.empty-chart {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #7f8c8d;
  text-align: center;
}

.empty-chart-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
  opacity: 0.5;
}

.empty-chart-text {
  font-size: 1.1rem;
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.empty-chart-subtext {
  font-size: 0.9rem;
  opacity: 0.7;
}
</style>