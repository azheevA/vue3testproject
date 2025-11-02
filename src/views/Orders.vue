<template>
  <div class="page-container">
    <div class="page-content">
      <h1 class="page-title">Orders</h1>
      
      <div class="filters-section">
        <Filters
          :filter-config="orderFilterConfig"
          @filter-change="handleFilterChange"
        />
      </div>
      
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <span>Loading orders...</span>
      </div>
      
      <div v-else-if="error" class="error-state">
        <div class="error-icon">⚠️</div>
        <div class="error-message">Error: {{ error }}</div>
        <button class="retry-button" @click="fetchData">Try Again</button>
      </div>
      
      <div v-else class="content-wrapper">
        <div class="main-content">
          <div class="chart-container">
            <Chart
              v-if="chartData.length"
              :data="chartData"
              label-field="number"
              value-field="price"
              type="bar"
              title="Order Prices"
            />
          </div>
          
          <div class="table-container">
            <div class="table-header">
              <div class="table-info">
                Showing {{ paginatedData.length }} of {{ filteredData.length }} orders
              </div>
              <div class="pagination-wrapper">
                <Pagination
                  :current-page="currentPage"
                  :total-items="filteredData.length"
                  :items-per-page="itemsPerPage"
                  @page-change="currentPage = $event"
                />
              </div>
            </div>
            
            <DataTable
              :data="paginatedData"
              :columns="orderColumns"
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
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useApi } from '../composables/useApi'
import DataTable from '../components/DataTable.vue'
import Filters from '../components/Filters.vue'
import Pagination from '../components/Pagination.vue'
import Chart from '../components/Chart.vue'

const { data, loading, error, fetchData } = useApi('orders')

const currentPage = ref(1)
const itemsPerPage = ref(20)
const sortBy = ref('g_number')
const sortOrder = ref('desc')
const filters = ref({})

const orderFilterConfig = [
  {
    key: 'orderType',
    label: 'Order Type',
    options: ['Клиентский', 'Возврат', 'Самовывоз']
  },
  {
    key: 'status',
    label: 'Status',
    options: ['Доставлен', 'В обработке', 'Отменен']
  }
]

const orderColumns = [
  { key: 'g_number', title: 'Order Number' },
  { key: 'date', title: 'Date' },
  { key: 'last_change_date', title: 'Last Change' },
  { key: 'supplier_article', title: 'Supplier Article' },
  { key: 'tech_size', title: 'Size' },
  { key: 'barcode', title: 'Barcode' },
  { key: 'quantity', title: 'Quantity' },
  { key: 'total_price', title: 'Total Price' },
  { key: 'discount_percent', title: 'Discount %' },
  { key: 'warehouse_name', title: 'Warehouse' },
  { key: 'oblast', title: 'Region' },
  { key: 'income_id', title: 'Income ID' },
  { key: 'odid', title: 'Order ID' },
  { key: 'nm_id', title: 'NM ID' },
  { key: 'subject', title: 'Subject' },
  { key: 'category', title: 'Category' },
  { key: 'brand', title: 'Brand' }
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
  
  orderFilterConfig.forEach(filter => {
    if (filters.value[filter.key]) {
      result = result.filter(item => item[filter.key] === filters.value[filter.key])
    }
  })

  if (filters.value.dateFrom) {
    result = result.filter(item => item.date >= filters.value.dateFrom)
  }
  if (filters.value.dateTo) {
    result = result.filter(item => item.date <= filters.value.dateTo)
  }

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
    price: item.total_price || 0
  }))
})

const handleFilterChange = (newFilters) => {
  filters.value = newFilters
  currentPage.value = 1
  
  const apiParams = {
    dateFrom: newFilters.dateFrom || '2025-10-01',
    dateTo: newFilters.dateTo || '2025-11-26'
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
  min-height: 100vh;
  background: #f8fafc;
  padding: 0;
}

.page-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1.5rem;
}

.page-title {
  font-size: 2.25rem;
  font-weight: 700;
  color: #1a202c;
  margin-bottom: 2rem;
  text-align: center;
}

.filters-section {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.content-wrapper {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.main-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.chart-container {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.table-container {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.table-header {
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.table-info {
  color: #6b7280;
  font-size: 0.875rem;
  font-weight: 500;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  gap: 1rem;
}

.spinner {
  width: 2rem;
  height: 2rem;
  border: 2px solid #e5e7eb;
  border-top: 2px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 2rem;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 12px;
  text-align: center;
  gap: 1rem;
}

.error-icon {
  font-size: 2rem;
}

.error-message {
  color: #dc2626;
  font-weight: 500;
}

.retry-button {
  background: #dc2626;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.2s;
}

.retry-button:hover {
  background: #b91c1c;
}

@media (max-width: 1024px) {
  .page-content {
    padding: 1rem;
  }
  
  .page-title {
    font-size: 2rem;
    margin-bottom: 1.5rem;
  }
  
  .filters-section {
    padding: 1.25rem;
    margin-bottom: 1.5rem;
  }
  
  .content-wrapper {
    gap: 1.5rem;
  }
  
  .main-content {
    gap: 1.5rem;
  }
  
  .chart-container,
  .table-container {
    padding: 1.25rem;
  }
}

@media (max-width: 768px) {
  .page-content {
    padding: 0.75rem;
  }
  
  .page-title {
    font-size: 1.75rem;
    margin-bottom: 1rem;
  }
  
  .filters-section {
    padding: 1rem;
    margin-bottom: 1rem;
  }
  
  .content-wrapper {
    gap: 1rem;
  }
  
  .main-content {
    gap: 1rem;
  }
  
  .chart-container,
  .table-container {
    padding: 1rem;
    border-radius: 8px;
  }
  
  .table-header {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
  }
}

@media (max-width: 480px) {
  .page-content {
    padding: 0.5rem;
  }
  
  .page-title {
    font-size: 1.5rem;
  }
  
  .filters-section,
  .chart-container,
  .table-container {
    padding: 0.75rem;
    border-radius: 6px;
  }
  
  .loading-state,
  .error-state {
    padding: 2rem 1rem;
  }
}
</style>