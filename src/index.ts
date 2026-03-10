import axios from 'axios';

async function main(): Promise<void> {
  console.log('Moneyforward API test starter');

  const placeholderUrl = 'https://api.example.com/health';

  try {
    const response = await axios.get(placeholderUrl);
    console.log('Sample request status:', response.status);
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('Sample request failed:', error.message);
    } else {
      console.error('Unexpected error:', error);
    }
  }
}

main().catch((err) => {
  console.error('Fatal error in main:', err);
  process.exit(1);
});
