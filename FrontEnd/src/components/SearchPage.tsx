import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search, ExternalLink, Calendar, Clock } from "lucide-react";
import { searchSchema, type SearchFormData } from "../lib/validations";
import { apiService } from "../services/api";
import type { SearchResult } from "../types";
import toast from "react-hot-toast";
import { format } from "date-fns";

export const SearchPage: React.FC = () => {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<SearchFormData>({
    resolver: zodResolver(searchSchema),
  });

  const onSubmit = async (data: SearchFormData) => {
    setIsSearching(true);
    try {
      const results = await apiService.searchEntries(data.query);
      setSearchResults(results);
      if (results.length === 0) {
        toast("No results found for your search query", { icon: "🔍" });
      }
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Failed to search entries. Please try again.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div>
      <div className="space-y-6">
        {/* Search Form */}
        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    {...register("query")}
                    type="text"
                    id="query"
                    placeholder="Enter your search query..."
                    className="input pl-10 w-full"
                  />
                </div>
              </div>
              <div className="flex-shrink-0">
                <button
                  type="submit"
                  disabled={isSearching}
                  className="btn-primary px-6 py-2 h-10 disabled:opacity-50 whitespace-nowrap"
                >
                  {isSearching ? "Searching..." : "Search"}
                </button>
              </div>
            </div>
          </form>
          {errors.query && (
            <p className="text-sm text-red-600">{errors.query.message}</p>
          )}
        </div>
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Search Results ({searchResults.length})
          </h3>
          <div className="grid gap-4">
            {searchResults.map((result) => (
              <div
                key={result.id}
                className="card hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                    {result.title}
                  </h4>
                  <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                    <span className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {format(new Date(result.createdAt), "MMM dd, yyyy")}
                    </span>
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {format(new Date(result.updatedAt), "HH:mm")}
                    </span>
                  </div>
                </div>
                <p className="text-gray-600 dark:text-gray-300 mb-3">
                  {result.description}
                </p>
                {result.referenceLink && (
                  <a
                    href={result.referenceLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-primary-600 hover:text-primary-700 text-sm"
                  >
                    <ExternalLink className="w-4 h-4 mr-1" />
                    View Reference
                  </a>
                )}
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200">
                    Similarity: {(result.similarityScore * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
