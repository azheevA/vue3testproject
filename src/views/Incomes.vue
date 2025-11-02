<template>
  <div class="page-container">
    <div class="page-content">
      <h1 class="page-title">Incomes</h1>
      
      <Filters
        :filter-config="filterConfig"
        @filter-change="handleFilterChange"
      />
      
      <div v-if="loading" class="loading-state">Loading...</div>
      <div v-else-if="error" class="error-state">Error: {{ error }}</div>
      <div v-else class="content-grid">
        <div class="chart-section">
          <Chart
            v-if="chartData.length"
            :data="chartData"
            label-field="number"
            value-field="price"
            type="bar"
            title="Income Prices"
          />
        </div>
        
        <div class="pagination-section">
          <Pagination
            :current-page="currentPage"
            :total-items="filteredData.length"
            :items-per-page="itemsPerPage"
            @page-change="currentPage = $event"
          />
        </div>
        
        <div class="table-section">
          <DataTable
            :data="paginatedData"
            :columns="columns"
            :loading="loading"
            :error="error"
            :current-page="currentPage"
            :items-per-page="itemsPerPage"
            :sort-by="sortBy"
            :sort-order="sortOrder"
            @update:sort-by="sortBy = $event"
            @update:sort-order="sortOrder = $event"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useApi } from '../composables/useApi'
import DataTable from '../components/DataTable.vue'
import Filters from '../components/Filters.vue'
import Pagination from '../components/Pagination.vue'
import Chart from '../components/Chart.vue'

const { data, loading, error, fetchData } = useApi('incomes')

const currentPage = ref(1)
const itemsPerPage = ref(20)
const sortBy = ref('number')
const sortOrder = ref('asc')
const filters = ref({})

const filterConfig = [
  {
    key: 'incomeType',
    label: 'Income Type',
    options: ['Продажа', 'Возврат', 'Корректировка']
  }
]

const columns = [
  { key: 'number', title: 'Number' },
  { key: 'date', title: 'Date' },
  { key: 'last_change_date', title: 'Last Change' },
  { key: 'supplier_article', title: 'Supplier Article' },
  { key: 'tech_size', title: 'Tech Size' },
  { key: 'barcode', title: 'Barcode' },
  { key: 'quantity', title: 'Quantity' },
  { key: 'total_price', title: 'Total Price' },
  { key: 'date_close', title: 'Date Close' },
  { key: 'warehouse_name', title: 'Warehouse' },
  { key: 'nm_id', title: 'NM ID' }
]

const filteredData = computed(() => {
  let result = [...data.value]
  
  if (filters.value.search) {
    const searchLower = filters.value.search.toLowerCase()
    result = result.filter(item => 
      Object.values(item).some(val => 
        String(val).toLowerCase().includes(searchLower)
      )
    )
  }
  
  filterConfig.forEach(filter => {
    if (filters.value[filter.key]) {
      result = result.filter(item => item[filter.key] === filters.value[filter.key])
    }
  })

  if (sortBy.value) {
    result.sort((a, b) => {
      const aVal = a[sortBy.value]
      const bVal = b[sortBy.value]
      if (sortOrder.value === 'asc') {
        return aVal > bVal ? 1 : -1
      } else {
        return aVal < bVal ? 1 : -1
      }
    })
  }
  
  return result
})

const paginatedData = computed(() => {
  const startIndex = (currentPage.value - 1) * itemsPerPage.value
  const endIndex = startIndex + itemsPerPage.value
  return filteredData.value.slice(startIndex, endIndex)
})

const chartData = computed(() => {
  return paginatedData.value.map((item, index) => ({
    number: `${(currentPage.value - 1) * itemsPerPage.value + index + 1}`,
    price: item.quantity
  }))
})

const handleFilterChange = (newFilters) => {
  filters.value = newFilters
  currentPage.value = 1
  
  const apiParams = {
    dateFrom: newFilters.dateFrom || '2025-10-01',
    dateTo: newFilters.dateTo || '2025-11-01'
  }
  
  fetchData(apiParams)
}

onMounted(() => {
  fetchData()
})

watch([sortBy, sortOrder], () => {
  currentPage.value = 1
})
</script>

<style scoped>
.page-container {
  width: 100%;
  max-width: 100vw;
  overflow-x: hidden;
  min-height: 100vh;
  background: #f8fafc;
}

.page-content {
  width: 100%;
  max-width: 100%;
  padding: 1rem;
  box-sizing: border-box;
}

.page-title {
  font-size: 2rem;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 1.5rem;
  text-align: center;
}

.content-grid {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: 100%;
}

.chart-section {
  width: 100%;
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.pagination-section {
  width: 100%;
  display: flex;
  justify-content: center;
}

.table-section {
  width: 100%;
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.loading-state {
  text-align: center;
  padding: 3rem;
  font-size: 1.125rem;
  color: #4a5568;
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.error-state {
  text-align: center;
  padding: 2rem;
  font-size: 1.125rem;
  color: #e53e3e;
  background: #fed7d7;
  border: 1px solid #feb2b2;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

@media (max-width: 1024px) {
  .page-content {
    padding: 0.75rem;
  }
  
  .page-title {
    font-size: 1.75rem;
    margin-bottom: 1rem;
  }
  
  .content-grid {
    gap: 1rem;
  }
  
  .chart-section,
  .table-section {
    padding: 1rem;
    border-radius: 8px;
  }
}

@media (max-width: 768px) {
  .page-content {
    padding: 0.5rem;
  }
  
  .page-title {
    font-size: 1.5rem;
    margin-bottom: 0.75rem;
  }
  
  .content-grid {
    gap: 0.75rem;
  }
  
  .chart-section,
  .table-section {
    padding: 0.75rem;
    border-radius: 6px;
  }
  
  .loading-state,
  .error-state {
    padding: 1.5rem;
    font-size: 1rem;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 1.25rem;
  }
  
  .chart-section,
  .table-section {
    padding: 0.5rem;
    border-radius: 4px;
  }
}
</style>