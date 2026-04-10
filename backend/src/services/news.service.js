import axios from 'axios';

export const getNoticias = async (q = 'esports') => {
  const { data } = await axios.get('https://newsapi.org/v2/everything', {
    params: {
      q,
      language: 'en',
      sortBy: 'publishedAt',
      pageSize: 10,
      apiKey: process.env.NEWS_API_KEY
    }
  });
  return data.articles;
};