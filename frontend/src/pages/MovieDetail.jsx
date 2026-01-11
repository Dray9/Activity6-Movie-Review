import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getMovie, createReview, deleteReview, getAverageRating } from '../services/api';

function MovieDetail({ isAdmin }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    reviewerName: '',
    rating: 5,
    comment: '',
  });
  const [averageRating, setAverageRating] = useState(null);

  useEffect(() => {
    fetchMovie();
    fetchAverageRating();
  }, [id]);

  const fetchMovie = async () => {
    try {
      setLoading(true);
      const data = await getMovie(id);
      setMovie(data);
    } catch (error) {
      console.error('Error fetching movie:', error);
      alert('Failed to load movie');
    } finally {
      setLoading(false);
    }
  };

  const fetchAverageRating = async () => {
    try {
      const data = await getAverageRating(id);
      setAverageRating(data.averageRating);
    } catch (error) {
      setAverageRating(null);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.reviewerName || !reviewForm.comment) {
      alert('Name and comment are required');
      return;
    }
    try {
      await createReview({
        movieId: parseInt(id),
        ...reviewForm,
      });
      setShowReviewForm(false);
      setReviewForm({ reviewerName: '', rating: 5, comment: '' });
      fetchMovie();
      fetchAverageRating();
    } catch (error) {
      console.error('Error creating review:', error);
      alert('Failed to create review');
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!isAdmin) return;
    if (!window.confirm('Are you sure you want to delete this review?')) {
      return;
    }
    try {
      await deleteReview(reviewId);
      fetchMovie();
      fetchAverageRating();
    } catch (error) {
      console.error('Error deleting review:', error);
      alert('Failed to delete review');
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <span key={i} style={{ color: i <= rating ? '#FFD700' : '#ccc', fontSize: '24px' }}>
          ★
        </span>
      );
    }
    return stars;
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <p style={styles.loading}>Loading movie...</p>
      </div>
    );
  }

  if (!movie) {
    return (
      <div style={styles.container}>
        <p style={styles.error}>Movie not found</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <button onClick={() => navigate('/')} style={styles.backButton}>
          ← Back to Movies
        </button>
        <h1 style={styles.logo}>🎬 Movie Reviews</h1>
      </header>

      {/* Movie Details */}
      <div style={styles.content}>
        <div style={styles.movieSection}>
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
          <div style={styles.movieInfo}>
            <h2 style={styles.title}>{movie.title}</h2>
            <p style={styles.year}>{movie.year}</p>
            <div style={styles.rating}>
              {renderStars(Math.round(averageRating || 0))}
              <span style={styles.ratingText}>
                {averageRating ? `${averageRating} / 5.0` : 'No ratings yet'}
              </span>
            </div>
            <p style={styles.reviewCount}>
              Based on {movie.reviewCount} {movie.reviewCount === 1 ? 'review' : 'reviews'}
            </p>
            <p style={styles.description}>{movie.description}</p>
          </div>
        </div>

        {/* Reviews Section */}
        <div style={styles.reviewsSection}>
          <div style={styles.reviewsHeader}>
            <h3 style={styles.reviewsTitle}>Reviews</h3>
            <button onClick={() => setShowReviewForm(!showReviewForm)} style={styles.addReviewButton}>
              {showReviewForm ? 'Cancel' : '+ Add Review'}
            </button>
          </div>

          {/* Add Review Form */}
          {showReviewForm && (
            <div style={styles.reviewForm}>
              <h4 style={styles.formTitle}>Write a Review</h4>
              <form onSubmit={handleSubmitReview}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Your Name *</label>
                  <input
                    type="text"
                    value={reviewForm.reviewerName}
                    onChange={(e) => setReviewForm({ ...reviewForm, reviewerName: e.target.value })}
                    style={styles.input}
                    placeholder="Enter your name"
                    required
                  />
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Rating *</label>
                  <div style={styles.ratingInput}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                        style={{
                          ...styles.starButton,
                          color: star <= reviewForm.rating ? '#FFD700' : '#ccc',
                        }}
                      >
                        ★
                      </span>
                    ))}
                    <span style={styles.ratingLabel}>({reviewForm.rating} / 5)</span>
                  </div>
                </div>

                <div style={styles.inputGroup}>
                  <label style={styles.label}>Your Review *</label>
                  <textarea
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    style={styles.textarea}
                    placeholder="Write your review..."
                    rows="4"
                    required
                  />
                </div>

                <button type="submit" style={styles.submitButton}>
                  Submit Review
                </button>
              </form>
            </div>
          )}

          {/* Reviews List */}
          <div style={styles.reviewsList}>
            {movie.reviews && movie.reviews.length > 0 ? (
              movie.reviews.map((review) => (
                <div key={review.id} style={styles.reviewCard}>
                  <div style={styles.reviewHeader}>
                    <div>
                      <p style={styles.reviewerName}>{review.reviewerName}</p>
                      <div style={styles.reviewRating}>
                        {renderStars(review.rating)}
                      </div>
                    </div>
                    {isAdmin && (
                      <button
                        onClick={() => handleDeleteReview(review.id)}
                        style={styles.deleteReviewButton}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  <p style={styles.reviewComment}>{review.comment}</p>
                  <p style={styles.reviewDate}>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            ) : (
              <p style={styles.noReviews}>No reviews yet. Be the first to review!</p>
            )}
          </div>
        </div>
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
    alignItems: 'center',
    gap: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  backButton: {
    padding: '10px 20px',
    backgroundColor: 'transparent',
    color: 'white',
    border: '2px solid white',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  logo: {
    fontSize: '28px',
    fontWeight: 'bold',
    margin: 0,
  },
  content: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px 20px',
  },
  loading: {
    textAlign: 'center',
    fontSize: '18px',
    color: '#666',
    padding: '40px',
  },
  error: {
    textAlign: 'center',
    fontSize: '18px',
    color: '#e94560',
    padding: '40px',
  },
  movieSection: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '30px',
    marginBottom: '30px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    display: 'flex',
    gap: '30px',
    flexWrap: 'wrap',
  },
  poster: {
    width: '300px',
    height: '450px',
    objectFit: 'cover',
    borderRadius: '8px',
  },
  movieInfo: {
    flex: 1,
    minWidth: '300px',
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
    color: '#1a1a2e',
  },
  year: {
    fontSize: '18px',
    color: '#666',
    marginBottom: '16px',
  },
  rating: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '8px',
  },
  ratingText: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1a1a2e',
  },
  reviewCount: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '20px',
  },
  description: {
    fontSize: '16px',
    lineHeight: '1.6',
    color: '#333',
  },
  reviewsSection: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '30px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  reviewsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  reviewsTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    margin: 0,
    color: '#1a1a2e',
  },
  addReviewButton: {
    padding: '10px 20px',
    backgroundColor: '#e94560',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  reviewForm: {
    backgroundColor: '#f8f9fa',
    padding: '24px',
    borderRadius: '8px',
    marginBottom: '24px',
  },
  formTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    marginBottom: '16px',
    color: '#1a1a2e',
  },
  inputGroup: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    marginBottom: '8px',
    color: '#1a1a2e',
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '2px solid #ddd',
    borderRadius: '6px',
    fontSize: '16px',
    outline: 'none',
    boxSizing: 'border-box',
  },
  textarea: {
    width: '100%',
    padding: '12px',
    border: '2px solid #ddd',
    borderRadius: '6px',
    fontSize: '16px',
    outline: 'none',
    fontFamily: 'inherit',
    resize: 'vertical',
    boxSizing: 'border-box',
  },
  ratingInput: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  starButton: {
    fontSize: '32px',
    cursor: 'pointer',
    userSelect: 'none',
  },
  ratingLabel: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#1a1a2e',
    marginLeft: '8px',
  },
  submitButton: {
    padding: '12px 24px',
    backgroundColor: '#0f3460',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  reviewsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  reviewCard: {
    backgroundColor: '#f8f9fa',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #ddd',
},
reviewHeader: {
display: 'flex',
justifyContent: 'space-between',
alignItems: 'flex-start',
marginBottom: '12px',
},
reviewerName: {
fontSize: '16px',
fontWeight: 'bold',
margin: '0 0 8px 0',
color: '#1a1a2e',
},
reviewRating: {
fontSize: '18px',
},
deleteReviewButton: {
padding: '6px 12px',
backgroundColor: '#e94560',
color: 'white',
border: 'none',
borderRadius: '4px',
fontSize: '12px',
fontWeight: '600',
cursor: 'pointer',
},
reviewComment: {
fontSize: '15px',
lineHeight: '1.6',
color: '#333',
marginBottom: '12px',
},
reviewDate: {
fontSize: '12px',
color: '#999',
},
noReviews: {
textAlign: 'center',
fontSize: '16px',
color: '#666',
padding: '40px 20px',
},
};export default MovieDetail;