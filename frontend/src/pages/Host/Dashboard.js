import React from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Link } from 'react-router-dom';
import { Home, Calendar, DollarSign, Users, Plus, Edit3, Trash2 } from 'lucide-react';
import { listingsAPI, bookingsAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const queryClient = useQueryClient();
  
  const { data: listings, isLoading: listingsLoading } = useQuery(
    ['my-listings'],
    listingsAPI.getMyListings
  );

  const { data: bookings, isLoading: bookingsLoading } = useQuery(
    ['host-bookings'],
    bookingsAPI.getHostBookings
  );

  const deleteListingMutation = useMutation(
    listingsAPI.deleteListing,
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['my-listings']);
        toast.success('Listing deleted successfully');
      },
      onError: (error) => {
        toast.error(error.response?.data?.detail || 'Failed to delete listing');
      }
    }
  );

  const handleDeleteListing = (listingId, listingTitle) => {
    if (window.confirm(`Are you sure you want to delete "${listingTitle}"? This action cannot be undone.`)) {
      deleteListingMutation.mutate(listingId);
    }
  };

  if (listingsLoading || bookingsLoading) return <LoadingSpinner />;

  const totalEarnings = bookings?.reduce((sum, booking) => 
    booking.status === 'confirmed' || booking.status === 'completed' 
      ? sum + booking.total_price 
      : sum, 0
  ) || 0;

  const pendingBookings = bookings?.filter(booking => booking.status === 'pending').length || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Host Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage your listings and bookings</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Home className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Listings</p>
              <p className="text-2xl font-bold text-gray-900">{listings?.length || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Calendar className="h-8 w-8 text-yellow-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Bookings</p>
              <p className="text-2xl font-bold text-gray-900">{pendingBookings}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <DollarSign className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Earnings</p>
              <p className="text-2xl font-bold text-gray-900">${totalEarnings}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Bookings</p>
              <p className="text-2xl font-bold text-gray-900">{bookings?.length || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow mb-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
        </div>
        <div className="p-6">
          <Link
            to="/host/create-listing"
            className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Listing
          </Link>
        </div>
      </div>

      {/* My Listings */}
      <div className="bg-white rounded-lg shadow mb-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">My Listings</h2>
        </div>
        <div className="p-6">
          {listings && listings.length > 0 ? (            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((listing) => (
                <div key={listing.id} className="border border-gray-200 rounded-lg overflow-hidden">
                  <img
                    src={
                      (listing.images && JSON.parse(listing.images)?.[0]) ||
                      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop'
                    }
                    alt={listing.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">{listing.title}</h3>
                    <p className="text-gray-600 text-sm mb-2">{listing.location}</p>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-lg font-bold text-gray-900">
                        ${listing.price_per_night}/night
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        listing.is_available 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {listing.is_available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Link
                        to={`/host/edit-listing/${listing.id}`}
                        className="flex-1 btn-outline text-center inline-flex items-center justify-center py-2"
                      >
                        <Edit3 className="h-4 w-4 mr-1" />
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDeleteListing(listing.id, listing.title)}
                        className="flex-1 bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 py-2 px-3 rounded-lg transition-colors inline-flex items-center justify-center"
                        disabled={deleteListingMutation.isLoading}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No listings yet</h3>
              <p className="text-gray-600 mb-4">Create your first listing to start hosting guests.</p>
              <Link
                to="/host/create-listing"
                className="btn-primary inline-flex items-center"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create First Listing
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Bookings</h2>
        </div>
        <div className="p-6">
          {bookings && bookings.length > 0 ? (
            <div className="space-y-4">
              {bookings.slice(0, 5).map((booking) => (
                <div key={booking.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                  <div>
                    <p className="font-medium text-gray-900">{booking.listing.title}</p>
                    <p className="text-sm text-gray-600">
                      {booking.guest.full_name} • {new Date(booking.check_in).toLocaleDateString()} - {new Date(booking.check_out).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">${booking.total_price}</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings yet</h3>
              <p className="text-gray-600">Bookings will appear here once guests start booking your listings.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
