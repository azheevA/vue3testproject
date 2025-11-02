<template>
  <div class="filters-container">
    <div class="filters-grid">
      <div class="filter-item">
        <input
          v-model="filters.search"
          type="text"
          placeholder="Search..."
          class="filter-input search-input"
          @input="applyFilters"
        />
      </div>
      
      <div class="filter-item" v-for="filter in filterConfig" :key="filter.key">
        <label :for="filter.key" class="filter-label">{{ filter.label }}</label>
        <select
          :id="filter.key"
          v-model="filters[filter.key]"
          class="filter-select"
          @change="applyFilters"
        >
          <option value="">All</option>
          <option v-for="option in filter.options" :key="option" :value="option">
            {{ option }}
          </option>
        </select>
      </div>
      
      <div class="filter-item">
        <label class="filter-label">Date From</label>
        <input
          v-model="filters.dateFrom"
          type="date"
          class="filter-input"
          @change="applyFilters"
        />
      </div>
      
      <div class="filter-item">
        <label class="filter-label">Date To</label>
        <input
          v-model="filters.dateTo"
          type="date"
          class="filter-input"
          @change="applyFilters"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  filterConfig: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['filter-change'])

const filters = ref({
  search: '',
  dateFrom: '',
  dateTo: '',
  ...Object.fromEntries(props.filterConfig.map(f => [f.key, '']))
})

const applyFilters = () => {
  emit('filter-change', { ...filters.value })
}
</script>

<style scoped>
.filters-container {
  width: 100%;
  margin-bottom: 1.5rem;
}

.filters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-label {
  font-weight: 600;
  color: #2d3748;
  font-size: 0.875rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.filter-input,
.filter-select {
  padding: 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.875rem;
  transition: all 0.2s ease;
  width: 100%;
  box-sizing: border-box;
  background: white;
}

.filter-input:focus,
.filter-select:focus {
  outline: none;
  border-color: #4299e1;
  box-shadow: 0 0 0 3px rgba(66, 153, 225, 0.1);
}

.search-input {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%239ca3af'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'%3E%3C/path%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: 0.75rem center;
  background-size: 1rem;
  padding-left: 2.5rem;
}

@media (max-width: 1024px) {
  .filters-grid {
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 0.75rem;
    padding: 1rem;
  }
}

@media (max-width: 768px) {
  .filters-grid {
    grid-template-columns: 1fr;
    gap: 0.75rem;
    padding: 1rem;
  }
  
  .filter-input,
  .filter-select {
    padding: 0.625rem;
    font-size: 16px;
  }
}

@media (max-width: 480px) {
  .filters-grid {
    padding: 0.75rem;
    gap: 0.5rem;
  }
  
  .filter-input,
  .filter-select {
    padding: 0.5rem;
  }
}
</style>