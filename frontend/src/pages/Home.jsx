import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllMovies, createMovie, deleteMovie } from '../services/api';

function Home({ isAdmin, onLogout }) {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    year: new Date().getFullYear(),
    poster: '',
  });

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const data = await getAllMovies();
      setMovies(data);
    } catch (error) {
      console.error('Error fetching movies:', error);
      alert('Failed to load movies');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMovie = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      alert('Title and description are required');
      return;
    }
    try {
      await createMovie(formData);
      setShowForm(false);
      setFormData({ title: '', description: '', year: new Date().getFullYear(), poster: '' });
      fetchMovies();
    } catch (error) {
      console.error('Error creating movie:', error);
      alert('Failed to create movie');
    }
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm('Are you sure you want to delete this movie?')) {
      return;
    }
    try {
      await deleteMovie(id);
      fetchMovies();
    } catch (error) {
      console.error('Error deleting movie:', error);
      alert('Failed to delete movie');
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} style={{ color: i <= rating ? '#FFD700' : '#ccc', fontSize: '20px' }}>
          ★
        </span>
      );
    }
    return stars;
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <h1 style={styles.logo}>🎬 Movie Reviews</h1>
        <div>
          {isAdmin ? (
            <>
              <button onClick={() => setShowForm(true)} style={styles.addButton}>
                + Add Movie
              </button>
              <button onClick={onLogout} style={styles.logoutButton}>
                Logout
              </button>
            </>
          ) : (
            <button onClick={() => navigate('/admin')} style={styles.adminLoginButton}>
              Admin Login
            </button>
          )}
        </div>
      </header>

      {/* Add Movie Form Modal */}
      {showForm && isAdmin && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h2 style={styles.modalTitle}>Add New Movie</h2>
            <form onSubmit={handleCreateMovie} style={styles.form}>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={styles.input}
                  placeholder="Enter movie title"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={styles.textarea}
                  placeholder="Enter movie description"
                  rows="4"
                  required
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Year</label>
                <input
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                  style={styles.input}
                  min="1888"
                  max="2100"
                />
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Poster URL (optional)</label>
                <input
                  type="text"
                  value={formData.poster}
                  onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                  style={styles.input}
                  placeholder="https://example.com/poster.jpg"
                />
              </div>

              <div style={styles.buttonGroup}>
                <button type="submit" style={styles.submitButton}>
                  Create Movie
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormData({ title: '', description: '', year: new Date().getFullYear(), poster: '' });
                  }}
                  style={styles.cancelButton}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Movies Grid */}
      <div style={styles.content}>
        {loading ? (
          <p style={styles.loading}>Loading movies...</p>
        ) : movies.length === 0 ? (
          <div style={styles.empty}>
            <p>No movies yet. Add your first movie!</p>
          </div>
        ) : (
          <div style={styles.grid}>
            {movies.map((movie) => (
              <div key={movie.id} style={styles.card}>
                {movie.poster && (
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    style={styles.poster}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                )}
                <div style={styles.cardContent}>
                  <h3 style={styles.movieTitle}>{movie.title}</h3>
                  <p style={styles.year}>{movie.year}</p>
                  <div style={styles.rating}>
                    {renderStars(Math.round(movie.averageRating))}
                    <span style={styles.ratingText}>
                      {movie.averageRating > 0 ? movie.averageRating.toFixed(1) : 'No ratings'}
                    </span>
                  </div>
                  <p style={styles.reviewCount}>
                    {movie.reviewCount} {movie.reviewCount === 1 ? 'review' : 'reviews'}
                  </p>
                  <div style={styles.cardButtons}>
                    <button
                      onClick={() => navigate(`/movie/${movie.id}`)}
                      style={styles.viewButton}
                    >
                      View Details
                    </button>
                    {isAdmin && (
                      <button
                        onClick={() => handleDeleteMovie(movie.id)}
                        style={styles.deleteButton}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#1a1a2e',
    color: 'white',
    padding: '20px 40px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  logo: {
    fontSize: '28px',
    fontWeight: 'bold',
    margin: 0,
  },
  addButton: {
    padding: '12px 24px',
    backgroundColor: '#e94560',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  content: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '40px 20px',
  },
  loading: {
    textAlign: 'center',
    fontSize: '18px',
    color: '#666',
  },
  empty: {
    textAlign: 'center',
    padding: '60px 20px',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
  poster: {
    width: '100%',
    height: '400px',
    objectFit: 'cover',
  },
  cardContent: {
    padding: '20px',
  },
  movieTitle: {
    fontSize: '20px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
    color: '#1a1a2e',
  },
  year: {
    fontSize: '14px',
    color: '#666',
    margin: '0 0 12px 0',
  },
  rating: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '8px',
  },
  ratingText: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1a1a2e',
  },
  reviewCount: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '16px',
  },
  cardButtons: {
    display: 'flex',
    gap: '8px',
  },
  viewButton: {
    flex: 1,
    padding: '10px',
    backgroundColor: '#0f3460',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  deleteButton: {
    padding: '10px 16px',
    backgroundColor: '#e94560',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '12px',
    width: '90%',
    maxWidth: '600px',
    maxHeight: '90vh',
    overflow: 'auto',
  },
  modalTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '20px',
    color: '#1a1a2e',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1a1a2e',
  },
  input: {
    padding: '12px',
    border: '2px solid #ddd',
    borderRadius: '6px',
    fontSize: '16px',
    outline: 'none',
  },
  textarea: {
    padding: '12px',
    border: '2px solid #ddd',
    borderRadius: '6px',
    fontSize: '16px',
    outline: 'none',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
  },
  submitButton: {
    flex: 1,
    padding: '12px',
    backgroundColor: '#0f3460',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  cancelButton: {
    flex: 1,
    padding: '12px',
    backgroundColor: '#6c757d',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  adminLoginButton: {
    padding: '12px 24px',
    background: 'linear-gradient(90deg, #0f3460 0%, #16213e 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginLeft: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
    transition: 'background 0.2s',
  },
  logoutButton: {
    padding: '12px 24px',
    background: 'linear-gradient(90deg, #6c757d 0%, #495057 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginLeft: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
    transition: 'background 0.2s',
  },
};

export default Home;