import { ref } from 'vue'

const API_PROTOCOL = 'http://'
const API_HOST = '109.73.206.144'
const API_PORT = '6969'
const API_KEY = 'E6kUTYrYwZq2tN4QEtyzsbEBk3ie'

export function useApi(endpoint) {
  const data = ref([]) 
  const loading = ref(false)
  const error = ref(null)

  const fetchData = async (params = {}) => {
    loading.value = true
    error.value = null
    try {
      const dateFrom = params.dateFrom || '2025-10-01'
      const dateTo = params.dateTo || '2025-11-26'
      const page = params.page || 1
      const limit = params.limit || 100

      let url = `${API_PROTOCOL}${API_HOST}:${API_PORT}/api/${endpoint}?key=${API_KEY}&limit=${limit}&dateFrom=${dateFrom}&dateTo=${dateTo}&page=${page}`

      // if (endpoint !== 'stocks') {
      //   url += `&dateFrom=${dateFrom}&dateTo=${dateTo}&page=${page}` // нет данных stocks по непонятным причинам status code 400
      // }

      const response = await fetch(url)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const result = await response.json()
      
      data.value = Array.isArray(result) ? result : 
                  result.data ? (Array.isArray(result.data) ? result.data : [result.data]) : 
                  [result]
                  
    } catch (err) {
      error.value = err.message
      console.error('API Error:', err)
    } finally {
      loading.value = false
    }
  }

  return {
    data,
    loading,
    error,
    fetchData
  }
}