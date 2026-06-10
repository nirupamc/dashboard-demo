import React from 'react';
import UserTable from '../components/ui/UserTable';
import Skeleton from '../components/ui/Skeleton';

export default function Users({ isLoading }) {
  if (isLoading) {
    return (
      <div className="space-y-6 fade-in-page">
        <Skeleton type="table" count={10} />
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in-page pb-6">
      <UserTable />
    </div>
  );
}
