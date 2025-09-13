import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { MapPin, Users, Bed, Bath, Star, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { listingsAPI, bookingsAPI } from '../services/api';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import MapDisplay from '../components/UI/MapDisplay';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const ListingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1
  });
  const [showConfirmation, setShowConfirmation] = useState(false);
  
  const { data: listing, isLoading, error } = useQuery(
    ['listing', id],
    () => listingsAPI.getListing(id)
  );

  // Booking mutation
  const createBookingMutation = useMutation(
    (bookingData) => bookingsAPI.createBooking(bookingData),
    {
      onSuccess: () => {
        setShowConfirmation(true);
        queryClient.invalidateQueries(['booking']);
      },      onError: (error) => {
        toast.error(error.response?.data?.detail || 'Failed to create booking');
      }
    }
  );

  // Handle booking form changes
  const handleBookingChange = (field, value) => {
    setBookingData(prev => ({
      ...prev,
      [field]: value
    }));
  };
  // Handle booking submission
  const handleReserve = async () => {
    if (!user) {
      toast.error('Please log in to make a booking');
      navigate('/login');
      return;
    }

    if (!bookingData.checkIn || !bookingData.checkOut) {
      toast.error('Please select check-in and check-out dates');
      return;
    }

    if (new Date(bookingData.checkOut) <= new Date(bookingData.checkIn)) {
      toast.error('Check-out date must be after check-in date');
      return;
    }

    const booking = {
      listing_id: parseInt(id),
      check_in: new Date(bookingData.checkIn).toISOString(),
      check_out: new Date(bookingData.checkOut).toISOString(),
      guest_count: parseInt(bookingData.guests),
      special_requests: ""
    };

    try {
      await createBookingMutation.mutateAsync(booking);
    } catch (error) {
      console.error('Booking failed:', error);
    }
  };

  // Calculate booking details
  const calculateBookingDetails = () => {
    if (!bookingData.checkIn || !bookingData.checkOut || !listing) {
      return { nights: 0, subtotal: 0, serviceFee: 50, total: 50 };
    }
    
    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const subtotal = nights * listing.price_per_night;
    const serviceFee = 50;
    const total = subtotal + serviceFee;
    
    return { nights, subtotal, serviceFee, total };
  };
  const bookingDetails = calculateBookingDetails();

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (!listing?.images) return;
      
      const images = JSON.parse(listing.images);
      if (images.length <= 1) return;
      
      if (event.key === 'ArrowLeft') {
        setCurrentImageIndex((prevIndex) => 
          prevIndex === 0 ? images.length - 1 : prevIndex - 1
        );
      } else if (event.key === 'ArrowRight') {
        setCurrentImageIndex((prevIndex) => 
          prevIndex === images.length - 1 ? 0 : prevIndex + 1
        );
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [listing?.images]);

  if (isLoading) return <LoadingSpinner />;
  
  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-red-600">Error loading listing. Please try again.</p>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-gray-600">Listing not found.</p>
        </div>
      </div>
    );
  }
  const images = listing.images ? JSON.parse(listing.images) : [];
  const amenities = listing.amenities ? JSON.parse(listing.amenities) : [];

  const nextImage = () => {
    setCurrentImageIndex((prevIndex) => 
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    );
  };
  const prevImage = () => {
    setCurrentImageIndex((prevIndex) => 
      prevIndex === 0 ? images.length - 1 : prevIndex - 1
    );
  };
  
  const goToImage = (index) => {
    setCurrentImageIndex(index);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{listing.title}</h1>
        <div className="flex items-center text-gray-600 mb-4">
          <div className="flex items-center mr-4">
            <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
            <span>4.8</span>
          </div>
          <div className="flex items-center">
            <MapPin className="h-4 w-4 mr-1" />
            <span>{listing.location}</span>
          </div>
        </div>
      </div>      {/* Image Carousel */}
      <div className="mb-8">
        {images.length > 0 ? (
          <div className="relative">
            {/* Main Image Display */}
            <div className="relative w-full h-96 bg-gray-200 rounded-lg overflow-hidden">
              <img
                src={images[currentImageIndex]}
                alt={`${listing.title} - ${currentImageIndex + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop';
                }}
              />
              
              {/* Navigation Arrows */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 p-2 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-6 w-6 text-gray-800" />
                  </button>
                  
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 p-2 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-6 w-6 text-gray-800" />
                  </button>
                </>
              )}
              
              {/* Image Counter */}
              {images.length > 1 && (
                <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm">
                  {currentImageIndex + 1} / {images.length}
                </div>
              )}
            </div>
            
            {/* Thumbnail Navigation */}
            {images.length > 1 && (
              <div className="flex space-x-2 mt-4 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => goToImage(index)}
                    className={`flex-shrink-0 w-20 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                      index === currentImageIndex 
                        ? 'border-primary-500 shadow-lg scale-105' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
            <p className="text-gray-500">No images available</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Host Info */}
          <div className="border-b border-gray-200 pb-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  {listing.property_type.charAt(0).toUpperCase() + listing.property_type.slice(1)} hosted by {listing.host.full_name}
                </h2>
                <div className="flex items-center space-x-4 text-gray-600 mt-2">
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-1" />
                    <span>{listing.max_guests} guests</span>
                  </div>
                  <div className="flex items-center">
                    <Bed className="h-4 w-4 mr-1" />
                    <span>{listing.bedrooms} bedrooms</span>
                  </div>
                  <div className="flex items-center">
                    <Bath className="h-4 w-4 mr-1" />
                    <span>{listing.bathrooms} bathrooms</span>
                  </div>
                </div>
              </div>
              <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-lg font-semibold text-gray-600">
                  {listing.host.full_name.charAt(0)}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="border-b border-gray-200 pb-6 mb-6">
            <p className="text-gray-700 leading-relaxed">{listing.description}</p>
          </div>          {/* Amenities */}
          {amenities.length > 0 && (
            <div className="border-b border-gray-200 pb-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">What this place offers</h3>
              <div className="grid grid-cols-2 gap-4">
                {amenities.map((amenity, index) => (
                  <div key={index} className="flex items-center text-gray-700">
                    <span className="w-2 h-2 bg-primary-600 rounded-full mr-3"></span>
                    {amenity}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Location Map */}
          {(listing.latitude && listing.longitude) && (
            <div className="border-b border-gray-200 pb-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Where you'll be</h3>
              <MapDisplay
                latitude={listing.latitude}
                longitude={listing.longitude}
                title={listing.title}
                address={listing.location}
                height="h-80"
                showDirectionsButton={true}
              />
            </div>
          )}
        </div>

        {/* Booking Card */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-2xl font-bold text-gray-900">${listing.price_per_night}</span>
                <span className="text-gray-600"> / night</span>
              </div>
              <div className="flex items-center">
                <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                <span className="text-sm">4.8</span>
              </div>
            </div>

            <div className="space-y-4">              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-in
                  </label>
                  <input
                    type="date"
                    className="input-field text-sm"
                    value={bookingData.checkIn}
                    onChange={(e) => handleBookingChange('checkIn', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Check-out
                  </label>
                  <input
                    type="date"
                    className="input-field text-sm"
                    value={bookingData.checkOut}
                    onChange={(e) => handleBookingChange('checkOut', e.target.value)}
                    min={bookingData.checkIn || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Guests
                </label>
                <select 
                  className="input-field"
                  value={bookingData.guests}
                  onChange={(e) => handleBookingChange('guests', e.target.value)}
                >
                  {Array.from({ length: listing.max_guests }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1} guest{i > 0 ? 's' : ''}
                    </option>
                  ))}
                </select>
              </div>              <button 
                className="w-full btn-primary flex items-center justify-center space-x-2"
                onClick={handleReserve}
                disabled={createBookingMutation.isLoading}
              >
                <Calendar className="h-4 w-4" />
                <span>
                  {createBookingMutation.isLoading ? 'Processing...' : 'Reserve'}
                </span>
              </button>

              <p className="text-sm text-gray-600 text-center">
                You won't be charged yet
              </p>
            </div>            <div className="border-t border-gray-200 pt-4 mt-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>${listing.price_per_night} × {bookingDetails.nights} night{bookingDetails.nights !== 1 ? 's' : ''}</span>
                <span>${bookingDetails.subtotal}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Service fee</span>
                <span>${bookingDetails.serviceFee}</span>
              </div>              <div className="flex justify-between font-semibold text-gray-900 text-lg border-t border-gray-200 pt-2">
                <span>Total</span>
                <span>${bookingDetails.total}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                <svg
                  className="h-6 w-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  ></path>
                </svg>
              </div>
              <h3 className="text-lg leading-6 font-medium text-gray-900 mt-4">
                Booking Confirmed!
              </h3>
              <div className="mt-2 px-7 py-3">
                <p className="text-sm text-gray-500">
                  Your booking has been confirmed. You can view and manage your bookings in your profile.
                </p>
              </div>
              <div className="items-center px-4 py-3">
                <button
                  onClick={() => {
                    setShowConfirmation(false);
                    navigate('/my-bookings');
                  }}
                  className="px-4 py-2 bg-primary-500 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-300"
                >
                  View My Bookings
                </button>
                <button
                  onClick={() => setShowConfirmation(false)}
                  className="mt-3 px-4 py-2 bg-gray-100 text-gray-800 text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-300"
                >
                  Close
                </button>
              </div>
            </div>
          </div>        </div>
      )}
    </div>
  );
}

export default ListingDetail;
