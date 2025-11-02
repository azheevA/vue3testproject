<template>
  <div class="page">
    <div class="header">
      <h1 class="title">Stocks</h1>
    </div>
    
    <div class="filters">
      <Filters
        :filter-config="filterConfig"
        @filter-change="handleFilterChange"
      />
    </div>

    <div v-if="initialLoading" class="loading">
      <div class="loader"></div>
      <p>Loading stock data...</p>
    </div>

    

    <div v-else class="content">
      <div class="chart-box">
        <Chart
          :data="chartData"
          label-field="supplierArticle"
          value-field="quantity"
          type="pie"
          :title="'Stock Quantities by Article'"
          :loading="loading"
          :error="error"
        />
      </div>

      <div class="table-box">
        <div class="table-header">
          <div class="info">
            Showing {{ paginatedData.length }} of {{ filteredData.length }} items
          </div>
          <Pagination
            :current-page="currentPage"
            :total-items="filteredData.length"
            :items-per-page="itemsPerPage"
            @page-change="currentPage = $event"
          />
        </div>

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
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useApi } from '../composables/useApi'
import DataTable from '../components/DataTable.vue'
import Filters from '../components/Filters.vue'
import Pagination from '../components/Pagination.vue'
import Chart from '../components/Chart.vue'

const { data, loading, error, fetchData } = useApi('stocks')
const initialLoading = ref(true)

const currentPage = ref(1)
const itemsPerPage = ref(20)
const sortBy = ref('quantity')
const sortOrder = ref('desc')
const filters = ref({})

const filterConfig = [
  {
    key: 'warehouse_name',
    label: 'Warehouse',
    options: ['Основной склад', 'Резервный склад']
  }
]

const columns = [
  { key: 'last_change_date', title: 'Last Change' },
  { key: 'supplier_article', title: 'Supplier Article' },
  { key: 'tech_size', title: 'Tech Size' },
  { key: 'barcode', title: 'Barcode' },
  { key: 'quantity', title: 'Quantity' },
  { key: 'is_supply', title: 'Is Supply' },
  { key: 'is_realization', title: 'Is Realization' },
  { key: 'quantity_full', title: 'Quantity Full' },
  { key: 'quantity_not_in_orders', title: 'Not in Orders' },
  { key: 'warehouse_name', title: 'Warehouse' },
  { key: 'in_way_to_client', title: 'In Way to Client' },
  { key: 'in_way_from_client', title: 'In Way from Client' },
  { key: 'nm_id', title: 'NM ID' },
  { key: 'subject', title: 'Subject' },
  { key: 'category', title: 'Category' },
  { key: 'days_on_site', title: 'Days on Site' },
  { key: 'brand', title: 'Brand' },
  { key: 'sc_code', title: 'SC Code' },
  { key: 'price', title: 'Price' },
  { key: 'discount', title: 'Discount' }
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
  
  if (filters.value.dateFrom) {
    result = result.filter(item => item.last_change_date >= filters.value.dateFrom)
  }
  if (filters.value.dateTo) {
    result = result.filter(item => item.last_change_date <= filters.value.dateTo)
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
    supplierArticle: `${(currentPage.value - 1) * itemsPerPage.value + index + 1}`,
    quantity: item.quantity || 0
  }))
})

const handleFilterChange = (newFilters) => {
  filters.value = newFilters
  currentPage.value = 1
  
  fetchData({
    dateFrom: newFilters.dateFrom || '2024-01-01',
    dateTo: newFilters.dateTo || '2024-12-31'
  })
}

onMounted(async () => {
  await fetchData()
  initialLoading.value = false
})

watch([sortBy, sortOrder], () => {
  currentPage.value = 1
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #f5f5f5;
  padding: 20px;
}

.header {
  margin-bottom: 20px;
}

.title {
  font-size: 28px;
  font-weight: bold;
  color: #333;
  text-align: center;
  margin: 0;
}

.filters {
  background: white;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  background: white;
  border-radius: 8px;
  text-align: center;
}

.loader {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error {
  background: #ffe6e6;
  border: 1px solid #ffcccc;
  border-radius: 8px;
  padding: 30px;
  text-align: center;
  margin: 20px 0;
}

.error p {
  color: #d63031;
  margin-bottom: 16px;
  font-size: 16px;
}

.btn {
  background: #d63031;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.btn:hover {
  background: #c23616;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 1200px;
}

.chart-box {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.table-box {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 10px;
}

.info {
  color: #666;
  font-size: 14px;
}


@media (max-width: 768px) {
  .page {
    padding: 10px;
  }
  
  .title {
    font-size: 24px;
  }
  
  .filters,
  .chart-box,
  .table-box {
    padding: 15px;
  }
  
  .table-header {
    flex-direction: column;
    align-items: stretch;
    text-align: center;
  }
  
  .info {
    margin-bottom: 10px;
  }
}

@media (max-width: 480px) {
  .page {
    padding: 8px;
  }
  
  .title {
    font-size: 20px;
  }
  
  .filters,
  .chart-box,
  .table-box {
    padding: 12px;
  }
  
  .loading,
  .error {
    padding: 40px 15px;
  }
}
</style>