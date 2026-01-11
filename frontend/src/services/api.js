import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// MOVIES API

export const getAllMovies = async () => {
  const response = await api.get('/movies');
  return response.data;
};

export const getMovie = async (id) => {
  const response = await api.get(`/movies/${id}`);
  return response.data;
};

export const createMovie = async (movieData) => {
  const token = localStorage.getItem('adminToken');
  const response = await api.post('/movies', movieData, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return response.data;
};

export const updateMovie = async (id, movieData) => {
  const token = localStorage.getItem('adminToken');
  const response = await api.put(`/movies/${id}`, movieData, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return response.data;
};

export const deleteMovie = async (id) => {
  const token = localStorage.getItem('adminToken');
  const response = await api.delete(`/movies/${id}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return response.data;
};

// REVIEWS API

export const getAllReviews = async () => {
  const response = await api.get('/reviews');
  return response.data;
};

export const getReviewsByMovie = async (movieId) => {
  const response = await api.get(`/reviews/movie/${movieId}`);
  return response.data;
};

export const createReview = async (reviewData) => {
  const response = await api.post('/reviews', reviewData);
  return response.data;
};

export const updateReview = async (id, reviewData) => {
  const response = await api.put(`/reviews/${id}`, reviewData);
  return response.data;
};

export const deleteReview = async (id) => {
  const response = await api.delete(`/reviews/${id}`);
  return response.data;
};

export const getAverageRating = async (movieId) => {
  const response = await api.get(`/reviews/movie/${movieId}/average-rating`);
  return response.data;
};