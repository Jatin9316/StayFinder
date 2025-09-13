import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usersAPI } from '../services/api';
import { User, Mail, Phone, Home, Star, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [isUpgrading, setIsUpgrading] = useState(false);
  const handleBecomeHost = async () => {
    setIsUpgrading(true);
    try {
      const updatedUser = await usersAPI.becomeHost();
      updateUser(updatedUser);
      toast.success('Congratulations! You are now a host. You can start creating listings from your dashboard.');
    } catch (error) {
      console.error('Error upgrading to host:', error);
      const errorMessage = error.response?.data?.detail || 'Error upgrading to host. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsUpgrading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-lg shadow">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
        </div>

        {/* Profile Content */}
        <div className="p-6">
          <div className="flex items-center space-x-6 mb-8">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="h-10 w-10 text-primary-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{user.full_name}</h2>
              <p className="text-gray-600">@{user.username}</p>
              {user.is_host && (
                <span className="inline-block mt-2 bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded-full font-medium">
                  Host
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Email</p>
                  <p className="text-gray-900">{user.email}</p>
                </div>
              </div>

              {user.phone && (
                <div className="flex items-center space-x-3">
                  <Phone className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-700">Phone</p>
                    <p className="text-gray-900">{user.phone}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-3">
                <Home className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-700">Account Type</p>
                  <p className="text-gray-900">{user.is_host ? 'Host' : 'Guest'}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Member Since</p>
                <p className="text-gray-900">
                  {new Date(user.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Account Status</p>
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                  user.is_active 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {user.is_active ? 'Active' : 'Inactive'}
                </span>              </div>            </div>
          </div>

          {/* Become a Host Section - Only visible to non-host users */}
          {!user.is_host && (
            <div className="mt-8 border-t border-gray-200 pt-8">
              <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Star className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      Become a Host
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Share your space and start earning. Join thousands of hosts who are already making money by welcoming travelers from around the world.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={handleBecomeHost}
                        disabled={isUpgrading}
                        className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span>{isUpgrading ? 'Processing...' : 'Start Hosting'}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <a 
                        href="/about" 
                        className="btn-outline inline-flex items-center justify-center"
                      >
                        Learn More
                      </a>
                    </div>
                  </div>
                </div>
                
                {/* Benefits */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-white bg-opacity-50 rounded-lg">
                    <div className="text-primary-600 font-semibold text-lg">Extra Income</div>
                    <div className="text-sm text-gray-600">Earn money from your space</div>
                  </div>
                  <div className="text-center p-3 bg-white bg-opacity-50 rounded-lg">
                    <div className="text-primary-600 font-semibold text-lg">Meet People</div>
                    <div className="text-sm text-gray-600">Connect with travelers</div>
                  </div>
                  <div className="text-center p-3 bg-white bg-opacity-50 rounded-lg">
                    <div className="text-primary-600 font-semibold text-lg">Easy Setup</div>
                    <div className="text-sm text-gray-600">List in minutes</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
