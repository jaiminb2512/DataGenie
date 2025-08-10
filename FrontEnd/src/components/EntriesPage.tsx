import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  ExternalLink,
  Calendar,
  Clock,
  Edit,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  Table,
} from "lucide-react";
import { apiService } from "../services/api";
import type { StorageEntry, PaginationInfo } from "../types";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";

type ViewMode = "grid" | "table";

export const EntriesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const navigate = useNavigate();

  const {
    data: entriesData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["entries", currentPage, pageSize],
    queryFn: () => apiService.getAllEntries(currentPage, pageSize),
  });

  const entries = entriesData?.entries || [];
  console.log("Entries data:", entries);
  const pagination = entriesData?.pagination;

  const filteredEntries = entries.filter(
    (entry) =>
      entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    console.log("Deleting entry with ID:", id);

    if (!confirm("Are you sure you want to delete this entry?")) return;

    try {
      await apiService.deleteEntry(id);
      toast.success("Entry deleted successfully!");
      refetch();
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete entry. Please try again.");
    }
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const GridView = () => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {filteredEntries.map((entry) => (
        <div key={entry.id} className="card hover:shadow-md transition-shadow">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 line-clamp-1">
              {entry.title}
            </h3>
            <div className="flex items-center space-x-2 flex-shrink-0">
              <button
                onClick={() => navigate(`/edit/${entry.id}`)}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                title="Edit entry"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(entry.id)}
                className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                title="Delete entry"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="text-gray-600 dark:text-gray-300 mb-3 line-clamp-3">
            {entry.description}
          </p>

          {entry.referenceLink && (
            <a
              href={entry.referenceLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-primary-600 hover:text-primary-700 text-sm mb-3"
            >
              <ExternalLink className="w-4 h-4 mr-1" />
              View Reference
            </a>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 text-sm text-gray-500 dark:text-gray-400 pt-3 border-t border-gray-200 dark:border-gray-700">
            <span className="flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              Created: {format(new Date(entry.createdAt), "MMM dd, yyyy")}
            </span>
            <span className="flex items-center mt-1 sm:mt-0">
              <Clock className="w-4 h-4 mr-1" />
              Updated: {format(new Date(entry.updatedAt), "MMM dd, yyyy HH:mm")}
            </span>
          </div>
        </div>
      ))}
    </div>
  );

  const TableView = () => (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white dark:bg-gray-800 rounded-lg shadow">
        <thead className="bg-gray-50 dark:bg-gray-700">
          <tr>
            <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
              Title
            </th>
            <th className="hidden md:table-cell px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
              Description
            </th>
            <th className="hidden sm:table-cell px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
              Reference
            </th>
            <th className="hidden lg:table-cell px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
              Created
            </th>
            <th className="hidden lg:table-cell px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
              Updated
            </th>
            <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {filteredEntries.map((entry) => (
            <tr
              key={entry.id}
              className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <td className="px-4 sm:px-6 py-4">
                <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {entry.title}
                </div>
                <div className="md:hidden text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {entry.description.length > 50
                    ? `${entry.description.substring(0, 50)}...`
                    : entry.description}
                </div>
              </td>
              <td className="hidden md:table-cell px-4 sm:px-6 py-4">
                <div className="text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate">
                  {entry.description}
                </div>
              </td>
              <td className="hidden sm:table-cell px-4 sm:px-6 py-4 whitespace-nowrap">
                {entry.referenceLink ? (
                  <a
                    href={entry.referenceLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-primary-600 hover:text-primary-700 text-sm"
                  >
                    <ExternalLink className="w-4 h-4 mr-1" />
                    View
                  </a>
                ) : (
                  <span className="text-gray-400 text-sm">-</span>
                )}
              </td>
              <td className="hidden lg:table-cell px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {format(new Date(entry.createdAt), "MMM dd, yyyy")}
              </td>
              <td className="hidden lg:table-cell px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {format(new Date(entry.updatedAt), "MMM dd, yyyy HH:mm")}
              </td>
              <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => navigate(`/edit/${entry.id}`)}
                    className="text-primary-600 hover:text-primary-900 dark:text-primary-400 dark:hover:text-primary-300"
                    title="Edit entry"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                    title="Delete entry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  if (error) {
    return (
      <div className="card">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load entries</p>
          <button onClick={() => refetch()} className="btn-primary px-4 py-2">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
            All Entries (
            {isLoading
              ? "Loading..."
              : pagination
              ? `${pagination.total}`
              : "0"}
            )
          </h2>
        </div>
        <div className="flex items-center space-x-2">
          {/* Search and View Controls */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                id="search-entries"
                placeholder="Search entries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10 w-full"
              />
            </div>
          </div>

          {/* View Mode Toggle */}
          <div className="flex-shrink-0">
            <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "grid"
                    ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-gray-100 shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                }`}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === "table"
                    ? "bg-white dark:bg-gray-600 text-gray-900 dark:text-gray-100 shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                }`}
              >
                <Table className="w-4 h-4" />
              </button>
            </div>
          </div>

          <button
            onClick={() => navigate("/add")}
            className="btn-primary flex items-center space-x-2 px-3 py-2 rounded-md text-sm"
          >
            <Plus />
          </button>
        </div>
      </div>

      {/* Entries List */}
      {isLoading ? (
        <div className="card">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Loading entries...
            </p>
          </div>
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="card">
          <div className="text-center py-8">
            <p className="text-gray-600 dark:text-gray-400">
              {searchTerm
                ? "No entries found matching your search."
                : "No entries found."}
            </p>
            {!searchTerm && (
              <button
                onClick={() => navigate("/add")}
                className="btn-primary mt-4 px-4 py-2"
              >
                Add Your First Entry
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* View Content */}
          {viewMode === "grid" ? <GridView /> : <TableView />}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center items-center space-x-2 mt-6">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={!pagination.hasPrev}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </button>

              <div className="flex items-center space-x-1">
                {Array.from(
                  { length: Math.min(5, pagination.totalPages) },
                  (_, i) => {
                    let pageNum;
                    if (pagination.totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= pagination.totalPages - 2) {
                      pageNum = pagination.totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-3 py-2 text-sm font-medium rounded-md ${
                          currentPage === pageNum
                            ? "bg-primary-600 text-white"
                            : "text-gray-500 bg-white border border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  }
                )}
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={!pagination.hasNext}
                className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
