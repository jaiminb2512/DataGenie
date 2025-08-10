import { apiService } from '../services/api';

export const testFastAPIConnection = async () => {
  try {
    console.log('Testing FastAPI connection...');
    
    // Test getting entries
    const result = await apiService.getAllEntries(1, 5);
    console.log('✅ FastAPI connection successful!');
    console.log('Entries found:', result.entries.length);
    console.log('Pagination info:', result.pagination);
    
    return true;
  } catch (error) {
    console.error('❌ FastAPI connection failed:', error);
    return false;
  }
}; 