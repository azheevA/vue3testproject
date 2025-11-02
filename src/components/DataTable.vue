<template>
  <div class="table-container">
    <div class="table-scroll-wrapper">
      <table class="data-table">
        <thead class="table-header">
          <tr>
            <th 
              v-for="column in columns" 
              :key="column.key"
              @click="handleSort(column.key)"
              :class="['table-head', { sortable: true }]"
            >
              <div class="header-content">
                <span>{{ column.title }}</span>
                <span v-if="sortBy === column.key" class="sort-indicator">
                  {{ sortOrder === 'asc' ? '↑' : '↓' }}
                </span>
              </div>
            </th>
          </tr>
        </thead>
        <tbody class="table-body">
          <tr v-for="(item, index) in data" :key="index" class="table-row">
            <td v-for="column in columns" :key="column.key" class="table-cell">
              <div class="cell-content">
                {{ item[column.key] }}
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <div v-if="loading" class="table-loading">
      Loading data...
    </div>
    
    <div v-if="error" class="table-error">
      {{ error }}
    </div>
    
    <div v-if="!loading && !error && data.length === 0" class="table-empty">
      No data available
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

const props = defineProps({
  data: {
    type: Array,
    default: () => []
  },
  columns: {
    type: Array,
    default: () => []
  },
  loading: Boolean,
  error: String,
  currentPage: Number,
  itemsPerPage: Number,
  sortBy: String,
  sortOrder: String
})

const emit = defineEmits(['update:sortBy', 'update:sortOrder'])

const handleSort = (columnKey) => {
  if (props.sortBy === columnKey) {
    const newOrder = props.sortOrder === 'asc' ? 'desc' : 'asc'
    emit('update:sortOrder', newOrder)
  } else {
    emit('update:sortBy', columnKey)
    emit('update:sortOrder', 'asc')
  }
}
</script>

<style scoped>
.table-container {
  width: 100%;
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.table-scroll-wrapper {
  width: 100%;
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;
}

.table-header {
  background: #f7fafc;
  border-bottom: 2px solid #e2e8f0;
}

.table-head {
  padding: 1rem 0.75rem;
  text-align: left;
  font-weight: 600;
  color: #2d3748;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.table-head:hover {
  background: #edf2f7;
}

.table-head.sortable .header-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.sort-indicator {
  font-size: 0.75rem;
  color: #4299e1;
}

.table-body {
  background: white;
}

.table-row {
  border-bottom: 1px solid #e2e8f0;
  transition: background-color 0.2s ease;
}

.table-row:hover {
  background: #f7fafc;
}

.table-row:last-child {
  border-bottom: none;
}

.table-cell {
  padding: 1rem 0.75rem;
  font-size: 0.875rem;
  color: #4a5568;
  max-width: 200px;
}

.cell-content {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.table-loading,
.table-error,
.table-empty {
  padding: 2rem;
  text-align: center;
  font-size: 0.875rem;
  color: #718096;
}

.table-error {
  color: #e53e3e;
  background: #fed7d7;
}

@media (max-width: 1024px) {
  .data-table {
    min-width: 700px;
  }
  
  .table-head,
  .table-cell {
    padding: 0.875rem 0.625rem;
  }
}

@media (max-width: 768px) {
  .data-table {
    min-width: 600px;
  }
  
  .table-head,
  .table-cell {
    padding: 0.75rem 0.5rem;
    font-size: 0.8125rem;
  }
  
  .table-head {
    font-size: 0.75rem;
  }
}

@media (max-width: 480px) {
  .table-container {
    border-radius: 6px;
  }
  
  .data-table {
    min-width: 500px;
  }
  
  .table-head,
  .table-cell {
    padding: 0.625rem 0.375rem;
  }
  
  .table-loading,
  .table-error,
  .table-empty {
    padding: 1.5rem;
  }
}
</style>