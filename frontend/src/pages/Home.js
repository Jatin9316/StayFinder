import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { Search, MapPin, Users, Star } from 'lucide-react';
import { listingsAPI } from '../services/api';
import LoadingSpinner from '../components/UI/LoadingSpinner';

const Home = () => {
  const [searchParams, setSearchParams] = useState({
    location: '',
    min_price: '',
    max_price: '',
    property_type: ''
  });

  const { data: listings, isLoading, error } = useQuery(
    ['listings', searchParams],
    () => listingsAPI.getListings(searchParams),
    {
      keepPreviousData: true,
    }
  );

  const handleSearch = (e) => {
    e.preventDefault();
    // The query will automatically refetch due to searchParams change
  };

  const handleInputChange = (field, value) => {
    setSearchParams(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error loading listings. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Find Your Perfect Stay
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100">
              Discover unique accommodations around the world
            </p>
            
            {/* Search Form */}
            <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6">
              <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Where are you going?"
                      className="input-field pl-10"
                      value={searchParams.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Min Price
                  </label>
                  <input
                    type="number"
                    placeholder="Min price"
                    className="input-field"
                    value={searchParams.min_price}
                    onChange={(e) => handleInputChange('min_price', e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Price
                  </label>
                  <input
                    type="number"
                    placeholder="Max price"
                    className="input-field"
                    value={searchParams.max_price}
                    onChange={(e) => handleInputChange('max_price', e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Property Type
                  </label>
                  <select
                    className="input-field"
                    value={searchParams.property_type}
                    onChange={(e) => handleInputChange('property_type', e.target.value)}
                  >
                    <option value="">All types</option>
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="villa">Villa</option>
                    <option value="studio">Studio</option>
                    <option value="cabin">Cabin</option>
                  </select>
                </div>
              </form>
              
              <button
                type="submit"
                onClick={handleSearch}
                className="w-full mt-4 btn-primary flex items-center justify-center space-x-2"
              >
                <Search className="h-4 w-4" />
                <span>Search</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Listings Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">
          Available Properties
        </h2>
        
        {isLoading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {listings?.map((listing) => (
              <Link
                key={listing.id}
                to={`/listings/${listing.id}`}
                className="property-card card overflow-hidden"
              >
                <div className="aspect-w-16 aspect-h-12">
                  <img
                    src={
                      listing.images && JSON.parse(listing.images)?.[0] ||
                      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop'
                    }
                    alt={listing.title}
                    className="w-full h-48 object-cover"
                  />
                </div>
                
                <div className="p-4">
                  <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-1">
                    {listing.title}
                  </h3>
                  
                  <div className="flex items-center text-gray-600 mb-2">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span className="text-sm">{listing.location}</span>
                  </div>
                  
                  <div className="flex items-center text-gray-600 mb-3">
                    <Users className="h-4 w-4 mr-1" />
                    <span className="text-sm">{listing.max_guests} guests</span>
                    <span className="mx-2">•</span>
                    <span className="text-sm">{listing.bedrooms} bed</span>
                    <span className="mx-2">•</span>
                    <span className="text-sm">{listing.bathrooms} bath</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="text-sm text-gray-600 ml-1">4.8</span>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-gray-900">
                        ${listing.price_per_night}
                      </span>
                      <span className="text-sm text-gray-600"> / night</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
        
        {listings && listings.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No properties found matching your criteria.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
