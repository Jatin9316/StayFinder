import React, { useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { ArrowLeft, Upload, Plus, X, Save } from 'lucide-react';
import { listingsAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';
import MapLocationPicker from '../../components/UI/MapLocationPicker';

const EditListing = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
    const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    latitude: null,
    longitude: null,
    price_per_night: '',
    max_guests: 1,
    bedrooms: 1,
    bathrooms: 1,
    property_type: 'apartment',
    amenities: [],
    images: []
  });

  const [newAmenity, setNewAmenity] = useState('');
  const handleLocationSelect = useCallback((locationData) => {
    setFormData(prev => ({
      ...prev,
      latitude: locationData.lat,
      longitude: locationData.lng,
      location: locationData.address || prev.location
    }));
  }, []);

  // Fetch existing listing data
  const { data: listing, isLoading: isLoadingListing, error } = useQuery(
    ['listing', id],
    () => listingsAPI.getListing(id),
    {      onSuccess: (data) => {
        // Pre-populate form with existing data
        setFormData({
          title: data.title || '',
          description: data.description || '',
          location: data.location || '',
          latitude: data.latitude || null,
          longitude: data.longitude || null,
          price_per_night: data.price_per_night || '',
          max_guests: data.max_guests || 1,
          bedrooms: data.bedrooms || 1,
          bathrooms: data.bathrooms || 1,
          property_type: data.property_type || 'apartment',
          amenities: data.amenities ? JSON.parse(data.amenities) : [],
          images: data.images ? JSON.parse(data.images) : []
        });
      }
    }
  );

  const updateListingMutation = useMutation(
    (updateData) => listingsAPI.updateListing(id, updateData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['my-listings']);
        queryClient.invalidateQueries(['listing', id]);
        toast.success('Listing updated successfully!');
        navigate('/host/dashboard');
      },
      onError: (error) => {
        toast.error(error.response?.data?.detail || 'Failed to update listing');
      }
    }
  );

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value
    }));
  };

  const addAmenity = () => {
    if (newAmenity.trim() && !formData.amenities.includes(newAmenity.trim())) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, newAmenity.trim()]
      }));
      setNewAmenity('');
    }
  };

  const removeAmenity = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter(a => a !== amenity)
    }));
  };

  const addImageUrl = () => {
    const url = prompt('Enter image URL:');
    if (url && url.trim()) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, url.trim()]
      }));
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description || !formData.location || !formData.price_per_night) {
      toast.error('Please fill in all required fields');
      return;
    }

    const submitData = {
      ...formData,
      amenities: JSON.stringify(formData.amenities),
      images: JSON.stringify(formData.images)
    };

    updateListingMutation.mutate(submitData);
  };

  if (isLoadingListing) return <LoadingSpinner />;
  
  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error Loading Listing</h1>
          <p className="text-gray-600 mb-4">
            {error.response?.data?.detail || 'Unable to load listing data'}
          </p>
          <button
            onClick={() => navigate('/host/dashboard')}
            className="btn-primary"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/host/dashboard')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Edit Listing</h1>
        <p className="text-gray-600 mt-2">Update your property details</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Information */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                name="title"
                required
                className="input-field"
                placeholder="Beautiful apartment in downtown"
                value={formData.title}
                onChange={handleChange}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                name="description"
                required
                rows={4}
                className="input-field"
                placeholder="Describe your property..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <input
                type="text"
                name="location"
                required
                className="input-field"
                placeholder="City, State"
                value={formData.location}
                onChange={handleChange}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Location on Map
              </label>
              <MapLocationPicker
                onLocationSelect={handleLocationSelect}
                initialLocation={
                  formData.latitude && formData.longitude
                    ? { lat: formData.latitude, lng: formData.longitude }
                    : null
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Property Type
              </label>
              <select
                name="property_type"
                className="input-field"
                value={formData.property_type}
                onChange={handleChange}
              >
                <option value="apartment">Apartment</option>
                <option value="house">House</option>
                <option value="villa">Villa</option>
                <option value="studio">Studio</option>
                <option value="cabin">Cabin</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price per Night ($) *
              </label>
              <input
                type="number"
                name="price_per_night"
                required
                min="1"
                className="input-field"
                placeholder="100"
                value={formData.price_per_night}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Guests
              </label>
              <input
                type="number"
                name="max_guests"
                min="1"
                max="20"
                className="input-field"
                value={formData.max_guests}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bedrooms
              </label>
              <input
                type="number"
                name="bedrooms"
                min="0"
                max="10"
                className="input-field"
                value={formData.bedrooms}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bathrooms
              </label>
              <input
                type="number"
                name="bathrooms"
                min="0"
                max="10"
                step="0.5"
                className="input-field"
                value={formData.bathrooms}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Amenities</h2>
            <div className="flex space-x-2 mb-4">
            <input
              type="text"
              placeholder="Add amenity (e.g., WiFi, Pool, Kitchen) - Press Enter to add"
              className="input-field flex-1"
              value={newAmenity}
              onChange={(e) => setNewAmenity(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
              title="Type an amenity and press Enter to add it to the list"
            />
            <button
              type="button"
              onClick={addAmenity}
              className="btn-primary"
              title="Add amenity to list"
            >
              <Plus className="h-4 w-4" />
            </button>          </div>

          <p className="text-xs text-gray-500 mb-3">
            💡 Tip: Type one amenity at a time and press Enter to add it (don't use commas)
          </p>

          <div className="flex flex-wrap gap-2">
            {formData.amenities.map((amenity, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary-100 text-primary-800"
              >
                {amenity}
                <button
                  type="button"
                  onClick={() => removeAmenity(amenity)}
                  className="ml-2 text-primary-600 hover:text-primary-800"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Images */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Images</h2>
          
          <button
            type="button"
            onClick={addImageUrl}
            className="btn-outline mb-4 flex items-center"
          >
            <Upload className="h-4 w-4 mr-2" />
            Add Image URL
          </button>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {formData.images.map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={image}
                  alt={`Property ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop';
                  }}
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/host/dashboard')}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={updateListingMutation.isLoading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <Save className="h-4 w-4 mr-2" />
            {updateListingMutation.isLoading ? 'Updating...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditListing;
