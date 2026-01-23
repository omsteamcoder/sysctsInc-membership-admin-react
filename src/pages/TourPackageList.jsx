import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toursApi } from '../lib/api-client'
import { useToast } from '../contexts/ToastContext'
import TextInput from '../components/form/TextInput'
import Select from '../components/form/Select';

const TourPackageList = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [tours, setTours] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    category_id: '',
    is_active: '',
    is_featured: '',
    sort_by: 'created_at',
    sort_order: 'desc'
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10
  });

  const sortOptions = [
    { value: 'created_at', label: 'Date Created' },
    { value: 'name', label: 'Name' },
    { value: 'base_price', label: 'Price' },
    { value: 'duration_days', label: 'Duration' }
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'true', label: 'Active' },
    { value: 'false', label: 'Inactive' }
  ];

  const featuredOptions = [
    { value: '', label: 'All' },
    { value: 'true', label: 'Featured' },
    { value: 'false', label: 'Not Featured' }
  ];

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadTours();
  }, [filters, pagination.currentPage]);

  const loadCategories = async () => {
    try {
      const data = await toursApi.getAllCategories(false);
      setCategories([{ value: '', label: 'All Categories' }, ...data.map(cat => ({
        value: cat.id,
        label: cat.name
      }))]);
    } catch (error) {
      showToast('Error loading categories', 'error');
    }
  };

  const loadTours = async () => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        limit: pagination.itemsPerPage,
        offset: (pagination.currentPage - 1) * pagination.itemsPerPage,
        noCache: true
      };

      // Remove empty filters
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === undefined) {
          delete params[key];
        }
      });

      const data = await toursApi.getAllPackages(params);
      setTours(data);

      // In a real app, you'd get pagination info from API response
      // For now, we'll assume it's in the data
      if (data.length > 0) {
        setPagination(prev => ({
          ...prev,
          totalItems: data.length * 3, // Mock total
          totalPages: Math.ceil((data.length * 3) / prev.itemsPerPage)
        }));
      }
    } catch (error) {
      showToast('Error loading tours', 'error');
      setTours([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handleToggleActive = async (id, currentStatus) => {
    try {
      await toursApi.togglePackageActive(id);
      showToast(`Tour ${currentStatus ? 'deactivated' : 'activated'}`, 'success');
      loadTours();
    } catch (error) {
      showToast('Error updating tour status', 'error');
    }
  };

  const handleToggleFeatured = async (id, currentStatus) => {
    try {
      await toursApi.togglePackageFeatured(id);
      showToast(`Tour ${currentStatus ? 'removed from featured' : 'marked as featured'}`, 'success');
      loadTours();
    } catch (error) {
      showToast('Error updating featured status', 'error');
    }
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (loading && tours.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tours...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Tour Packages</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your tour packages and itineraries</p>
        </div>
        <Link
          to="/tours/create"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center space-x-2"
        >
          <span>+ Create Tour</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div className="md:col-span-2">
            <TextInput
              label="Search"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by name or description"
            />
          </div>

          <div>
            <Select
              label="Category"
              name="category_id"
              value={filters.category_id}
              onChange={handleFilterChange}
              options={categories}
            />
          </div>

          <div>
            <Select
              label="Status"
              name="is_active"
              value={filters.is_active}
              onChange={handleFilterChange}
              options={statusOptions}
            />
          </div>

          <div>
            <Select
              label="Featured"
              name="is_featured"
              value={filters.is_featured}
              onChange={handleFilterChange}
              options={featuredOptions}
            />
          </div>

          <div>
            <Select
              label="Sort By"
              name="sort_by"
              value={filters.sort_by}
              onChange={handleFilterChange}
              options={sortOptions}
            />
          </div>
        </div>
      </div>

      {/* Tours Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tours.map(tour => (
          <div key={tour.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
            {/* Image */}
            <div className="h-48 overflow-hidden">
              <img
                src={tour.main_image || 'https://via.placeholder.com/400x250?text=No+Image'}
                alt={tour.name}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute top-2 right-2 flex space-x-2">
                {tour.is_featured && (
                  <span className="bg-yellow-500 text-white px-2 py-1 rounded text-xs font-bold">
                    Featured
                  </span>
                )}
                {tour.is_best_seller && (
                  <span className="bg-green-500 text-white px-2 py-1 rounded text-xs font-bold">
                    Best Seller
                  </span>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-gray-800 dark:text-white truncate">
                  {tour.name}
                </h3>
                <span className="text-sm font-bold text-blue-600">
                  {formatCurrency(tour.base_price)}
                </span>
              </div>

              <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                {tour.short_description}
              </p>

              {/* Stats */}
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center space-x-4">
                  <span className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                    </svg>
                    {tour.duration_days}D/{tour.duration_nights}N
                  </span>
                  <span className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                    Min: {tour.min_participants}
                  </span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${tour.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {tour.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              {/* Actions */}
              <div className="flex justify-between items-center pt-3 border-t">
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleToggleActive(tour.id, tour.is_active)}
                    className={`px-3 py-1 text-sm rounded ${tour.is_active ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                  >
                    {tour.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleToggleFeatured(tour.id, tour.is_featured)}
                    className={`px-3 py-1 text-sm rounded ${tour.is_featured ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' : 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'}`}
                  >
                    {tour.is_featured ? 'Unfeature' : 'Feature'}
                  </button>
                </div>
                <div className="flex space-x-2">
                  <Link
                    to={`/tours/${tour.id}`}
                    className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                  >
                    Edit
                  </Link>
                  <Link
                    to={`/tours/${tour.id}/departures`}
                    className="px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded hover:bg-purple-200"
                  >
                    Departures
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {!loading && tours.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No tours found</h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">Try adjusting your search filters</p>
          <button
            onClick={() => setFilters({
              search: '',
              category_id: '',
              is_active: '',
              is_featured: '',
              sort_by: 'created_at',
              sort_order: 'desc'
            })}
            className="text-blue-600 hover:text-blue-800"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2">
          <button
            onClick={() => handlePageChange(pagination.currentPage - 1)}
            disabled={pagination.currentPage === 1}
            className="px-3 py-1 rounded border disabled:opacity-50"
          >
            Previous
          </button>
          
          {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
            let pageNum;
            if (pagination.totalPages <= 5) {
              pageNum = i + 1;
            } else if (pagination.currentPage <= 3) {
              pageNum = i + 1;
            } else if (pagination.currentPage >= pagination.totalPages - 2) {
              pageNum = pagination.totalPages - 4 + i;
            } else {
              pageNum = pagination.currentPage - 2 + i;
            }
            
            return (
              <button
                key={pageNum}
                onClick={() => handlePageChange(pageNum)}
                className={`px-3 py-1 rounded ${pagination.currentPage === pageNum ? 'bg-blue-600 text-white' : 'border'}`}
              >
                {pageNum}
              </button>
            );
          })}
          
          <button
            onClick={() => handlePageChange(pagination.currentPage + 1)}
            disabled={pagination.currentPage === pagination.totalPages}
            className="px-3 py-1 rounded border disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default TourPackageList;