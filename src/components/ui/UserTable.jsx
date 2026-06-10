import React, { useState, useEffect } from 'react';
import * as Lucide from 'lucide-react';
import { useDashboardStore } from '../../store/dashboardStore';
import { useFilteredData } from '../../hooks/useFilteredData';
import Badge from './Badge';

export default function UserTable() {
  // Read store state
  const selectedPlan = useDashboardStore(state => state.selectedPlan);
  const setSelectedPlan = useDashboardStore(state => state.setSelectedPlan);
  
  const selectedStatus = useDashboardStore(state => state.selectedStatus);
  const setSelectedStatus = useDashboardStore(state => state.setSelectedStatus);
  
  const selectedChannel = useDashboardStore(state => state.selectedChannel);
  const setSelectedChannel = useDashboardStore(state => state.setSelectedChannel);
  
  const userSearch = useDashboardStore(state => state.userSearch);
  const setUserSearch = useDashboardStore(state => state.setUserSearch);

  const { filteredUsers } = useFilteredData();
  const rawUsers = useDashboardStore(state => state.rawUsers);

  // Table local state
  const [currentPage, setCurrentPage] = useState(1);
  const [sortColumn, setSortColumn] = useState('signup_date');
  const [sortDirection, setSortDirection] = useState('desc');

  const pageSize = 20;

  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedPlan, selectedStatus, selectedChannel, userSearch]);

  // Handle Sort Toggle
  const handleSort = (columnKey) => {
    if (sortColumn === columnKey) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnKey);
      setSortDirection('desc'); // Default to descending on first click
    }
  };

  // Sort Logic
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    let aVal = a[sortColumn];
    let bVal = b[sortColumn];

    if (sortColumn === 'mrr' || sortColumn === 'seats' || sortColumn === 'nps_score') {
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    }

    // Default to string locale compare
    const strA = String(aVal).toLowerCase();
    const strB = String(bVal).toLowerCase();
    return sortDirection === 'asc' 
      ? strA.localeCompare(strB) 
      : strB.localeCompare(strA);
  });

  // Pagination Logic
  const totalUsersCount = filteredUsers.length;
  const totalPages = Math.ceil(totalUsersCount / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedUsers = sortedUsers.slice(startIndex, startIndex + pageSize);

  // NPS color mapping
  const getNpsColorClass = (score) => {
    if (score <= 6) return 'text-red bg-red/10 border-red/20';
    if (score <= 8) return 'text-yellow bg-yellow/10 border-yellow/20';
    return 'text-green bg-green/10 border-green/20';
  };

  // Avatar generator (Initials)
  const getInitials = (name) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-4 select-none">
      {/* Filters toolbar */}
      <div className="bg-surface border border-border p-4 rounded-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search and Left Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Lucide.Search className="w-4 h-4 text-text-secondary" />
            </span>
            <input
              type="text"
              placeholder="Search user, email or company..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="w-full bg-background border border-border focus:border-accent pl-9 pr-4 py-1.5 rounded-md text-xs text-text-primary placeholder:text-text-muted focus:outline-none transition-colors"
            />
            {userSearch && (
              <button 
                onClick={() => setUserSearch('')} 
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-muted hover:text-text-secondary"
              >
                <Lucide.X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Plan Dropdown */}
          <div className="flex items-center space-x-1.5 shrink-0">
            <span className="text-[10px] font-semibold text-text-secondary uppercase">Plan:</span>
            <select
              value={selectedPlan}
              onChange={(e) => setSelectedPlan(e.target.value)}
              className="bg-background border border-border text-xs rounded-md px-2 py-1.5 text-text-primary focus:outline-none focus:border-accent"
            >
              <option value="all">All Plans</option>
              <option value="free">Free</option>
              <option value="pro">Pro</option>
              <option value="enterprise">Enterprise</option>
              <option value="trial">Trial</option>
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="flex items-center space-x-1.5 shrink-0">
            <span className="text-[10px] font-semibold text-text-secondary uppercase">Status:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-background border border-border text-xs rounded-md px-2 py-1.5 text-text-primary focus:outline-none focus:border-accent"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="churned">Churned</option>
              <option value="paused">Paused</option>
              <option value="trial">Trial</option>
            </select>
          </div>

          {/* Channel Dropdown */}
          <div className="flex items-center space-x-1.5 shrink-0">
            <span className="text-[10px] font-semibold text-text-secondary uppercase">Channel:</span>
            <select
              value={selectedChannel}
              onChange={(e) => setSelectedChannel(e.target.value)}
              className="bg-background border border-border text-xs rounded-md px-2 py-1.5 text-text-primary focus:outline-none focus:border-accent"
            >
              <option value="all">All Channels</option>
              <option value="organic">Organic</option>
              <option value="paid_search">Paid Search</option>
              <option value="referral">Referral</option>
              <option value="product_hunt">Product Hunt</option>
              <option value="direct">Direct</option>
            </select>
          </div>
        </div>

        {/* Results Info */}
        <div className="text-xs text-text-secondary text-right shrink-0">
          Showing <span className="font-mono text-text-primary font-bold">{totalUsersCount}</span> of <span className="font-mono text-text-primary">{rawUsers.length}</span> users
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-surface border border-border rounded-lg overflow-hidden">
        {paginatedUsers.length > 0 ? (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-background/50 text-text-secondary text-xs uppercase font-semibold select-none">
                  {/* Headers */}
                  <th 
                    className="p-4 cursor-pointer hover:text-text-primary transition-colors"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>User</span>
                      {sortColumn === 'name' && (
                        sortDirection === 'asc' ? <Lucide.ArrowUp className="w-3.5 h-3.5" /> : <Lucide.ArrowDown className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </th>
                  <th 
                    className="p-4 cursor-pointer hover:text-text-primary transition-colors"
                    onClick={() => handleSort('company')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Company</span>
                      {sortColumn === 'company' && (
                        sortDirection === 'asc' ? <Lucide.ArrowUp className="w-3.5 h-3.5" /> : <Lucide.ArrowDown className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </th>
                  <th 
                    className="p-4 cursor-pointer hover:text-text-primary transition-colors"
                    onClick={() => handleSort('plan')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Plan</span>
                      {sortColumn === 'plan' && (
                        sortDirection === 'asc' ? <Lucide.ArrowUp className="w-3.5 h-3.5" /> : <Lucide.ArrowDown className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </th>
                  <th 
                    className="p-4 cursor-pointer hover:text-text-primary transition-colors"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Status</span>
                      {sortColumn === 'status' && (
                        sortDirection === 'asc' ? <Lucide.ArrowUp className="w-3.5 h-3.5" /> : <Lucide.ArrowDown className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </th>
                  <th 
                    className="p-4 cursor-pointer hover:text-text-primary transition-colors"
                    onClick={() => handleSort('mrr')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>MRR</span>
                      {sortColumn === 'mrr' && (
                        sortDirection === 'asc' ? <Lucide.ArrowUp className="w-3.5 h-3.5" /> : <Lucide.ArrowDown className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </th>
                  <th 
                    className="p-4 cursor-pointer hover:text-text-primary transition-colors hidden lg:table-cell"
                    onClick={() => handleSort('signup_date')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Signed Up</span>
                      {sortColumn === 'signup_date' && (
                        sortDirection === 'asc' ? <Lucide.ArrowUp className="w-3.5 h-3.5" /> : <Lucide.ArrowDown className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </th>
                  <th 
                    className="p-4 cursor-pointer hover:text-text-primary transition-colors hidden lg:table-cell"
                    onClick={() => handleSort('last_active')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>Last Active</span>
                      {sortColumn === 'last_active' && (
                        sortDirection === 'asc' ? <Lucide.ArrowUp className="w-3.5 h-3.5" /> : <Lucide.ArrowDown className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </th>
                  <th 
                    className="p-4 cursor-pointer hover:text-text-primary transition-colors"
                    onClick={() => handleSort('nps_score')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>NPS</span>
                      {sortColumn === 'nps_score' && (
                        sortDirection === 'asc' ? <Lucide.ArrowUp className="w-3.5 h-3.5" /> : <Lucide.ArrowDown className="w-3.5 h-3.5" />
                      )}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/45">
                {paginatedUsers.map((user) => (
                  <tr 
                    key={user.id} 
                    className="hover:bg-surface-elevated/40 transition-colors text-xs text-text-secondary"
                  >
                    {/* User profile details */}
                    <td className="p-4 flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-accent/15 text-accent border border-accent/25 flex items-center justify-center font-bold text-[10px] shrink-0">
                        {getInitials(user.name)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-text-primary">{user.name}</span>
                        <span className="text-[10px] text-text-muted font-mono">{user.email}</span>
                      </div>
                    </td>

                    {/* Company */}
                    <td className="p-4 font-semibold text-text-primary">
                      {user.company}
                    </td>

                    {/* Plan Badge */}
                    <td className="p-4">
                      <Badge type="plan" value={user.plan} />
                    </td>

                    {/* Status badge */}
                    <td className="p-4">
                      <Badge type="status" value={user.status} />
                    </td>

                    {/* MRR */}
                    <td className="p-4 font-mono font-bold text-text-primary">
                      ${user.mrr.toLocaleString()}
                    </td>

                    {/* Signup date */}
                    <td className="p-4 font-mono hidden lg:table-cell">
                      {user.signup_date}
                    </td>

                    {/* Last active date */}
                    <td className="p-4 font-mono hidden lg:table-cell">
                      {user.last_active}
                    </td>

                    {/* NPS Score */}
                    <td className="p-4">
                      <span className={`px-2 py-0.5 font-mono font-bold rounded-full border text-[10px] ${getNpsColorClass(user.nps_score)}`}>
                        {user.nps_score}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* Empty State Illustration */
          <div className="flex flex-col items-center justify-center py-16 px-4 space-y-4">
            <div className="w-16 h-16 bg-surface-elevated border border-border rounded-full flex items-center justify-center text-text-muted">
              <Lucide.UserX className="w-8 h-8" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-sm font-semibold text-text-primary">No users match your filters</h3>
              <p className="text-xs text-text-secondary max-w-xs">
                Try widening your search or adjusting the plan, status, or channel filter settings.
              </p>
            </div>
          </div>
        )}

        {/* Pagination Toolbar */}
        {totalUsersCount > 0 && (
          <div className="flex items-center justify-between border-t border-border bg-background/30 p-4 text-xs font-semibold text-text-secondary select-none">
            {/* Range indicator */}
            <div>
              Showing <span className="font-mono text-text-primary font-bold">{startIndex + 1}</span> to{' '}
              <span className="font-mono text-text-primary font-bold">
                {Math.min(startIndex + pageSize, totalUsersCount)}
              </span>{' '}
              of <span className="font-mono text-text-primary">{totalUsersCount}</span> users
            </div>

            {/* Page selectors */}
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-1.5 border border-border rounded hover:bg-surface-elevated hover:text-text-primary disabled:opacity-30 disabled:pointer-events-none transition-colors"
                title="Previous Page"
              >
                <Lucide.ChevronLeft className="w-4 h-4" />
              </button>

              {/* Page numbers */}
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                // Only show current, first, last, and neighboring pages
                const isNearCurrent = Math.abs(pageNum - currentPage) <= 1;
                const isBoundary = pageNum === 1 || pageNum === totalPages;

                if (!isNearCurrent && !isBoundary) {
                  // Show ellipses
                  if (pageNum === 2 || pageNum === totalPages - 1) {
                    return <span key={pageNum} className="px-1 text-text-muted">...</span>;
                  }
                  return null;
                }

                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-2.5 py-1.5 rounded font-mono ${
                      currentPage === pageNum
                        ? 'bg-accent text-white font-bold'
                        : 'border border-border hover:bg-surface-elevated hover:text-text-primary'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 border border-border rounded hover:bg-surface-elevated hover:text-text-primary disabled:opacity-30 disabled:pointer-events-none transition-colors"
                title="Next Page"
              >
                <Lucide.ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
